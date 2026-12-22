#!/usr/bin/env python3
"""AV-A4 Repair 4 input builder. Committed with the expectations, BEFORE the repaired accounting (account4.py) exists.

It builds INPUTS only (attempt records and histories) and never imports any accounting module. It reuses the
unedited Repair 3 builder (repair-3/world.py), which in turn reuses Repair 2 and the preserved comparator.

  * named4(cid): the hand-authored Repair 4 cases (R7-*, R8-*, R9-*); expected results are hand-typed in
    write-expected.py.
  * generated sets (expectations.md §6): TYPEEQ, TYPEEQ-ORIG, TYPEEQ-M, MSET (world Y), SUBST (world R2-01, every
    member at every level x a fixed value pool, plus added member names) and MULTI (malformed retries with one valid
    retry). Their expected outcomes come from oracle4.py, which reads only these inputs.

A missing member is represented by the private object MISSING below, never by a string, so that the literal
"<absent>" can be generated as ordinary submitted data.
"""
import copy
import importlib.util
import itertools
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
A4 = os.path.dirname(HERE)
_spec = importlib.util.spec_from_file_location("world_r3_for_r4", os.path.join(A4, "repair-3", "world.py"))
w = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(w)
r2, ca, a3 = w.r2, w.ca, w.a3


class _Missing:
    def __repr__(self):
        return "MISSING"


MISSING = _Missing()  # a Python object; json cannot produce it, so it never equals submitted data


# ---------------------------------------------------------------- worlds

def r2w(raw=False):
    """World R2-01 (fresh): baseline, keys (lists), original a0 (established evaluated, missing engine defect), retry a1.
    Repair 2's builder shares objects inside a record (a record's declared `execution` is the same object as its
    report's `inputs.execution`); unless raw=True (re-review 3's exact constructions) the records are passed through
    a JSON round trip so that an edit changes exactly one place."""
    b, k, o, (r,) = r2.build_case("R2-01")
    if not raw:
        b, o, r = json.loads(json.dumps([b, o, r]))
    return b, [list(x) for x in k], o, r


def item(rec, ci, ii):
    return rec["report"]["cases"][ci]["items"][ii]


def fld(rep, cid, tid, path):
    c = next(c for c in rep["cases"] if c["caseId"] == cid)
    i = next(i for i in c["items"] if i["targetId"] == tid)
    return next(f for f in i["fields"] if f["path"] == path)


def reverse_members(v):
    """A copy in which every object's members appear in reverse order (lists keep their order)."""
    if isinstance(v, dict):
        return {k: reverse_members(v[k]) for k in reversed(list(v))}
    if isinstance(v, list):
        return [reverse_members(x) for x in v]
    return v


def bad_of(r, edit, aid="bad", seq=2):
    x = copy.deepcopy(r)
    x.update(attemptId=aid, sequence=seq)
    edit(x)
    return x


def y_world(n=2):
    """World Y (Repair 3 R4-07): y0 (c1 evaluated, c2 engine defect) and n retries y1..yn of the same content."""
    b, k, o, rs = w.named("R4-07")
    base = rs[0]
    rs = [base] + [dict(copy.deepcopy(base), attemptId=f"y{i}", sequence=i) for i in range(2, n + 1)]
    return b, k, o, rs[:n]


def set_urgency(rec, cid, v):
    fld(rec["report"], cid, "f", "/urgency")["actual"] = copy.deepcopy(v)


def set_both(rec, cid, tid, path, v):
    fld(rec["report"], cid, tid, path).update(expected=copy.deepcopy(v), actual=copy.deepcopy(v))


def y_pair(x, y, where="urgency"):
    """Two retries y1, y2 whose c2 values differ only at one place."""
    b, k, o, rs = y_world(2)
    for r, v in zip(rs, (x, y)):
        if where == "urgency":
            set_urgency(r, "c2", v)
        elif where == "causes":
            set_both(r, "c2", "q", "/evidence/causes", v)
        else:
            set_both(r, "c2", "f", "/status/value", v)
    return b, k, o, rs


