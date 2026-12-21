#!/usr/bin/env python3
"""AV-A3 evidence checker: validates this slice's example documents against schemas.json and the
cross-document and history rules of artifacts/AV-A3.md. Standard library only.

It is evidence for a specification slice. It is NOT the product importer (AV-B5), binder or
eligibility classifier (AV-B9), executor (AV-B6) or comparator (AV-B7): it compares no actual result.

  python3 check-formats.py check            every positive and negative example (exit 1 on any difference)
  python3 check-formats.py check --stage-1  stage-1 documents only (no program, binding or history read)
  python3 check-formats.py fingerprint F…   print the fingerprint this specification defines for each file
  python3 check-formats.py cross            same structural verdicts from the third-party `jsonschema` (optional)

The structural part implements only the JSON Schema 2020-12 keywords schemas.json uses, and fails on
any other keyword. ponytail: integers only, no fractional numbers (no example has one); AV-B5 uses
the library's `canonicalize`.
"""
import hashlib, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SCHEMAS = os.path.join(HERE, "schemas.json")
CASE_LEVEL = {"compile": "case:compile", "execution": "case:execution"}


class Refused(Exception):
    """One finding: (stage, code, at)."""
    def __init__(self, stage, code, at=""):
        super().__init__(f"{stage} {code} {at}".strip())
        self.finding = (stage, code, at)


# ---------- strict JSON and RFC 8785

def strict(text):
    def pairs(ps):
        keys = [k for k, _ in ps]
        dup = [k for k in keys if keys.count(k) > 1]
        if dup:
            raise Refused("structural", "F-JSON", f"duplicate member {dup[0]}")
        return dict(ps)

    def bad(x):
        raise Refused("structural", "F-JSON", f"number {x}")
    try:
        v = json.loads(text, object_pairs_hook=pairs, parse_constant=bad, parse_float=bad)
        json.dumps(v, ensure_ascii=False).encode("utf-8")  # lone surrogates cannot be encoded
    except (ValueError, UnicodeEncodeError) as e:
        raise Refused("structural", "F-JSON", str(e))
    return v


def canonical(v):
    if v is None or v is True or v is False:
        return json.dumps(v)
    if isinstance(v, int):
        if abs(v) > 2 ** 53 - 1:
            raise Refused("structural", "F-JSON", "integer outside the safe range")
        return str(v)
    if isinstance(v, str):
        return json.dumps(v, ensure_ascii=False)
    if isinstance(v, list):
        return "[" + ",".join(map(canonical, v)) + "]"
    return "{" + ",".join(canonical(k) + ":" + canonical(v[k]) for k in sorted(v, key=lambda k: k.encode("utf-16-be"))) + "}"


def digest(scheme, content):
    return {"scheme": scheme, "sha256": hashlib.sha256(canonical({"scheme": scheme, "content": content}).encode()).hexdigest()}


def digest_bytes(scheme, data):
    return {"scheme": scheme, "sha256": hashlib.sha256(data).hexdigest()}


def case_fp(c):
    return digest("ppl-av-case-input/1", {k: c[k] for k in ("compileMode", "input", "assessment") if k in c})


def collection_fp(d):
    rows = sorted(({"caseId": c["caseId"], "fingerprint": case_fp(c)} for c in d["cases"]), key=lambda r: r["caseId"].encode("utf-16-be"))
    return digest("ppl-av-case-collection/1", {"formatVersion": d["formatVersion"], "cases": rows})


def fingerprint(d):
    v = d["formatVersion"]
    if v == "ppl-av-cases/1":
        return collection_fp(d)
    if v == "ppl-av-configuration/1":
        d = {k: x for k, x in d.items() if k != "reportOnly"}
    return digest(v, d)


def entry_fp(e):
    return digest("ppl-av-history-entry/1", e)


# ---------- structural stage

KEYWORDS = {"$ref", "type", "const", "enum", "required", "properties", "additionalProperties", "items", "minItems",
            "uniqueItems", "minLength", "maxLength", "pattern", "minimum", "allOf", "not", "if", "then", "else", "description", "$comment"}
TYPES = {"object": dict, "array": list, "string": str, "boolean": bool, "null": type(None)}


def eq(a, b):
    return canonical(a) == canonical(b)


def is_type(v, t):
    if t == "integer":
        return isinstance(v, int) and not isinstance(v, bool)
    return isinstance(v, TYPES[t])


def structural(root, s, v, at=""):
    """All findings as (pointer, keyword)."""
    unknown = set(s) - KEYWORDS
    if unknown:
        raise SystemExit(f"schema keyword not implemented: {unknown}")
    out = []
    if "$ref" in s:
        out += structural(root, root["$defs"][s["$ref"].rsplit("/", 1)[1]], v, at)
    t = s.get("type")
    if t and not any(is_type(v, x) for x in ([t] if isinstance(t, str) else t)):
        return out + [(at, "type")]
    if "const" in s and not eq(v, s["const"]):
        out.append((at, "const"))
    if "enum" in s and not any(eq(v, x) for x in s["enum"]):
        out.append((at, "enum"))
    if isinstance(v, dict):
        out += [(at, "required")] * any(k not in v for k in s.get("required", []))
        props = s.get("properties", {})
        for k, x in v.items():
            if k in props:
                out += structural(root, props[k], x, f"{at}/{k}")
            elif s.get("additionalProperties") is False:
                out.append((f"{at}/{k}", "additionalProperties"))
    if isinstance(v, list):
        if len(v) < s.get("minItems", 0):
            out.append((at, "minItems"))
        if s.get("uniqueItems") and len({canonical(x) for x in v}) < len(v):
            out.append((at, "uniqueItems"))
        if "items" in s:
            for i, x in enumerate(v):
                out += structural(root, s["items"], x, f"{at}/{i}")
    if isinstance(v, str):
        if len(v) < s.get("minLength", 0) or len(v) > s.get("maxLength", 1 << 30):
            out.append((at, "minLength" if len(v) < s.get("minLength", 0) else "maxLength"))
        if "pattern" in s and not re.search(s["pattern"], v):
            out.append((at, "pattern"))
    if is_type(v, "integer") and v < s.get("minimum", v):
        out.append((at, "minimum"))
    for x in s.get("allOf", []):
        out += structural(root, x, v, at)
    if "not" in s and not structural(root, s["not"], v, at):
        out.append((at, "not"))
    if "if" in s:
        out += structural(root, s.get("then" if not structural(root, s["if"], v, at) else "else", {}), v, at)
    return out


