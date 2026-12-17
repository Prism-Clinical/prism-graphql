"""K1a r3 repair round 2: independent semantic oracle for K1 record logic (r3 review F3).

It is written independently of check-records.py and shares no code with it.
- Bounded parser for the locked grammar (identifiers, `and`, `or`, `not`,
  parentheses). Mixing `and` and `or` without parentheses is rejected as
  unverifiable, so the oracle never relies on an operator precedence. Nothing
  is evaluated as Python.
- A record is read through its own structured fields: condition text maps
  condition ids to source concepts, so id spelling does not matter. The
  expression is `logic` per reading. With no logic and exactly one condition
  it is that condition; with no condition it is unconditional (schema §4).
  Roles are never used to rebuild the expression.
- Truth-table comparison over concepts.
- The classification of a present reading in one patient state uses the actual
  expression:
  - `out-of-scope`: false for every assignment of the prerequisite concepts;
  - otherwise `met` / `unmet` when there are prerequisites;
  - otherwise `applies`.

  An absent reading is `absent`. An unconditional reading `applies`.

Standard library only. No assert statements: every problem is returned as data.
"""
import itertools
import re

ABSENT, UNCONDITIONAL = "<absent>", "<unconditional>"
_TOKEN = re.compile(r"\s*(?:(\()|(\))|([A-Za-z_][A-Za-z0-9_]*))")


class OracleError(ValueError):
    pass


def parse(expr):
    """Tree: ("var", name) | ("not", t) | ("and"|"or", [t, ...])."""
    if not isinstance(expr, str):
        raise OracleError(f"expression is not a string: {expr!r}")
    toks, pos = [], 0
    while pos < len(expr):
        if expr[pos:].strip() == "":
            break
        m = _TOKEN.match(expr, pos)
        if not m:
            raise OracleError(f"unexpected character at {pos} in {expr!r}")
        toks.append(m.group(1) or m.group(2) or m.group(3))
        pos = m.end()
    i = [0]

    def peek():
        return toks[i[0]] if i[0] < len(toks) else None

    def take():
        i[0] += 1
        return toks[i[0] - 1]

    def unary():
        t = peek()
        if t == "not":
            take()
            return ("not", unary())
        if t == "(":
            take()
            e = binary()
            if peek() != ")":
                raise OracleError(f"missing ')' in {expr!r}")
            take()
            return e
        if t is None or t in ("and", "or", ")"):
            raise OracleError(f"expected an operand, found {t!r} in {expr!r}")
        take()
        return ("var", t)

    def binary():
        items, op = [unary()], None
        while peek() in ("and", "or"):
            o = take()
            if op is not None and o != op:
                raise OracleError(f"'and' and 'or' mixed without parentheses in {expr!r}")
            op = o
            items.append(unary())
        return items[0] if op is None else (op, items)

    if not toks:
        raise OracleError("empty expression")
    tree = binary()
    if peek() is not None:
        raise OracleError(f"unexpected {peek()!r} in {expr!r}")
    return tree


def variables(t):
    if t[0] == "var":
        return {t[1]}
    if t[0] == "not":
        return variables(t[1])
    return set().union(*(variables(x) for x in t[1]))


def evaluate(t, env):
    if t[0] == "var":
        return bool(env[t[1]])
    if t[0] == "not":
        return not evaluate(t[1], env)
    vals = [evaluate(x, env) for x in t[1]]
    return all(vals) if t[0] == "and" else any(vals)


def rename(t, mapping):
    if t[0] == "var":
        if t[1] not in mapping:
            raise OracleError(f"unknown condition id {t[1]!r}")
        return ("var", mapping[t[1]])
    if t[0] == "not":
        return ("not", rename(t[1], mapping))
    return (t[0], [rename(x, mapping) for x in t[1]])


def assignments(names):
    names = sorted(names)
    for bits in itertools.product((False, True), repeat=len(names)):
        yield dict(zip(names, bits))


def distinguishing(t1, t2):
    """First assignment on which the two trees differ, or None if equivalent."""
    for env in assignments(variables(t1) | variables(t2)):
        if evaluate(t1, env) != evaluate(t2, env):
            return env
    return None


def classify(reading, roles, env):
    """reading: ABSENT, UNCONDITIONAL or a tree over concepts; roles: concept -> role."""
    if reading == ABSENT:
        return "absent"
    if reading == UNCONDITIONAL:
        return "applies"
    prereq = sorted(v for v in variables(reading) if roles.get(v) == "prerequisite")
    in_scope = any(evaluate(reading, dict(env, **dict(zip(prereq, bits))))
                   for bits in itertools.product((False, True), repeat=len(prereq)))
    if not in_scope:
        return "out-of-scope"
    if prereq:
        return "met" if evaluate(reading, env) else "unmet"
    return "applies"  # no prerequisite: in scope means the expression holds


def record_meaning(r, concept_of):
    """Actual meaning of a record from its structured fields:
    (readings, roles) or raises OracleError. readings: list of ABSENT,
    UNCONDITIONAL or trees over concepts; roles: concept -> role.
    concept_of maps condition text -> concept name."""
    conds = r.get("conditions")
    if not isinstance(conds, list):
        raise OracleError(f"{r.get('id')}: conditions not a list")
    ids, roles = {}, {}
    for c in conds:
        if not isinstance(c, dict) or c.get("text") not in concept_of:
            raise OracleError(f"{r.get('id')}: condition {c!r} has no expected concept")
        concept = concept_of[c["text"]]
        if concept in roles:
            raise OracleError(f"{r.get('id')}: concept {concept!r} recorded twice")
        ids[c.get("id")] = concept
        roles[concept] = c.get("role")

    def whole(logic):
        if logic is not None:
            return rename(parse(logic), ids)
        if len(ids) == 1:
            return ("var", next(iter(ids.values())))
        if not ids:
            return UNCONDITIONAL
        raise OracleError(f"{r.get('id')}: two or more conditions without logic")

    structural = [a for a in r.get("ambiguities") or []
                  if isinstance(a, dict) and isinstance(a.get("readings"), list)
                  and any(isinstance(x, dict) and ({"logic", "absent", "unconditional"} & x.keys())
                          for x in a["readings"])]
    if len(structural) > 1:
        raise OracleError(f"{r.get('id')}: more than one structural ambiguity")
    if not structural:
        return [whole(r.get("logic"))], roles
    readings = []
    for x in structural[0]["readings"]:
        if x.get("absent") is True and "logic" not in x and "unconditional" not in x:
            readings.append(ABSENT)
        elif x.get("unconditional") is True and "logic" not in x and "absent" not in x:
            readings.append(UNCONDITIONAL)
        elif "logic" in x and "absent" not in x and "unconditional" not in x:
            readings.append(rename(parse(x["logic"]), ids))
        else:
            raise OracleError(f"{r.get('id')}: malformed reading {x!r}")
    return readings, roles


def same_reading(expected, actual):
    """None if equal in meaning, else a description of the difference."""
    if expected in (ABSENT, UNCONDITIONAL) or actual in (ABSENT, UNCONDITIONAL):
        if expected == actual:
            return None
        show = lambda x: x if isinstance(x, str) else "present, conditional"
        return f"source gives {show(expected)}, record gives {show(actual)}"
    env = distinguishing(expected, actual)
    if env is None:
        return None
    return (f"logic differs: with {env} the source expression is {evaluate(expected, env)}, "
            f"the record's is {evaluate(actual, env)}")