# ---------------------------------------------------------------- named Repair 4 cases

def named4(cid):
    """(baseline, keys, original, retries) for a named Repair 4 case; freshly built on every call."""
    # ---- R7: JSON type equality (world Y unless stated)
    pairs = {"R7-01": (True, 1), "R7-02": (False, 0), "R7-03": ([True], [1]), "R7-04": (True, False), "R7-05": ("true", True),
             "R7-06": (1, "1"), "R7-07": (None, "routine"), "R7-08": ({"a": 1, "b": 2}, {"b": 2, "a": 1}), "R7-09": ([1, 2], [2, 1]),
             "R7-10": (True, True), "R7-11": ({"a": [1, {"b": True}]}, {"a": [1, {"b": 1}]}),
             "R7-12": ({"a": [1, {"b": True}]}, {"a": [1, {"b": True}]}), "R9-P3": ("\u00e9", "e\u0301"), "R9-P4": ("e\u0301", "e\u0301")}
    if cid in ("R7-01", "R7-02", "R7-03", "R7-04"):  # re-review 3's exact construction
        b, k, o, rs = w.named("R4-07")
        for r, v in zip(rs, pairs[cid]):
            c = next(c for c in r["report"]["cases"] if c["caseId"] == "c2")
            next(f for i in c["items"] for f in i["fields"] if f["path"] == "/urgency")["actual"] = v
        return b, k, o, rs
    if cid in pairs:
        return y_pair(*pairs[cid])
    causes = {"R7-13": (["Conflicting", "Missing"], ["Missing", "Conflicting"]), "R7-14": (["Missing"], ["Missing", "Missing"]),
              "R7-15": ([True], [1]), "R7-16": ([1, True], [True, 1])}
    if cid in causes:
        return y_pair(*causes[cid], where="causes")
    if cid == "R7-17":  # a later agreeing observation does not erase the conflict
        b, k, o, rs = y_world(3)
        for r, v in zip(rs, (True, 1, True)):
            set_urgency(r, "c2", v)
        return b, k, o, rs
    if cid in ("R7-18", "R7-19"):  # original-evaluated c1/f: type-only difference (R7-18), equal control (R7-19)
        b, k, o, rs = y_world(1)
        set_urgency(o, "c1", True)
        set_urgency(rs[0], "c1", 1 if cid == "R7-18" else True)
        return b, k, o, rs
    if cid == "R7-20":  # a matched field whose expected and actual differ only by JSON type is malformed
        b, k, o, rs = y_world(2)
        fld(rs[1]["report"], "c2", "q", "/evidence/causes").update(expected=[True], actual=[1])
        return b, k, o, rs
    if cid == "R7-21":
        return y_pair("True", True, where="status")
    # ---- R8: required members and sentinel collisions (world R2-01)
    b, k, o, r = r2w(raw=cid in ("R8-01", "R8-02", "R8-03", "R8-04", "R8-05", "R9-01"))
    if cid in ("R8-01", "R8-02", "R8-03", "R8-04"):  # re-review 3's exact construction
        field = "scope" if cid in ("R8-01", "R8-02") else "from"
        a, t = copy.deepcopy((o, r))
        for x in (a, t):
            x["report"]["cases"][0]["items"][0][field] = "<absent>"
        return b, k, a, ([] if cid in ("R8-01", "R8-03") else [t])
    if cid == "R8-05":
        a = copy.deepcopy(o)
        a["report"]["cases"][1]["class"] = "<absent>"
        return b, k, a, [r]
    retry_edits = {
        "R8-06": lambda x: item(x, 0, 0).update(scope="<absent>"),
        "R8-07": lambda x: item(x, 0, 0).update({"from": "<absent>"}),
        "R8-08": lambda x: x["report"]["cases"][1].update({"class": "<absent>"}),
        "R8-09": lambda x: item(x, 0, 0).update(declarationId="<absent>"),
        "R8-16": lambda x: item(x, 1, 0)["fields"][0].pop("reason"),
        "R8-17": lambda x: x["report"]["cases"][0].pop("untested"),
        "R8-18": lambda x: item(x, 1, 0)["fields"][0].pop("actual"),
        "R8-19": lambda x: x["report"]["cases"][0]["untested"][0]["fields"][0].pop("expected"),
        "R8-26": lambda x: x["execution"].update(scheme="<absent>"),
        "R8-27": lambda x: x["report"]["inputs"]["predictions"][0].update(scheme="<absent>"),
        "R8-28": lambda x: x.pop("sequence"),
        "R8-29": lambda x: x.update(sequence=None),
        "R8-30": lambda x: x.update(retryOf="<absent>"),
        "R8-31": lambda x: x["report"]["cases"][0]["reasons"].append("<absent>"),
        # ---- R9: malformed Unicode in a retry, with the valid sibling r
        "R9-02": lambda x: item(x, 1, 0)["fields"][0].update(expected="\udc00", actual="\udc00"),
        "R9-03": lambda x: item(x, 1, 0)["fields"][0].update(expected={"\ud800": 1}, actual={"\ud800": 1}),
        "R9-04": lambda x: item(x, 1, 0)["fields"][0].update(expected=["ok", {"k": "a\udbffb"}], actual=["ok", {"k": "a\udbffb"}]),
        "R9-05": lambda x: x["report"].update({"\ud800": 1}),
        "R9-06": lambda x: x.update(label="\ud800"),
        "R9-07": lambda x: x.update(attemptId="a\ud800"),
        "R9-09": lambda x: x.update({"\udfff": 0}),
        "R9-10": lambda x: x["report"]["cases"][0]["untested"][0].update(reason="\udfff"),
        "R9-11": lambda x: (item(x, 1, 0)["fields"][0].update(expected="\ud800", actual="\ud800"), item(x, 1, 1).update(status="bogus")),
        "R9-15": lambda x: item(x, 1, 0)["fields"][0].update(path="/decision/\ud800value"),
    }
    if cid in retry_edits:
        rs = [r, bad_of(r, retry_edits[cid])]
        return b, k, o, (json.loads(json.dumps(rs)) if cid.startswith("R9") else rs)
    orig_edits = {
        "R8-10": lambda x: item(x, 0, 0).update(declarationId="<absent>"),
        "R8-11": lambda x: item(x, 1, 0).update(declarationId="<absent>"),
        "R8-22": lambda x: x["report"]["cases"][1].update({"class": None}),
        "R8-23": lambda x: item(x, 1, 0).update(declarationId=None),
        "R9-08": lambda x: item(x, 0, 0)["fields"][0].update(expected="\ud800", actual="\ud800"),
        "R9-14": lambda x: x.update(label="\ud800"),
    }
    if cid in orig_edits:
        a = copy.deepcopy(o)
        orig_edits[cid](a)
        return b, k, a, [r]
    valid_retry_edits = {
        "R8-12": lambda x: x.update(label="<absent>"),
        "R8-13": lambda x: x["report"]["cases"][0]["untested"][0].update(reason="<absent>", output="<absent>"),
        "R8-14": lambda x: item(x, 1, 1)["fields"][1].update(expected="<absent>", actual="<absent>"),
        "R8-15": lambda x: item(x, 1, 0)["fields"][0].update(reason="<absent>"),
        "R8-20": lambda x: (x.update(label=""), x["report"]["cases"][0]["untested"][0].update(output="", reason="")),
        "R8-21": lambda x: (x["report"]["cases"][0]["untested"][0]["fields"][0].update(actual=False),
                            x["report"]["cases"][0]["untested"][1]["fields"][0].update(actual=0),
                            x["report"]["cases"][1]["untested"][0]["fields"][0].update(actual="")),
        "R8-32": lambda x: (x.update(label="!str:x"), x["report"]["cases"][0]["untested"][0].update(reason="None")),
        "R9-P1": lambda x: item(x, 1, 0)["fields"][0].update(expected=json.loads('"\\ud83d\\ude00"'), actual=json.loads('"\\ud83d\\ude00"')),
        "R9-P2": lambda x: item(x, 1, 0)["fields"][0].update(expected="\u00e9t\u00e9", actual="\u00e9t\u00e9"),
        "R9-P5": lambda x: item(x, 1, 0)["fields"][0].update(expected={"\U0001F600": "x"}, actual={"\U0001F600": "x"}),
        "R9-P6": lambda x: x.update(label="\U0001F600 \u00e9"),
    }
    if cid in valid_retry_edits:
        t = copy.deepcopy(r)
        valid_retry_edits[cid](t)
        return b, k, o, json.loads(json.dumps([t])) if cid.startswith("R9") else [t]
    if cid == "R8-24":
        a, t = copy.deepcopy((o, r))
        for x in (a, t):
            item(x, 0, 0)["declarationId"] = "<absent>"
        return b, k, a, [t]
    if cid == "R8-33":  # the same record twice, the second with every object's members in reverse order
        return b, k, o, [r, reverse_members(r)]
    if cid == "R8-25":
        return dict(b, scheme="<absent>"), k, o, [r]
    if cid == "R9-01":  # re-review 3's exact construction
        bad = copy.deepcopy(r)
        bad.update(attemptId="bad", sequence=2)
        bad["report"]["cases"][0]["items"][0]["fields"][0].update(expected="\ud800", actual="\ud800")
        return b, k, o, json.loads(json.dumps([r, bad]))
    if cid == "R9-12":
        x1 = bad_of(r, retry_edits["R9-02"], "bad", 2)
        x2 = bad_of(r, retry_edits["R9-03"], "bad2", 3)
        return b, k, o, json.loads(json.dumps([x2, r, x1]))
    if cid == "R9-13":
        x = bad_of(r, retry_edits["R9-02"], "b0", 1)
        return b, k, o, json.loads(json.dumps([x, dict(r, sequence=2)]))
    raise KeyError(cid)