ROOT = None


def root():
    global ROOT
    if ROOT is None:
        with open(SCHEMAS, encoding="utf-8") as f:
            ROOT = strict(f.read())
    return ROOT


def def_name(v):
    """ppl-av-<name>/1 is $defs/<name>; a later version n is $defs/<name>-<n>."""
    name, n = v[len("ppl-av-"):].rsplit("/", 1)
    return name if n == "1" else f"{name}-{n}"


def parse(path):
    with open(path, encoding="utf-8") as f:
        d = strict(f.read())
    v = d.get("formatVersion") if isinstance(d, dict) else None
    if v not in root()["x-formats"]:
        raise Refused("structural", "F-VERSION", "/formatVersion")
    found = structural(root(), root()["$defs"][def_name(v)], d)
    if found:
        at, kw = found[0]
        raise Refused("structural", "F-SCHEMA", f"{at or '/'} {kw}")
    in_document(d)
    return d


def positions(schema):
    """Repair 1 (F1): every position reachable from a schema, and those that admit an arbitrary object or list."""
    every, opened = set(), []

    def limited(s, t, at):
        """Does s limit what an instance of type t may hold? Visits the members it then admits."""
        if "$ref" in s and limited(root()["$defs"][s["$ref"].rsplit("/", 1)[1]], t, at):
            return True
        kinds = [s["type"]] if isinstance(s.get("type"), str) else s.get("type", [t])
        if t not in kinds or "const" in s or "enum" in s:
            return True
        if t == "object" and s.get("additionalProperties") is False:
            for k, x in s.get("properties", {}).items():
                visit(x, f"{at}/{k}")
            return True
        if t == "array" and "items" in s:
            visit(s["items"], at + "/*")
            return True
        if list(s.get("if", {})) == ["type"]:
            c = s["if"]["type"]
            return limited(s.get("then" if t in ([c] if isinstance(c, str) else c) else "else", {}), t, at)
        return any([limited(x, t, at) for x in s.get("allOf", [])])

    def visit(s, at):
        every.add(at)
        opened.extend(f"{at} {t}" for t in ("object", "array") if not limited(s, t, at))
    visit(schema, "")
    return every, opened


def nodes(v, path=()):
    yield path, v
    for k, x in v.items() if isinstance(v, dict) else enumerate(v) if isinstance(v, list) else ():
        yield from nodes(x, (*path, k))


SMUGGLED = [{"expected": {"value": "True"}}, {"clinicNote": "Proposed"}, [{"leaflet": "Proposed"}], [["leaflet", "Proposed"]],
            {"scheme": "ppl-av-binding/1", "sha256": "0" * 64}]


def smuggle(doc):
    """Every document that differs from doc by structured prediction content at one position."""
    for path, v in nodes(doc):
        for new in SMUGGLED if path else ():
            yield path, put(doc, path, new)
        if isinstance(v, dict):
            yield (*path, "expected"), put(doc, (*path, "expected"), "True")
            yield (*path, "clinicNote"), put(doc, (*path, "clinicNote"), {"leaflet": "Proposed"})


def put(doc, path, new):
    """A copy of doc with new at path; shares what it does not change."""
    if not path:
        return new
    d = dict(doc) if isinstance(doc, dict) else list(doc)
    d[path[0]] = put(d[path[0]], path[1:], new) if len(path) > 1 else new
    return d


def dup(xs):
    seen = set()
    for x in xs:
        if x in seen:
            return x
        seen.add(x)
    return None


def in_document(d):
    """Rules that need only this document but that JSON Schema cannot state."""
    def refuse(code, at):
        raise Refused("in-document", code, str(at))
    v = d["formatVersion"]
    if v == "ppl-av-source-manifest/1":
        if (x := dup(c["citationId"] for c in d["citations"])):
            refuse("F-DUP-CITATION", x)
    if v == "ppl-av-cases/1":
        if (x := dup(c["caseId"] for c in d["cases"])):
            refuse("F-DUP-CASE", x)
    if v in ("ppl-av-predictions/1", "ppl-av-prediction-revision/1"):
        items = d["expectations"] + d.get("withdrawals", [])
        if (x := dup((e["caseId"], e["targetId"]) for e in items)):
            refuse("F-DUP-TARGET", "/".join(x))
        kinds = {}
        for e in d["expectations"]:
            if kinds.setdefault(e["targetId"], e["kind"]) != e["kind"]:
                refuse("F-KIND-CONFLICT", e["targetId"])
            level = CASE_LEVEL.get(e["kind"])
            if (e["targetId"].startswith("case:") or level) and e["targetId"] != level:
                refuse("F-CASE-LEVEL-ID", e["targetId"])
    if v == "ppl-av-binding/1":
        if (x := dup(c["caseId"] for c in d["cases"]["items"])):
            refuse("F-DUP-CASE", x)
        seen = {}
        for t in d["targets"]:
            if t["targetId"] in seen:
                refuse("F-MAP-DUPLICATE" if seen[t["targetId"]] == t.get("declarationId") else "F-MAP-AMBIGUOUS", t["targetId"])
            seen[t["targetId"]] = t.get("declarationId")
        if (x := dup(t["declarationId"] for t in d["targets"] if "declarationId" in t)):
            refuse("F-MAP-DUPLICATE", x)
        for t in d["targets"]:
            if t.get("method") == "direct" and t["targetId"] != t["declarationId"]:
                refuse("F-DIRECT", t["targetId"])
    if v == "ppl-av-history/1":
        prev = None
        for i, e in enumerate(d["entries"]):
            if e["seq"] != i + 1 or e["previousEntry"] != prev:
                refuse("F-CHAIN", e["seq"])
            prev = entry_fp(e)


