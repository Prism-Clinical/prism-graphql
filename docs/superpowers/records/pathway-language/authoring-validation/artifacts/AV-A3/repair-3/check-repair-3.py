#!/usr/bin/env python3
"""AV-A3 Repair 3 evidence: JSON types (R3) and Unicode (R4) of program identity. Evidence helper only.

  python3 check-repair-3.py matrix              every row of matrix.json through check-formats.py (exit 1 on any difference)
  python3 check-repair-3.py matrix --submitted  the same rows through the Repair 2 checker 43f639a7 (needs git history)
  python3 check-repair-3.py reviewer [--submitted]  the shared reproduction of re-review 50d708c3, as written there
  python3 check-repair-3.py differential        every program sample against Node: JSON.parse types and code units, the
                                                compiler's package-ID verdict, and White_Space (needs node and the built library)
  python3 check-repair-3.py faults              put each defect back, alone, in memory; the intended rows must read as stated

Uses the builders of ../repair-1/check-repair.py and the repository builder of ../repair-2/check-repair-2.py. Git repositories
are throwaway folders; no tracked file is written. Text that may hold unpaired surrogates is printed with ascii().
"""
import json, os, runpy, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
R2 = runpy.run_path(os.path.join(HERE, "..", "repair-2", "check-repair-2.py"))
R1 = R2["R1"]
cf, chain, edit, load, text, doc = (R1[k] for k in ("cf", "chain", "edit", "load", "text", "doc"))
LOCK, Q0, PROG_2, P1, PROGRAM_1, AUTHOR, FACILITATOR, BASELINE, REPO, AV3 = (
    R1[k] for k in ("LOCK", "Q0", "PROG_2", "P1", "PROGRAM_1", "AUTHOR", "FACILITATOR", "BASELINE", "REPO", "AV3"))
repo = R2["repo"]
SUBMITTED = "43f639a77f73117eb3a7172a8b0fc4e3b4d60e95"
ORIG = '"package": {"id": "fictional.veltry-step-education"'
DEFAULT = '"fictional.veltry-step-education"'
ROWS = doc("repair-3", "matrix.json")["rows"]
DOCS = R1["built"]("worked")[1]


# ---------- samples

def program(token, revision="1"):
    """Program 1 with the raw JSON token text at package.id. Literal characters are written as UTF-8."""
    t = PROGRAM_1.decode()
    assert t.count(ORIG) == 1 and t.count("revision 1.") == 1
    return t.replace(ORIG, '"package": {"id": ' + token).replace("revision 1.", f"revision {revision}.").encode()