# ---------------------------------------------------------------- generated sets: value pools

POOL_EQ = [None, True, False, 1, 0, -1, "true", "false", "1", "0", "", "routine", "\u00e9", "e\u0301", "\U0001F600",
           [], {}, [True], [1], ["1"], [1, 2], [2, 1], [[1]], [[True]], {"a": 1}, {"a": True}, {"a": 1, "b": 2}, {"b": 2, "a": 1},
           {"a": {"b": [1, True]}}, {"a": {"b": [1, 1]}}]
POOL_SET = [[], ["Missing"], ["Missing", "Missing"], ["Conflicting", "Missing"], ["Missing", "Conflicting"], ["Missing", "Conflicting", "Missing"],
            [True], [1], [1, True], [True, 1], ["1"], [{"a": 1}], [{"a": True}], [[1, 2]], [[2, 1]], [None], [False], [0], ["0"]]


def typeeq():
    """[(tag, x, y, builder)]: c2/f /urgency (untested field) differs between y1 and y2."""
    return [(f"TYPEEQ {i}x{j}", x, y, (lambda x=x, y=y: y_pair(x, y))) for i, x in enumerate(POOL_EQ) for j, y in enumerate(POOL_EQ)]


def typeeq_orig():
    """[(tag, x, y, builder)]: original c1/f /urgency = x, the single retry y1's c1/f /urgency = y."""
    def build(x, y):
        b, k, o, rs = y_world(1)
        set_urgency(o, "c1", x)
        set_urgency(rs[0], "c1", y)
        return b, k, o, rs
    return [(f"TYPEEQ-ORIG {i}x{j}", x, y, (lambda x=x, y=y: build(x, y))) for i, x in enumerate(POOL_EQ) for j, y in enumerate(POOL_EQ)]