# ---------- cross-document stage

def cross(code, at=""):
    raise Refused("cross-document", code, str(at))


def check_manifest(m, folder):
    with open(os.path.join(folder, m["attachment"]["fileName"]), "rb") as f:
        if digest_bytes("ppl-av-source-bytes/1", f.read()) != m["attachment"]["fingerprint"]:
            cross("X-SOURCE", m["attachment"]["fileName"])


def check_items(items, cases, manifest):
    modes = {c["caseId"]: c["compileMode"] for c in cases["cases"]}
    cites = {c["citationId"] for c in manifest["citations"]}
    for e in items:
        if e["caseId"] not in modes:
            cross("X-CASE-UNKNOWN", e["caseId"])
        for c in e.get("cites", []):
            if c not in cites:
                cross("X-CITE-UNKNOWN", c)
        x = e.get("expected", {})
        if modes[e["caseId"]] == "preview" and "need" in x:
            cross("X-NEED-PREVIEW", e["targetId"])
        if modes[e["caseId"]] == "normal" and '"marker"' in canonical(x):
            cross("X-MARKER-NORMAL", e["targetId"])


def check_commitment(p, manifest, cases):
    """Needs source manifest and cases only. There is deliberately no program parameter."""
    for part, doc in (("source", manifest), ("cases", cases)):
        if "fingerprint" in p[part] and p[part]["fingerprint"] != fingerprint(doc):
            cross("X-FINGERPRINT", part)
    check_items(p["expectations"], cases, manifest)


KIND = {"Predicate": "predicate", "Finding": "finding", "EvidenceQuery": "query", "Recommendation": "recommendation"}


def check_binding(b, manifest, cases, baseline, revisions, program_bytes, configuration):
    if b["source"] != {"attachment": manifest["attachment"]["fingerprint"], "manifest": fingerprint(manifest)}:
        cross("X-SOURCE")
    if b["tracks"]["original"]["baseline"] != fingerprint(baseline):
        cross("X-PREDICTION-ALTERED", "original")
    revised = b["tracks"]["revised"]
    if revised and revised["revisions"] != [fingerprint(r) for r in revisions]:
        cross("X-PREDICTION-ALTERED", "revised")
    if b["cases"]["collection"] != fingerprint(cases) or b["cases"]["items"] != sorted(
            ({"caseId": c["caseId"], "fingerprint": case_fp(c)} for c in cases["cases"]), key=lambda r: r["caseId"]):
        cross("X-CASE-STALE")
    if b["program"]["fingerprint"] != digest_bytes("ppl-av-program-bytes/1", program_bytes):
        cross("X-PROGRAM-STALE")
    if b["configuration"] != fingerprint(configuration):
        cross("X-CONFIGURATION-STALE")
    program = json.loads(program_bytes)
    if b["program"]["packageId"] != program["package"]["id"]:
        cross("X-PROGRAM-STALE", "packageId")
    declared = {n["id"]: KIND.get(n["kind"]) for n in [program["applicability"], *program["nodes"]]}
    kinds = {e["targetId"]: e["kind"] for r in [baseline, *(revisions if revised else [])] for e in r["expectations"]}
    listed = {t["targetId"]: t for t in b["targets"]}
    if set(listed) != set(kinds):
        cross("X-TARGET-SET", sorted(set(listed) ^ set(kinds))[0])
    for t, kind in kinds.items():
        row = listed[t]
        want = "case-level" if kind in CASE_LEVEL else "unsupported comparison" if kind == "unsupported" else None
        if want or row["outcome"] in ("case-level", "unsupported comparison"):
            if row["outcome"] != want:
                cross("X-OUTCOME", t)
        elif row["outcome"] == "missing target":
            if t in declared:
                cross("X-OUTCOME", t)
        elif row["declarationId"] not in declared:
            cross("X-DECLARATION-UNKNOWN", row["declarationId"])
        elif declared[row["declarationId"]] != kind:
            cross("X-KIND", t)


# ---------- history stage

PROGRAM = "ppl-av-program-bytes/1"
PROGRAM_EVENTS = ("authorship-started", "program-revised")  # Repair 2 (R1): program events by name, whatever their fingerprint
AFTER_Q0 = ("authorship-started", "program-revised", "binding-made", "executed", "results-observed")  # none can precede a program
# Repair 2 (R2): git as committed. Inherited GIT_* variables could point elsewhere; replace refs and grafts could invent ancestry.
GIT_ENV = {**{k: v for k, v in os.environ.items() if not k.startswith("GIT_")},
           "GIT_NO_REPLACE_OBJECTS": "1", "GIT_GRAFT_FILE": os.devnull, "GIT_LITERAL_PATHSPECS": "1"}