def earlier_file(row):
    o, q = row["other"], row["q0"]
    kinds = {
        "program": lambda: program(o, "0"),
        "nested": lambda: b'{"backup": [{"program": ' + program(o, "0") + b"}]}",
        "no-header": lambda: ('{"package": {"id": %s, "state": "Draft"}}' % o).encode(),
        "data": lambda: ('{"id": %s, "values": [%s, %s], "package": "notes"}' % (o, o, q)).encode(),
        "broken": lambda: program(o, "0")[:len(program(o, "0")) // 2],
        "invalid-utf8": lambda: program(o, "0").replace("\ufffd".encode(), b"\xff"),
    }
    data = kinds[row["kind"]]()
    assert row["kind"] != "invalid-utf8" or b"\xff" in data
    return data


def varied(row):
    """The bytes whose package ID the row varies: Q0's program, the later revision's program or the earlier file."""
    return {"q0": lambda: program(row["q0"]), "revision": lambda: program(row["other"], "2"), "earlier": lambda: earlier_file(row)}[row["position"]]()


BUILT = {}


def built(row):
    """(history, git folder) for a row, built once."""
    if row["id"] not in BUILT:
        q0 = program(row["q0"])
        if row["position"] == "earlier":
            steps, lock, start = [{"prior.json": earlier_file(row)}, {"p.json": P1}, {"program.json": q0}], 1, 2
        else:
            steps, lock, start = [{"p.json": P1}, {"program.json": q0}], 0, 1
            if row["position"] == "revision":
                steps.append({"program.json": varied(row)})
        folder, c, g = repo(*steps)
        entries = [edit(LOCK, commit=c[lock], path="p.json"), edit(Q0, commit=c[start], path="program.json", fingerprint=cf.digest_bytes(cf.PROGRAM, q0))]
        if row["position"] == "revision":
            entries.append(edit(PROG_2, commit=c[2], path="program.json", fingerprint=cf.digest_bytes(cf.PROGRAM, varied(row))))
        h = chain(entries)
        assert not cf.structural(cf.root(), cf.root()["$defs"]["history"], h), row["id"]
        cf.in_document(h)
        BUILT[row["id"]] = h, folder
    return BUILT[row["id"]]


def result(m, row):
    """(refusal or None, status or None, reasons); an exception is reported as a crash, never as a refusal."""
    h, folder = built(row)
    try:
        facts = m.check_history(h, DOCS, folder)
    except m.Refused as e:
        return e.finding[1], None, []
    except Exception as e:
        return None, f"crash ({type(e).__name__})", []
    return (None, *m.independence(facts, AUTHOR, FACILITATOR))


def kind_of(v):
    return ("string" if isinstance(v, str) else "boolean" if isinstance(v, bool) else "null" if v is None else "array" if isinstance(v, list)
            else "object" if isinstance(v, dict) else "number")


def helper_kind(m, data):
    i = m.package_id(data)
    return "none" if i is None else "id" if isinstance(i, str) else "unsearchable" if i is getattr(m, "UNSEARCHABLE", object()) else f"other {ascii(i)}"


def details(m, row):
    """The decoding facts the row predicts, observed through the module's own functions. Empty = as predicted."""
    out = []
    token = row["other"] if row["position"] != "q0" else row["q0"]
    if row["decodedType"]:
        v = m.decoded(b'{"v": ' + token.encode() + b"}")
        got = kind_of(v["v"]) if isinstance(v, dict) else "unreadable"
        if got != row["decodedType"]:
            out.append(f"decoded {got}")
    if row["helper"] and row["position"] != "earlier" and (got := helper_kind(m, varied(row))) != row["helper"]:
        out.append(f"helper {got}")
    if row["classify"]:
        i = m.package_id(program(row["q0"]))
        got = m.classify(earlier_file(row), (i,)) or "unrelated" if isinstance(i, str) else f"Q0 id {ascii(i)}"
        if got != row["classify"]:
            out.append(f"classify {got}")
    return out


def matrix(m, submitted=False, show=True):
    """The rows that differ from the prediction: {ID: observed}."""
    bad = {}
    for row in ROWS:
        refused, status, why = result(m, row)
        want, items = row["expect"], len(BASELINE["expectations"])
        credit = items if status == "verified" else 0
        seen = f"{refused or status}{' ' + '+'.join(why) if why else ''}"
        if submitted:
            ok = seen == row["submitted"]
        else:
            ok = (refused or "valid", status, sorted(why)) == (want["history"], want["status"], sorted(want["reasons"])) \
                and (credit == items) == (want["originalCredit"] == "every baseline item")
            if (extra := details(m, row)):
                ok, seen = False, seen + " | " + "; ".join(extra)
        if not ok:
            bad[row["id"]] = seen
        if show:
            print(f"{'ok  ' if ok else 'FAIL'} {row['id']} {row['title'].encode('ascii', 'backslashreplace').decode()}: {seen}; original credit {credit}/{items}"
                  + ("" if ok else f"  (expected {row['submitted'] if submitted else want})"))
    return bad


def submitted_module():
    return load(*(subprocess.run(["git", "-C", REPO, "show", f"{SUBMITTED}:{os.path.relpath(AV3, REPO)}/{f}"], capture_output=True,
                                 text=True, check=True).stdout for f in ("check-formats.py", "schemas.json")))


def reviewer(m):
    """Re-review 2's shared reproduction, unchanged except that an exception is printed instead of ending the run."""
    for name in [42, 1.75, "demo", "42", "\ud800"]:
        d = json.loads(PROGRAM_1)
        d["package"]["id"] = name
        data = json.dumps(d).encode()
        folder, c, g = R1["repo"]([(None, R2["ADD"]), (None, {"program.json": data})])
        h = chain([edit(LOCK, commit=c[0], path="p.json"), edit(Q0, commit=c[1], path="program.json", fingerprint=m.digest_bytes(m.PROGRAM, data))])
        assert not m.structural(m.root(), m.root()["$defs"]["history"], h)
        m.in_document(h)
        try:
            print(repr(name), repr(m.package_id(data)), m.independence(m.check_history(h, DOCS, folder), AUTHOR, FACILITATOR))
        except Exception as e:
            print(repr(name), repr(m.package_id(data)), f"crash ({type(e).__name__}: {ascii(str(e))})")
    return True


# ---------- Node

NODE = r"""
const fs = require('fs'), path = require('path');
const { experimentalCompile } = require(process.argv[2]);
const units = s => Array.from({ length: s.length }, (_, k) => s.charCodeAt(k));
const lone = s => /\p{Surrogate}/u.test(s);
for (const f of fs.readdirSync(process.argv[1]).sort()) {
  let v, out = { file: f };
  try { v = JSON.parse(fs.readFileSync(path.join(process.argv[1], f), 'utf8')); } catch (e) { out.parse = 'error'; console.log(JSON.stringify(out)); continue; }
  const id = v && v.package && typeof v.package === 'object' ? v.package.id : undefined;
  out.type = id === null ? 'null' : Array.isArray(id) ? 'array' : typeof id;
  if (typeof id === 'string') { out.units = units(id); out.lone = lone(id); }
  const r = experimentalCompile(v);
  out.outcome = r.outcome;
  out.packageIdRefused = (r.diagnostics || []).some(d => d.location === '/package/id');
  console.log(JSON.stringify(out));
}
let ws = [];
for (let c = 0; c < 0x110000; c++) if (!(c >= 0xd800 && c <= 0xdfff) && /\p{White_Space}/u.test(String.fromCodePoint(c))) ws.push(c);
console.log(JSON.stringify({ whiteSpace: ws }));
"""


def utf16_units(s):
    b = s.encode("utf-16-le", "surrogatepass")
    return [int.from_bytes(b[k:k + 2], "little") for k in range(0, len(b), 2)]


def differential():
    samples, rows_of = {}, {}
    for row in ROWS:
        for role, data in (("q0", program(row["q0"])), ("varied", varied(row))):
            if role == "varied" and row["position"] == "earlier" and row["kind"] not in ("program", "invalid-utf8"):
                continue
            name = samples.setdefault(data, f"{row['id']}-{role}")
            rows_of.setdefault(name, []).append(row["id"])
    folder = tempfile.mkdtemp()
    for data, name in samples.items():
        with open(os.path.join(folder, name), "wb") as f:
            f.write(data)
    lib = os.path.join(REPO, "libs", "pathway-language", "dist", "index.js")
    lines = [json.loads(x) for x in subprocess.run(["node", "-e", NODE, folder, lib], capture_output=True, text=True, check=True).stdout.splitlines()]
    node = {x["file"]: x for x in lines if "file" in x}
    good, agree, by_design = True, 0, []
    for data, name in sorted(samples.items(), key=lambda x: x[1]):
        n, v, i = node[name], cf.decoded(data), cf.package_id(data)
        why = design = None
        if v is cf.NOT_JSON:
            try:
                data.decode("utf-8")
                design = "duplicate member names: JSON.parse keeps the last; the helper does not read the file as proof" if n.get("parse") != "error" else None
            except UnicodeDecodeError:
                design = "invalid UTF-8: Node reads it with U+FFFD; the helper does not read it as a program" if n.get("parse") != "error" else None
            ok = n.get("parse") == "error" or design is not None
            if design:
                by_design.append((name, design))
        else:
            pid = v["package"].get("id") if isinstance(v, dict) and isinstance(v.get("package"), dict) else None
            ok = n.get("parse") is None and kind_of(pid) == n["type"] and (i is None) == n["packageIdRefused"]
            if isinstance(pid, str):
                ok = ok and utf16_units(pid) == n["units"] and (i is cf.UNSEARCHABLE) == n["lone"]
            if isinstance(i, str):
                ok = ok and i == pid
            why = f"type {kind_of(pid)}/{n['type']}, helper {'none' if i is None else 'id' if isinstance(i, str) else 'unsearchable'}, compiler {n['outcome']}"
            if ok:
                agree += 1
        good = good and ok
        print(f"{'ok  ' if ok else 'FAIL'} {name} (rows {', '.join(rows_of[name])}): {why or ('by design: ' + design if ok and design else 'JSON.parse refuses too' if ok else n)}")
    for row in ROWS:
        if row["compiler"]:
            n = node[samples[varied(row) if row["position"] != "earlier" else program(row["q0"])]]
            got = "SOURCE_INVALID" if n.get("packageIdRefused") else n.get("outcome")
            ok = got == row["compiler"]
            good = good and ok
            if not ok:
                print(f"FAIL {row['id']} compiler: {got}, predicted {row['compiler']}")
    ws = next(x["whiteSpace"] for x in lines if "whiteSpace" in x)
    same = sorted(map(ord, cf.WHITE_SPACE)) == ws
    isspace = [c for c in range(0x110000) if not 0xD800 <= c <= 0xDFFF and chr(c).isspace()]
    good = good and same
    print(f"{'ok  ' if same else 'FAIL'} White_Space: {len(ws)} code points in JavaScript, helper set equal: {same}; "
          f"Python isspace differs at {', '.join(f'U+{c:04X}' for c in sorted(set(isspace) ^ set(ws)))}")
    print(f"compiler verdicts compared for {sum(1 for r in ROWS if r['compiler'])} rows (a difference is printed as FAIL above)")
    print(f"differential: {len(samples)} samples, {agree} agree with JSON.parse and the compiler, {len(by_design)} differ by design, "
          f"{len(samples) - agree - len(by_design)} other")
    return good


# ---------- faults: (name, invariant, rows that must fail and how each must then read, (repaired text, faulty text)...)
PBL = "unverified PROGRAM-BEFORE-LOCK+Q0-NOT-FIRST"
CRASH = "crash (UnicodeEncodeError)"
FAULTS = [
    ("parse_int=str restored", "a JSON integer is never a string", {
        **{r: "verified" for r in ("T01", "T02", "T03", "T07", "T31", "T32", "T35")}, **{r: PBL for r in ("T51", "T52", "T53", "T57", "T61", "T69")},
        "T64": "unverified UNRESOLVED-CONTENT"},
     ("parse_int=Number, parse_float=Number", "parse_int=str, parse_float=Number")),
    ("parse_float=str restored", "a JSON decimal or exponent is never a string", {
        **{r: "verified" for r in ("T04", "T05", "T06", "T33", "T34")}, **{r: PBL for r in ("T54", "T55", "T56", "T63")}},
     ("parse_int=Number, parse_float=Number", "parse_int=Number, parse_float=str")),
    ("numeric IDs accepted as strings", "a numeric package ID is not an identity", {
        **{r: "verified" for r in ("T01", "T02", "T03", "T04", "T05", "T06", "T07", "T31", "T32", "T33", "T34", "T35")}, "T69": PBL},
     ("    if not isinstance(i, str) or all(c in WHITE_SPACE for c in i):",
      "    i = i.token if isinstance(i, Number) else i\n    if not isinstance(i, str) or all(c in WHITE_SPACE for c in i):")),
    ("numeric-looking string IDs rejected", "a string is an identity whatever it spells", {
        **{r: "unverified Q0-NOT-PROGRAM" for r in ("T15", "T16", "T17", "T18", "T19", "T20", "T59")},
        **{r: "unverified NOT-A-PROGRAM" for r in ("T40", "T41", "T42", "T43")}},
     ("if not isinstance(i, str) or all(", 'if not isinstance(i, str) or re.fullmatch(r"-?[0-9.eE+-]+|true|false|null", i) or all(')),
    ("Unicode representability check skipped", "an unpaired surrogate never reaches the search", {
        r: CRASH for r in ("U01", "U02", "U03", "U04", "U05", "U06", "U07", "U08", "U21", "U22", "U23", "U24", "U43")},
     ("    return i if scalar(i) else UNSEARCHABLE", "    return i")),
    ("unpaired high surrogate allowed", "a high surrogate alone is not Unicode text", {r: CRASH for r in ("U01", "U03", "U06", "U08", "U21", "U24", "U43")},
     ("0xD800 <= ord(c) <= 0xDBFF or 0xDC00 <= ord(c) <= 0xDFFF", "0xDC00 <= ord(c) <= 0xDFFF")),
    ("unpaired low surrogate allowed", "a low surrogate alone is not Unicode text", {r: CRASH for r in ("U02", "U04", "U07", "U22")},
     ("0xD800 <= ord(c) <= 0xDBFF or 0xDC00 <= ord(c) <= 0xDFFF", "0xD800 <= ord(c) <= 0xDBFF")),
    ("malformed identity replaced with U+FFFD", "no character is substituted", {
        **{r: "verified" for r in ("U01", "U02", "U03", "U04", "U05", "U06", "U07", "U08", "U21", "U22", "U23", "U24")}, "U43": PBL},
     ("    return i if scalar(i) else UNSEARCHABLE", '    return i if scalar(i) else i.encode("utf-16", "surrogatepass").decode("utf-16", "replace")')),
    ("supplementary characters rejected", "a valid supplementary character is ordinary text", {
        r: "unverified PACKAGE-ID-UNSEARCHABLE" for r in ("U11", "U12", "U13", "U25", "U26", "U31", "U32", "U33")},
     ("0xD800 <= ord(c) <= 0xDBFF or 0xDC00 <= ord(c) <= 0xDFFF", "ord(c) > 0xFFFF or 0xD800 <= ord(c) <= 0xDBFF or 0xDC00 <= ord(c) <= 0xDFFF")),
    ("distinct Unicode identifiers normalized", "identity is exact; nothing is normalized", {"U37": PBL},
     ("    return i if scalar(i) else UNSEARCHABLE", '    return __import__("unicodedata").normalize("NFC", i) if scalar(i) else UNSEARCHABLE')),
    ("later revision identity skipped", "every program event's identity is validated", {
        r: "verified" for r in ("T31", "T32", "T33", "T34", "T35", "T36", "T37", "T38", "T39", "U21", "U22", "U23", "U24")},
     ('                name = package_id(read(git_root, "cat-file", "blob", f"{c}:{p}"))',
      '                name = package_id(read(git_root, "cat-file", "blob", f"{c}:{p}")) if e is q0 else "skipped"')),
    ("incomplete historical evidence verified", "an identity that cannot be searched for leaves the history unshown", {
        r: "verified" for r in ("U01", "U02", "U03", "U04", "U05", "U06", "U07", "U08", "U21", "U22", "U23", "U24", "U43")},
     ('                    out.add("PACKAGE-ID-UNSEARCHABLE")', "                    pass")),
    ("Python whitespace restored", "blank means JavaScript White_Space, as in the compiler", {r: "unverified Q0-NOT-PROGRAM" for r in ("A05", "A06", "A11")},
     ("or all(c in WHITE_SPACE for c in i):", "or not i or i.isspace():")),
    ("lossy escape decoding in the text fallback", "an escaped unpaired surrogate is not a real U+FFFD", {"U40": "unverified UNRESOLVED-CONTENT"},
     ('t = t.encode("utf-16", "surrogatepass").decode("utf-16", "surrogatepass")', 't = t.encode("utf-16", "surrogatepass").decode("utf-16", "replace")')),
    ("invalid UTF-8 skipped by the pre-filter", "a file that reads as a real U+FFFD only with replacement is still read", {"U42": "verified"},
     ('        lossy = any("\\ufffd" in i for i in ids)', "        lossy = False")),
]


def faults():
    good = True
    clean = text("check-formats.py")
    for name, invariant, rows, *changes in FAULTS:
        source = clean
        for new, old in changes:
            assert source.count(new) == 1, (name, new)
            source = source.replace(new, old)
        assert source != clean
        bad = matrix(load(source, text("schemas.json")), show=False)
        hit = all(bad.get(r, "").split(" | ")[0] == want for r, want in rows.items())
        good = good and hit
        print(f"{'ok  ' if hit else 'FAIL'} {name} ({invariant})\n       intended: {'; '.join(f'{r} {w}' for r, w in rows.items())}"
              f"\n       rows that fail ({len(bad)}): {'; '.join(f'{k} {v}' for k, v in bad.items()) or 'none'}")
    ok = not matrix(load(clean, text("schemas.json")), show=False)
    print(f"{'ok  ' if ok else 'FAIL'} without a fault every row passes again")
    return good and ok


if __name__ == "__main__":
    args = sys.argv[1:]
    with tempfile.TemporaryDirectory(prefix="av-a3-r3-") as tempfile.tempdir:
        old = "--submitted" in args
        if args[:1] == ["reviewer"]:
            sys.exit(0 if reviewer(submitted_module() if old else cf) else 1)
        modes = {"differential": differential, "faults": faults}
        if args and args[0] in modes:
            sys.exit(0 if modes[args[0]]() else 1)
        if args[:1] != ["matrix"]:
            sys.exit(__doc__)
        failed = matrix(submitted_module() if old else cf, old)
        print(f"matrix: {len(ROWS) - len(failed)}/{len(ROWS)} as {'recorded for the Repair 2 submission' if old else 'predicted'}")
        sys.exit(1 if failed else 0)