def typeeq_m():
    """[(tag, x, y, builder)]: matched c2/f /status/value with expected = actual = x in y1 and y in y2 (null excluded)."""
    pool = [v for v in POOL_EQ if v is not None]
    return [(f"TYPEEQ-M {i}x{j}", x, y, (lambda x=x, y=y: y_pair(x, y, "status"))) for i, x in enumerate(pool) for j, y in enumerate(pool)]


def mset():
    """[(tag, x, y, builder)]: matched c2/q /evidence/causes (a declared multiset) with expected = actual."""
    return [(f"MSET {i}x{j}", x, y, (lambda x=x, y=y: y_pair(x, y, "causes"))) for i, x in enumerate(POOL_SET) for j, y in enumerate(POOL_SET)]


# ---------------------------------------------------------------- SUBST: every member x a value pool

DEEP = [0]
for _ in range(99):  # a value nested 100 arrays deep (beyond the field-value depth limit of 64)
    DEEP = [DEEP]
POOL_SUB = [("missing", MISSING), ("null", None), ("false", False), ("true", True), ("zero", 0), ("one", 1), ("minus-one", -1),
            ("empty", ""), ("absent-literal", "<absent>"), ("absent-upper", "<ABSENT>"), ("missing-literal", "<missing>"),
            ("marker-like", "!str:x"), ("lone-high", "\ud800"), ("lone-low", "\udc00"), ("embedded-lone", "x\udbffy"),
            ("accented", "\u00e9"), ("astral", "\U0001F600"), ("empty-array", []), ("empty-object", {}),
            ("absent-in-array", ["<absent>"]), ("absent-object", {"<absent>": "<absent>"}), ("lone-key", {"\ud800": 0}),
            ("lone-in-array", ["\udfff"]), ("deep", DEEP)]