class Incomplete(Exception):
    """Repair 2 (R2): a git inspection failed, or cannot show that it covered what it must."""


def git(folder, *args, stdin=None):
    try:
        return subprocess.run(["git", "-C", folder, *args], input=stdin, capture_output=True, env=GIT_ENV)
    except OSError as e:
        return subprocess.CompletedProcess(args, 127, b"", str(e).encode())


def read(folder, *args, stdin=None):
    r = git(folder, *args, stdin=stdin)
    if r.returncode:
        raise Incomplete(f"git {args[0]}: {r.stderr.decode(errors='replace').strip()}")
    return r.stdout


NOT_JSON = object()


class Number:
    """Repair 3 (R3): a JSON number, kept as its token text. Not a string and never converted, so it never equals a string ID,
    any length works and nothing is compared as a float."""
    __slots__ = ("token",)

    def __init__(self, token):
        self.token = token

    def __repr__(self):
        return f"Number({self.token})"


class _Unsearchable:
    def __repr__(self):
        return "UNSEARCHABLE"


UNSEARCHABLE = _Unsearchable()  # Repair 3 (R4): a package ID the compiler accepts but that is not Unicode text
# Repair 3: JavaScript's White_Space, which the compiler's `identifier` (/\P{White_Space}/u) uses. str.isspace adds U+001C-U+001F.
WHITE_SPACE = frozenset(map(chr, (*range(9, 14), 32, 0x85, 0xA0, 0x1680, *range(0x2000, 0x200B), 0x2028, 0x2029, 0x202F, 0x205F, 0x3000)))


def decoded(data):
    """The JSON value of bytes in the form the PPL runner reads (UTF-8 text, then JSON.parse; a byte-order mark is refused by both).
    Duplicate member names, which JSON.parse resolves silently, and NaN or Infinity, which it refuses, give NOT_JSON.
    Numbers are Number tokens (Repair 3), never strings, so no length limit applies and their JSON type is kept."""
    def pairs(ps):
        if len({k for k, _ in ps}) < len(ps):
            raise ValueError("duplicate member name")
        return dict(ps)

    def bad(x):
        raise ValueError(x)
    try:
        return json.loads(data.decode("utf-8"), object_pairs_hook=pairs, parse_int=Number, parse_float=Number, parse_constant=bad)
    except (ValueError, RecursionError):
        return NOT_JSON


def is_program(v):
    return isinstance(v, dict) and isinstance(v.get("ppl"), dict) and "languageVersion" in v["ppl"] and isinstance(v.get("package"), dict)


def scalar(s):
    """Repair 3 (R4): Unicode text, no surrogate code point. Python's json joins an escaped pair into one character, so a
    surrogate left in a decoded string is unpaired: high (D800-DBFF) or low (DC00-DFFF)."""
    return not any(0xD800 <= ord(c) <= 0xDBFF or 0xDC00 <= ord(c) <= 0xDFFF for c in s)


def package_id(data):
    """The package ID if the bytes are a PPL program in the supported JSON input form, else None. The ID is the decoded string,
    exactly (the compiler's `identifier`: a string, not a JSON number or any other type, with a character outside White_Space).
    UNSEARCHABLE (Repair 3, R4): the compiler accepts the ID, but it holds an unpaired surrogate, so it cannot be written as
    UTF-8 and the history cannot be searched for it. Nothing is replaced or normalized. ponytail: JSON programs only; a native
    .ppl file gives None, so its order stays unproven here (AV-B9)."""
    v = decoded(data)
    i = v["package"].get("id") if is_program(v) else None
    if not isinstance(i, str) or all(c in WHITE_SPACE for c in i):
        return None
    return i if scalar(i) else UNSEARCHABLE


ESCAPE = re.compile(r"\\(u[0-9a-fA-F]{4}|.)", re.S)
SHORT = {"b": "\b", "f": "\f", "n": "\n", "r": "\r", "t": "\t"}


def names(t, ids):
    """Does text, after JSON-style unescaping, name one of the IDs as a package: a `package` member and an `id` member with the ID?"""
    t = ESCAPE.sub(lambda m: chr(int(m[1][1:], 16)) if len(m[1]) == 5 else SHORT.get(m[1], m[1]), t)
    t = t.encode("utf-16", "surrogatepass").decode("utf-16", "surrogatepass")  # Repair 3: pairs joined; an unpaired one stays, never U+FFFD
    return bool(re.search(r"\bpackage\b[\"']?\s*[:=]", t)) and any(
        re.search(r"\bid\b[\"']?\s*[:=]\s*[\"']?" + re.escape(i) + r"(?![\w.-])", t) for i in ids)


def classify(data, ids):
    """Repair 2 (R2). "program": the JSON holds, at any depth, a PPL program whose package ID is one of ids. "unresolved": it names one
    of them as a package but cannot be read as such a program (broken, other encoding, byte-order mark, duplicate names, no ppl
    header, inside text). None: unrelated, including unreadable files that do not name the ID."""
    v = decoded(data)
    if v is NOT_JSON:
        try:
            t = data.decode(json.detect_encoding(data), "replace")
        except LookupError:
            t = data.decode("utf-8", "replace")
        return "unresolved" if names(t, ids) else None
    out, todo = None, [v]
    while todo:
        x = todo.pop()
        if isinstance(x, dict):
            p = x.get("package")
            if isinstance(p, dict) and isinstance(p.get("id"), str) and p["id"] in ids:
                if is_program(x):
                    return "program"
                out = "unresolved"
            todo.extend(x.values())
        elif isinstance(x, list):
            todo.extend(x)
        elif isinstance(x, str) and names(x, ids):
            out = "unresolved"
    return out