ADDED_NAMES = [("added-absent", "<absent>"), ("added-lone", "\ud800"), ("added-accented", "\u00e9")]


def pointers(rec):
    """Every member and element of the record at every level (record-rooted JSON pointers; segments not escaped)."""
    out = []

    def walk(v, at):
        if isinstance(v, dict):
            for m in v:
                out.append(f"{at}/{m}")
                walk(v[m], f"{at}/{m}")
        elif isinstance(v, list):
            for i, x in enumerate(v):
                out.append(f"{at}/{i}")
                walk(x, f"{at}/{i}")
    walk(rec, "")
    return out


def objects(rec):
    """Pointers of every object in the record (the root is "")."""
    out = []

    def walk(v, at):
        if isinstance(v, dict):
            out.append(at)
            for m in v:
                walk(v[m], f"{at}/{m}")
        elif isinstance(v, list):
            for i, x in enumerate(v):
                walk(x, f"{at}/{i}")
    walk(rec, "")
    return out


def resolve(rec, pointer):
    """(parent, key) of a pointer whose segments are member names or array indices."""
    parts = pointer.split("/")[1:]
    d = rec
    for p in parts[:-1]:
        d = d[int(p)] if isinstance(d, list) else d[p]
    last = parts[-1]
    return d, (int(last) if isinstance(d, list) else last)


def substitute(rec, pointer, value):
    """A mutated deep copy: the member/element replaced by value, or removed for MISSING (an element is deleted)."""
    out = copy.deepcopy(rec)
    d, key = resolve(out, pointer)
    if value is MISSING:
        del d[key]
    else:
        d[key] = copy.deepcopy(value)
    return out


def add_member(rec, obj_pointer, name):
    out = copy.deepcopy(rec)
    d = out
    for p in obj_pointer.split("/")[1:]:
        d = d[int(p)] if isinstance(d, list) else d[p]
    d[name] = 0
    return out


def subst_entries(which):
    """[(tag, pointer, variant, value-or-name, kind)] for the retry ('retry') or the original ('original').
    kind: 'replace' (value substituted, MISSING = removal) or 'add' (a member named value added with the value 0)."""
    b, k, o, r = r2w()
    rec = r if which == "retry" else o
    out = []
    for p in pointers(rec):
        for name, v in POOL_SUB:
            out.append((f"SUBST-{which.upper()} {p} {name}", p, name, v, "replace"))
    for p in objects(rec):
        for name, n in ADDED_NAMES:
            out.append((f"SUBST-{which.upper()} {p} {name}", p, name, n, "add"))
    return out


def subst_history(which, pointer, value, kind):
    """[mutated r, f] with the original o (which = 'retry'), or the mutated o with [r, f] (which = 'original').
    f is r with attemptId a2 and sequence 2 (identical content: a valid, equivalent sibling)."""
    b, k, o, r = r2w()
    f = dict(copy.deepcopy(r), attemptId="a2", sequence=2)
    if which == "retry":
        m = add_member(r, pointer, value) if kind == "add" else substitute(r, pointer, value)
        return b, k, o, [m, f]
    m = add_member(o, pointer, value) if kind == "add" else substitute(o, pointer, value)
    return b, k, m, [r, f]


# ---------------------------------------------------------------- MULTI: several malformed retries with one valid retry

MALFORMED = {  # name: edit of a copy of r (expected codes are in oracle4.MULTI_CODES)
    "B01": lambda x: item(x, 0, 0).update(scope="<absent>"),
    "B02": lambda x: item(x, 0, 0).update({"from": "<absent>"}),
    "B03": lambda x: x["report"]["cases"][1].update({"class": "<absent>"}),
    "B04": lambda x: item(x, 0, 0).update(declarationId="<absent>"),
    "B05": lambda x: item(x, 0, 0)["fields"][0].update(expected="\ud800", actual="\ud800"),
    "B06": lambda x: item(x, 1, 0)["fields"][0].update(expected={"\udc00": 1}, actual={"\udc00": 1}),
    "B07": lambda x: x.update(label="\ud800"),
    "B08": lambda x: x.update(retryOf=[]),
    "B09": lambda x: x.update(report="bad"),
    "B10": lambda x: x["report"]["cases"][0]["untested"][0].update(reason="\udfff"),
}


def multi():
    """[(tag, names, sequences {name: seq}, input order, builder)]: every pair of malformed retries with the valid
    retry a1, every assignment of the sequences 1..3 and every input order; plus each malformed retry alone with a1
    (both input orders) and every pair without a1."""
    out = []
    names = sorted(MALFORMED)

    def build(spec, order):
        b, k, o, r = r2w()
        recs = {}
        for n, seq in spec.items():
            recs[n] = dict(copy.deepcopy(r), sequence=seq) if n == "a1" else bad_of(r, MALFORMED[n], n.lower(), seq)
        return b, k, o, json.loads(json.dumps([recs[n] for n in order]))
    for x, y in itertools.combinations(names, 2):
        for seqs in itertools.permutations((1, 2, 3)):
            spec = dict(zip((x, y, "a1"), seqs))
            for order in itertools.permutations((x, y, "a1")):
                out.append((f"MULTI {x}+{y} seq{seqs} order{order}", spec, order, (lambda s=spec, od=order: build(s, od))))
        spec = {x: 2, y: 3}
        out.append((f"MULTI {x}+{y} without a1", spec, (x, y), (lambda s=spec, od=(x, y): build(s, od))))
    for x in names:
        for order in ((x, "a1"), ("a1", x)):
            spec = {x: 2, "a1": 1}
            out.append((f"MULTI {x} order{order}", spec, order, (lambda s=spec, od=order: build(s, od))))
    return out


if __name__ == "__main__":
    print(f"TYPEEQ {len(typeeq())}; TYPEEQ-ORIG {len(typeeq_orig())}; TYPEEQ-M {len(typeeq_m())}; MSET {len(mset())}; "
          f"SUBST-RETRY {len(subst_entries('retry'))}; SUBST-ORIGINAL {len(subst_entries('original'))}; MULTI {len(multi())}")