def history_graph(folder):
    """{commit: parents} for every commit reachable from HEAD or any ref. Shallow or missing history is incomplete."""
    if read(folder, "rev-parse", "--is-shallow-repository").strip() != b"false":
        raise Incomplete("shallow clone")
    graph = {}
    for line in read(folder, "rev-list", "--parents", "--all", "HEAD").decode().splitlines():
        c, *ps = line.split()
        graph[c] = ps
    if not graph or any(p not in graph for ps in graph.values() for p in ps):
        raise Incomplete("a parent commit is missing")
    return graph


def closure(graph, c, down):
    """c and its descendants (down) or ancestors."""
    links = {}
    for x, ps in graph.items():
        for p in ps:
            links.setdefault(p, []).append(x) if down else links.setdefault(x, []).append(p)
    out, todo = set(), [c]
    while todo:
        x = todo.pop()
        if x not in out:
            out.add(x)
            todo.extend(links.get(x, []))
    return out


def objects(folder, commits):
    """{object: first path} for every tree and blob in these commits (deleted, renamed and merge-only content included)."""
    if not commits:
        return {}
    out = {}
    for line in read(folder, "rev-list", "--objects", "--stdin", stdin="\n".join(sorted(commits)).encode() + b"\n").decode(errors="replace").splitlines():
        oid, _, path = line.partition(" ")
        if oid not in commits:
            out.setdefault(oid, path)
    return out


def utf8(data):
    try:
        data.decode("utf-8")
        return True
    except UnicodeDecodeError:
        return False


SEEN = {}  # (repository, blob, ids): kind. Per repository, because each repository must show that it can read the object.


def scan(folder, oids, ids):
    """{blob: kind} for every blob that is a program or unresolved. Every object must be read, or Incomplete."""
    want = [o for o in oids if (folder, o, ids) not in SEEN]
    if want:
        check = read(folder, "cat-file", "--batch-check", stdin="\n".join(want).encode() + b"\n").decode().splitlines()
        if len(check) != len(want) or any(len(x.split()) != 3 or x.split()[0] != o for x, o in zip(check, want)):
            raise Incomplete("an object is missing")
        blobs = [o for o, x in zip(want, check) if x.split()[1] == "blob"]
        for o in set(want) - set(blobs):
            SEEN[(folder, o, ids)] = None
        needles = [i.encode() for i in ids] + [b"\\", b"\0", b"\xff\xfe", b"\xfe\xff"]
        lossy = any("\ufffd" in i for i in ids)  # Repair 3: invalid UTF-8, read with replacement as the runner does, can spell U+FFFD
        for k in range(0, len(blobs), 500):
            part = blobs[k:k + 500]
            raw, at = read(folder, "cat-file", "--batch", stdin="\n".join(part).encode() + b"\n"), 0
            for o in part:
                end = raw.find(b"\n", at)
                got, kind, size = (raw[at:end].decode(errors="replace").split() + ["", ""])[:3]
                if end < 0 or got != o or kind != "blob" or not size.isdigit() or raw[end + 1 + int(size):end + 2 + int(size)] != b"\n":
                    raise Incomplete("an object could not be read")
                data = raw[end + 1:end + 1 + int(size)]
                at = end + 2 + int(size)
                SEEN[(folder, o, ids)] = classify(data, ids) if any(n in data for n in needles) or lossy and not utf8(data) else None
            if at != len(raw):
                raise Incomplete("unexpected output")
    return {o: SEEN[(folder, o, ids)] for o in oids if SEEN[(folder, o, ids)]}


def ordering(h, lock, q0, git_root, earlier=None):
    """Reasons why the record does not show the lock before every recorded program. Empty = shown. Repair 1 (F2); Repair 2:
    every program event is checked (R1), and earlier content is found by decoded package ID in every commit (R2).
    `earlier` receives (reason, blob, path) for a person to examine."""
    if not lock:
        return ["NO-LOCK"]
    if not q0:
        return ["NO-Q0"]
    out, es = set(), h["entries"]
    programs = [e for e in es if e["event"] in PROGRAM_EVENTS or (e["subject"]["fingerprint"] or {}).get("scheme") == PROGRAM]
    if any(e["event"] in AFTER_Q0 for e in es[:q0["seq"] - 1]) or any(e["seq"] < q0["seq"] for e in programs):
        out.add("Q0-NOT-FIRST")
    for e in programs:
        if (e["subject"]["fingerprint"] or {}).get("scheme") != PROGRAM:
            out.add("Q0-NOT-PROGRAM" if e is q0 else "PROGRAM-FINGERPRINT")
    if not git_root or any(e["evidence"]["type"] != "git-commit" for e in [lock, *programs]):
        out.add("NO-GIT")
        if not git_root or "git-commit" not in (lock["evidence"]["type"], q0["evidence"]["type"]) or lock["evidence"]["type"] != q0["evidence"]["type"]:
            return sorted(out)
    lc, qc = lock["evidence"]["commit"], q0["evidence"]["commit"]

    def ancestor(a, b):
        return git(git_root, "merge-base", "--is-ancestor", a, b).returncode == 0
    if lc == qc or not ancestor(lc, qc):
        out.add("ORDER")
    try:
        graph = history_graph(git_root)
        if lc not in graph or qc not in graph:
            raise Incomplete("evidence commit not in the history")
        from_q0, past_lock = closure(graph, qc, True), closure(graph, lc, False)
        not_after_lock = set(graph) - (closure(graph, lc, True) - {lc})
        not_from_q0 = set(graph) - from_q0
        ids, own, recognized = set(), set(), []
        for e in es:
            if e["evidence"]["type"] != "git-commit" or not (e in programs or e["event"] in AFTER_Q0):
                continue
            c, p = e["evidence"]["commit"], e["evidence"]["path"]
            if c not in from_q0:
                out.add("Q0-NOT-FIRST")
            if e in programs:
                name = package_id(read(git_root, "cat-file", "blob", f"{c}:{p}"))
                if name is None:
                    out.add("Q0-NOT-PROGRAM" if e is q0 else "NOT-A-PROGRAM")
                    continue
                if name is UNSEARCHABLE:  # Repair 3 (R4): never searched, cached or encoded; the order stays unshown
                    out.add("PACKAGE-ID-UNSEARCHABLE")
                    continue
                ids.add(name)
                own.add(read(git_root, "rev-parse", f"{c}:{p}").decode().strip())
                recognized.append(p)
        if ids:
            ids = tuple(sorted(ids))
            sets = {"lock": objects(git_root, past_lock), "not-after-lock": objects(git_root, not_after_lock), "q0": objects(git_root, not_from_q0)}
            everything = {**sets["not-after-lock"], **sets["q0"]}
            kinds = {**scan(git_root, everything, ids), **{o: "program" for o in own if o in everything}}  # exact bytes, as in Repair 1
            for where, reason in (("lock", "PROGRAM-BEFORE-LOCK"), ("not-after-lock", "PROGRAM-NOT-AFTER-LOCK"), ("q0", "Q0-NOT-FIRST")):
                for o in sets[where]:
                    if kinds.get(o) == "program" and (where != "not-after-lock" or o not in sets["lock"]):
                        out.add(reason)
                        earlier is not None and earlier.append((reason, o, everything[o]))
            for o, kind in kinds.items():
                if kind == "unresolved":
                    out.add("UNRESOLVED-CONTENT")
                    earlier is not None and earlier.append(("UNRESOLVED-CONTENT", o, everything[o]))
        if not out & {"PROGRAM-BEFORE-LOCK", "PROGRAM-NOT-AFTER-LOCK", "Q0-NOT-FIRST", "UNRESOLVED-CONTENT"}:
            commits = "\n".join(sorted(not_after_lock | not_from_q0)).encode() + b"\n"
            for p in recognized:  # the path of a recognized program; an unrecognized artifact already has its reason
                if read(git_root, "rev-list", "--full-history", "--stdin", "--", p, stdin=commits).strip():
                    out.add("PATH-USED-BEFORE")  # Repair 1's path check: the file existed earlier, holding something not recognized
    except Incomplete as x:
        out.add("GIT-INCOMPLETE")
        earlier is not None and earlier.append(("GIT-INCOMPLETE", None, str(x)))
    return sorted(out)


def check_history(h, docs, git_root=None):
    """docs: {fingerprint sha256: parsed document}. Refuses an invalid history. Returns what the record shows, for `independence`."""
    def refuse(code, at=""):
        raise Refused("history", code, str(at))
    lock = q0 = x0 = baseline = None
    problems, between, programs, earlier = [], [], set(), []
    for e in h["entries"]:
        ev, s, d = e["event"], e["subject"], docs.get((e["subject"]["fingerprint"] or {}).get("sha256"))
        if ev == "baseline-locked":
            if lock:
                refuse("H-SECOND-BASELINE", e["seq"])
            if any(x["event"] in AFTER_Q0 for x in h["entries"][:e["seq"] - 1]):
                refuse("H-LATE-BASELINE", e["seq"])
            if d is None or d.get("designation") != "baseline":
                refuse("H-LOCK-MISMATCH", e["seq"])
            lock, baseline = e, d
        if ev == "draft-saved" and lock:
            refuse("H-LATE-DRAFT", e["seq"])
        if ev == "authorship-started":
            q0 = q0 or e
        if ev in ("executed", "results-observed"):
            x0 = x0 or e  # results are accessible from the first execution record
        if (s["fingerprint"] or {}).get("scheme") == PROGRAM:
            programs.add(s["fingerprint"]["sha256"])
        if ev == "prediction-revised":
            if d is None:
                refuse("H-DOCUMENT", e["seq"])
            known = {f["sha256"] for f in (x["subject"]["fingerprint"] for x in h["entries"][:e["seq"] - 1]
                     if x["event"] in ("baseline-locked", "prediction-revised")) if f}
            if d["predecessor"]["fingerprint"]["sha256"] not in known:
                refuse("H-PREDECESSOR", d["revisionId"])
            if d["category"] != ("C" if x0 else "B"):
                refuse("H-CATEGORY", d["revisionId"])
            if d["appliesTo"]["program"] and d["appliesTo"]["program"]["fingerprint"]["sha256"] not in programs:
                refuse("H-PROGRAM-UNRECORDED", d["revisionId"])
            if not q0:
                between.append(d["revisionId"])
        if ev == "binding-made":
            if d is None:
                problems.append("BINDING-NOT-SUPPLIED")
            elif d["program"]["fingerprint"]["sha256"] not in programs:
                refuse("H-PROGRAM-UNRECORDED", s["id"])
            elif not lock or d["tracks"]["original"]["baseline"] != lock["subject"]["fingerprint"]:
                refuse("H-BINDING-BASELINE", s["id"])
        if e["evidence"]["type"] == "git-commit" and git_root:
            c, p = e["evidence"]["commit"], e["evidence"]["path"]
            r = git(git_root, "cat-file", "blob", f"{c}:{p}")  # Repair 2: the committed bytes, never a textconv or a tree listing
            if r.returncode or git(git_root, "merge-base", "--is-ancestor", c, "HEAD").returncode:
                refuse("H-GIT", e["seq"])
            if s["fingerprint"]:
                try:
                    got = digest_bytes(s["fingerprint"]["scheme"], r.stdout) if s["fingerprint"]["scheme"].endswith("-bytes/1") else fingerprint(strict(r.stdout.decode()))
                except (Refused, KeyError, TypeError, AttributeError, ValueError):
                    got = None  # Repair 2: content that cannot be fingerprinted under its scheme does not match it
                if got != s["fingerprint"]:
                    refuse("H-GIT", e["seq"])
    return {"lock": lock, "baseline": baseline, "q0": q0, "x0": x0, "problems": problems + ordering(h, lock, q0, git_root, earlier), "earlier": earlier,
            "betweenLockAndQ0": between, "recordedBy": {e["recordedBy"] for e in h["entries"][:q0["seq"] if q0 else None]}}


def independence(facts, author, facilitator):
    """SPEC § 6.10 status, with every reason, from recorded evidence. Statements are taken as recorded, never
    authenticated; `verified` means on the recorded evidence, after which a person still examines the repository."""
    lock = facts["lock"] and facts["lock"]["subject"]["fingerprint"]
    for x in (author, facilitator):  # an adverse statement about this baseline counts wherever it was filed
        if x and x["baseline"] == lock and (
                x["lockBeforeProgramWork"] == "no" if x["role"] == "facilitator" else True in x["beforeLock"].values() or x["resultsSeenBeforeLock"]):
            return "not-independent", ["DISCLOSED"]
    out = list(facts["problems"])
    said = "unknown"
    if author is None:
        out.append("NO-AUTHOR")
    elif author["role"] != "author":
        out.append("AUTHOR-ROLE")
    else:
        said = author.get("facilitatorPresent", "unknown")
        if author["baseline"] != lock:
            out.append("AUTHOR-BASELINE")
        if not facts["baseline"] or author["signedBy"] != facts["baseline"]["author"]:
            out.append("AUTHOR-IDENTITY")
    if facilitator is None:
        if said == "no":
            if facts["recordedBy"] != {author["signedBy"]}:
                out.append("PARTICIPATION-CONTRADICTED")
        else:
            out.append("FACILITATOR-RECORD-MISSING" if said == "yes" else "PARTICIPATION-UNKNOWN")
    elif facilitator["role"] != "facilitator":
        out.append("FACILITATOR-ROLE")
    else:
        if said == "no":
            out.append("PARTICIPATION-CONTRADICTED")
        if facilitator["baseline"] != lock:
            out.append("FACILITATOR-BASELINE")
        if author and facilitator["signedBy"] == author["signedBy"]:
            out.append("FACILITATOR-IDENTITY")
        if facilitator["lockBeforeProgramWork"] != "yes":
            out.append("FACILITATOR-NOT-OBSERVED")
    return ("unverified", out) if out else ("verified", [])


# ---------- runner

def load_context(folder):
    ctx = {}
    for name in ("source-manifest", "cases", "predictions.baseline", "configuration"):
        p = os.path.join(folder, name + ".json")
        if os.path.exists(p):
            ctx[name] = parse(p)
    return ctx


def main(argv):
    if argv[:1] == ["fingerprint"]:
        for p in argv[1:]:
            print(p, json.dumps(fingerprint(parse(p))))
        return 0
    if argv[:1] not in (["check"], ["cross"]):
        print(__doc__)
        return 2
    results = []

    def expect(name, want, fn):
        try:
            fn()
            got = "valid"
        except Refused as e:
            got = " ".join(str(x) for x in e.finding if x)
        results.append(got == want)
        print(f"{'ok  ' if got == want else 'FAIL'} {name}: {got}" + ("" if got == want else f"  (expected {want})"))
    with open(os.path.join(HERE, "examples.json"), encoding="utf-8") as f:
        plan = json.load(f)

    if argv[0] == "cross":
        import jsonschema  # optional second implementation; never required
        for row in plan["valid"] + plan["invalid"]:
            with open(os.path.join(HERE, row["file"]), encoding="utf-8") as f:
                d = json.load(f)
            v = d.get("formatVersion", "")
            if v not in root()["x-formats"]:
                continue
            name = def_name(v)
            theirs = not jsonschema.Draft202012Validator({**root()["$defs"][name], "$defs": root()["$defs"]}).is_valid(d)
            ours = bool(structural(root(), root()["$defs"][name], d))
            results.append(theirs == ours)
            print(f"{'ok  ' if theirs == ours else 'FAIL'} {row['file']}: structurally {'refused' if theirs else 'accepted'} by both" if theirs == ours else f"FAIL {row['file']}")
        with open(os.path.join(HERE, "repair-1/cases.all-members.json"), encoding="utf-8") as f:
            swept = [d for _, d in smuggle(json.load(f))]
        theirs = jsonschema.Draft202012Validator({**root()["$defs"]["cases"], "$defs": root()["$defs"]})
        results.append(not any(theirs.is_valid(d) for d in swept))
        print(f"{'ok  ' if results[-1] else 'FAIL'} sweep: {len(swept)} documents with prediction content at one position, all refused by jsonschema")
        print(f"cross: {sum(results)}/{len(results)} structural verdicts agree with jsonschema")
        return 0 if all(results) else 1

    stage1 = "--stage-1" in argv
    repo = subprocess.run(["git", "-C", HERE, "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()

    def run(row):
        path = os.path.join(HERE, row["file"])
        folder = os.path.join(HERE, row.get("context", os.path.dirname(row["file"])))

        def go():
            d = parse(path)
            v, c = d["formatVersion"], load_context(folder)
            c.update({k: parse(os.path.join(folder, f)) for k, f in row.get("overrides", {}).items()})
            if v == "ppl-av-source-manifest/1":
                check_manifest(d, os.path.dirname(path))
            if v == "ppl-av-predictions/1":
                check_commitment(d, c["source-manifest"], c["cases"])
            if v == "ppl-av-prediction-revision/1":
                check_items(d["expectations"], c["cases"], c["source-manifest"])
            if v == "ppl-av-binding/1":
                revs = [parse(os.path.join(folder, r)) for r in row.get("revisions", [])]
                with open(os.path.join(repo if row["program"].startswith("libs/") else folder, row["program"]), "rb") as f:
                    check_binding(d, c["source-manifest"], c["cases"], c["predictions.baseline"], revs, f.read(), c["configuration"])
            if v == "ppl-av-history/1":
                docs = {}
                for r in row["documents"]:
                    x = parse(os.path.join(HERE, r))
                    docs[fingerprint(x)["sha256"]] = x
                facts = check_history(d, docs, repo)
                for s in row.get("independence", []):
                    a, b = (parse(os.path.join(HERE, s[k])) if s[k] else None for k in ("author", "facilitator"))
                    got, why = independence(facts, a, b)
                    results.append(got == s["status"])
                    why = why or ["(on the recorded evidence; a person must still examine the repository and the free text)"]
                    print(f"{'ok  ' if got == s['status'] else 'FAIL'} {row['file']} + {s['author']} + {s['facilitator']}: independence {got} {' '.join(why)}")
        return go

    for kind in ("valid", "invalid"):
        for row in plan[kind]:
            if stage1 and not row.get("stage1"):
                continue
            expect(row["file"], row.get("expect", "valid"), run(row))

    # Properties of the formats themselves.
    worked = load_context(os.path.join(HERE, "worked"))
    cases, base = worked["cases"], worked["predictions.baseline"]

    def prop(name, ok):
        results.append(bool(ok))
        print(f"{'ok  ' if ok else 'FAIL'} property: {name}")
    shuffled = {**cases, "cases": cases["cases"][::-1]}
    prop("reordering cases keeps every case fingerprint and the collection fingerprint", collection_fp(shuffled) == collection_fp(cases))
    relabelled = {**cases, "cases": [{**c, "description": "x"} for c in cases["cases"]]}
    prop("a changed case description changes no fingerprint", collection_fp(relabelled) == collection_fp(cases))
    prop("a changed case input changes its fingerprint", case_fp({**cases["cases"][0], "compileMode": "preview"}) != case_fp(cases["cases"][0]))
    if not stage1:
        first, third = (parse(os.path.join(HERE, "worked", f))["cases"]["items"] for f in ("binding-2.json", "variants/binding-3.case-correction.json"))
        prop("a case correction changes only the corrected case's fingerprint in the binding", [x["caseId"] for x, y in zip(first, third) if x != y] == ["step-denied"])
    combined = strict(json.dumps({"sourceManifest": worked["source-manifest"], "cases": cases, "predictions": base}))
    prop("splitting a combined file gives the separately computed fingerprints", [fingerprint(combined[k]) for k in ("sourceManifest", "cases", "predictions")]
         == [fingerprint(worked["source-manifest"]), fingerprint(cases), fingerprint(base)])
    prop("the cases half of a split contains no expected value", not any(w in canonical(combined["cases"]) for w in ('"expected"', '"expectations"', '"rationale"')))
    # Repair 1 (F1): no structured prediction content anywhere in a case.
    every, opened = positions(root()["$defs"]["cases"])
    opened += positions(root()["$defs"]["configuration"])[1]
    prop(f"no position in a case or configuration admits an arbitrary object or list ({len(opened)} open{': ' + ', '.join(opened) if opened else ''})", not opened)
    full = parse(os.path.join(HERE, "repair-1/cases.all-members.json"))
    used = {"".join("/*" if isinstance(k, int) else f"/{k}" for k in p) for p, _ in nodes(full)}
    prop(f"the all-members example uses every admitted position ({len(every)}; unused: {sorted(every - used)})", used == every)
    swept = [("/" + "/".join(map(str, p)), structural(root(), root()["$defs"]["cases"], d)) for p, d in smuggle(full)]
    prop(f"prediction content at any one position is refused ({len(swept)} documents; accepted: {[p for p, f in swept if not f]})", all(f for _, f in swept))
    prop("the reviewer's F1 example is refused in the worked cases", structural(root(), root()["$defs"]["cases"], put(
        cases, ("cases", 0, "input", "records", 0, "assertion"), {"expected": {"value": "True"}})) == [("/cases/0/input/records/0/assertion", "enum")])
    other = put(base, ("expectations", 0, "rationale"), "Changed.")
    run_inputs = [{k: c[k] for k in ("caseId", "compileMode", "input", "assessment") if k in c} for c in cases["cases"]]
    prop("changing only the expectations changes their fingerprint and no execution input", fingerprint(other) != fingerprint(base)
         and other["cases"]["fingerprint"] == collection_fp(cases) == collection_fp({**cases, "cases": run_inputs}))
    prop("what the executor receives has no description", not any("description" in c for c in run_inputs))
    for row in plan["caseInputs"] if not stage1 else []:
        doc = parse(os.path.join(HERE, row["file"]))
        bad = sorted(c["caseId"] for c in doc["cases"] if structural(root(), root()["$defs"]["completeInput"], c["input"]))
        prop(f"{row['file']}: cases classified invalid-case before execution = {row['invalidCase']}", bad == row["invalidCase"])
    print(f"check-formats: {sum(results)}/{len(results)} as specified")
    return 0 if all(results) else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
