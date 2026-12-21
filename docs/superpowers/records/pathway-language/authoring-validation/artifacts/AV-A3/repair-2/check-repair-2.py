#!/usr/bin/env python3
"""AV-A3 Repair 2 evidence: program-event evidence (R1) and earlier programs in git (R2). Evidence helper only.

  python3 check-repair-2.py matrix             every row of matrix.json through check-formats.py (exit 1 on any difference)
  python3 check-repair-2.py matrix --submitted the same rows through the checker of the Repair 1 submission (needs git history)
  python3 check-repair-2.py git-failures       make every git call of a verified check fail, one at a time; none may stay verified
  python3 check-repair-2.py identity           package IDs against JavaScript's JSON.parse, which the PPL runner uses (needs node)
  python3 check-repair-2.py faults             put each defect back, alone, in memory; the matching rows must fail

Uses the builders of ../repair-1/check-repair.py. Git repositories are throwaway folders; no tracked file is written.
"""
import json, os, runpy, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
R1 = runpy.run_path(os.path.join(HERE, "..", "repair-1", "check-repair.py"))
globals().update({k: R1[k] for k in ("cf", "chain", "edit", "ledger", "load", "text", "doc", "statement", "W", "LOCK", "Q0", "PROG_2", "BIND_2", "RUN_1",
                                     "REPO", "WORKED", "FP", "BASELINE", "AV3", "P1", "P2", "PROGRAM_1", "EARLIER")})
SUBMITTED = "818bd238f416adcc6fd81fbc011d21454a162d7a"
ID = json.loads(PROGRAM_1)["package"]["id"]
DIFFERENT = doc("repair-2", "discrepancies.json")["rows"]


# ---------- throwaway repositories

def repo(*steps):
    """Steps: {path: bytes or None}, ("on", branch, {files}), ("merge", branch) or ("merge", branch, {files}).
    A new branch starts at the current commit. Returns the folder, the commit of each step and a git function."""
    folder = tempfile.mkdtemp(prefix="av-a3-r2-")
    env = {**os.environ, "GIT_CONFIG_GLOBAL": os.devnull, "GIT_CONFIG_SYSTEM": os.devnull}
    for r in ("AUTHOR", "COMMITTER"):
        env.update({f"GIT_{r}_NAME": "fictional", f"GIT_{r}_EMAIL": "fictional@example.invalid"})

    def g(*a):
        return subprocess.run(["git", "-C", folder, *a], env=env, check=True, capture_output=True, text=True).stdout.strip()
    g("init", "-q", "-b", "main")
    g("commit", "-q", "--allow-empty", "-m", "start")
    commits = []
    for s in steps:
        kind, branch, files = (None, None, s) if isinstance(s, dict) else (*s, {})[:3]
        if kind == "on":
            g("checkout", "-q", *([] if g("branch", "--list", branch) else ["-b"]), branch)
        if kind == "merge":
            g("merge", "-q", "--no-ff", "--no-commit", branch)
        for p, data in files.items():
            if data is None:
                os.remove(os.path.join(folder, p))
            else:
                with open(os.path.join(folder, p), "wb") as f:
                    f.write(data)
        g("add", "-A")
        g("commit", "-q", "--allow-empty", "-m", "step")
        commits.append(g("rev-parse", "HEAD"))
    return folder, commits, g


ADD, PROG = {"p.json": P1}, {"program.json": PROGRAM_1}


def at(steps, lock, q0, more=lambda c: [], after=None, **q):
    folder, c, g = repo(*steps)
    folder = after and after(folder, c, g) or folder
    return [edit(LOCK, commit=c[lock], path="p.json"), edit(Q0, commit=c[q0], path="program.json", **q), *more(c)], folder


def prior(data, path="prior.txt"):
    """The earlier file, then the lock, then the program."""
    return lambda: at([{path: data}, ADD, PROG], 1, 2)


def bytes_fp(data, scheme="ppl-av-program-bytes/1"):
    return cf.digest_bytes(scheme, data)


def git_ev(e, src):
    return edit(e, **{k: src["evidence"][k] for k in ("commit", "path")})


def shallow(folder, c, g):
    subprocess.run(["git", "clone", "-q", "--depth", "2", "file://" + folder, folder + "-shallow"], check=True)
    return folder + "-shallow"


def loose(folder, c, g):
    oid = g("rev-parse", c[0] + ":prior.txt")
    p = os.path.join(folder, ".git/objects", oid[:2], oid[2:])
    os.chmod(p, 0o644)
    return p


def lose(folder, c, g):
    os.remove(loose(folder, c, g))


def damage(folder, c, g):
    with open(loose(folder, c, g), "r+b") as f:
        f.truncate(20)


def pretend(how):
    """Make git show the program as a child of the lock, although it was committed on an unrelated branch."""
    def after(folder, c, g):
        if how == "replace":
            g("replace", "--graft", c[2], c[0])
        else:
            with open(os.path.join(folder, ".git/info/grafts"), "w") as f:
                f.write(f"{c[2]} {c[0]}\n")
    return after


ESCAPED = EARLIER.replace(b"fictional.veltry", rb"fictional\u002eveltry")
PRIOR = json.loads(EARLIER)
NULL = ledger(edit(PROG_2, fingerprint=None))
AGAIN = {**edit(Q0), "event": "program-revised"}
THREE = PROGRAM_1.replace(b"revision 1.", b"revision 3.")
UNRELATED = {"image.bin": bytes(range(256)) * 9, "broken.json": b'{"id": ', "latin.txt": "caf\xe9".encode("latin-1"), "empty": b"",
             "deep.json": b"[" * 100000, "wide.txt": "other".encode("utf-16"), "data.json": b'{"package": {"id": 7}, "ppl": []}', "list.json": b"[1, null]"}

# name: () -> (entries, git folder)
HISTORIES = {
    # R1: program events
    "null-ledger": lambda: ([*W[:4], NULL], REPO),
    "baseline-fp-ledger": lambda: ([*W[:4], ledger(edit(PROG_2, fingerprint=FP(BASELINE)))], REPO),
    "baseline-fp-its-file": lambda: ([*W[:4], git_ev(edit(PROG_2, fingerprint=FP(BASELINE)), LOCK)], REPO),
    "source-scheme": lambda: ([*W[:4], edit(PROG_2, fingerprint=bytes_fp(P2, "ppl-av-source-bytes/1"))], REPO),
    "baseline-fp-program-file": lambda: ([*W[:4], edit(PROG_2, fingerprint=FP(BASELINE))], REPO),
    "null-git": lambda: ([*W[:4], edit(PROG_2, fingerprint=None)], REPO),
    "program-fp-ledger": lambda: ([*W[:4], ledger(PROG_2)], REPO),
    "wrong-bytes": lambda: ([*W[:4], git_ev(PROG_2, Q0)], REPO),
    "missing-path": lambda: ([*W[:4], edit(PROG_2, path=f"{WORKED}/program-9.json")], REPO),
    "unreachable": lambda: at([ADD, PROG, ("on", "side", {"program.json": P2}), ("on", "main", {"x": b"x"})], 0, 1,
                              lambda c: [edit(PROG_2, commit=c[2], path="program.json")]),
    "not-a-program": lambda: ([*W[:4], edit(PROG_2, path=f"{WORKED}/veltry-plan.txt", fingerprint=bytes_fp(text("worked", "veltry-plan.txt").encode()))], REPO),
    "repeated-authorship-null": lambda: ([*W[:4], {**NULL, "event": "authorship-started"}], REPO),
    "repeated-authorship-complete": lambda: ([*W[:4], {**PROG_2, "event": "authorship-started"}], REPO),
    "later-revision": lambda: ([*W[:4], PROG_2], REPO),
    "complete-then-null": lambda: ([*W, NULL], REPO),
    "null-between": lambda: ([LOCK, Q0, PROG_2, NULL, AGAIN], REPO),
    "valid-twice": lambda: ([LOCK, Q0, PROG_2, AGAIN], REPO),
    "lock-only": lambda: (W[:3], REPO),
    "other-event-ledger": lambda: ([*W[:4], {**ledger(PROG_2), "event": "cases-revised"}], REPO),
    "program-before-lock-as-draft": lambda: ([{**edit(Q0), "event": "draft-saved"}, LOCK, Q0], REPO),
    "run-before-lock": lambda: at([{"run.txt": b"run"}, ADD, PROG], 1, 2, lambda c: [edit(RUN_1, commit=c[0], path="run.txt")]),
    "no-git": lambda: ([LOCK, Q0], None),
    # R2: earlier programs
    "clean": lambda: at([ADD, PROG], 0, 1),
    "prior-json": prior(EARLIER, "prior.json"),
    "prior-txt": prior(EARLIER),
    "prior-no-extension": prior(EARLIER, "prior"),
    "prior-escaped": prior(ESCAPED, "prior.json"),
    "prior-escaped-names": prior(ESCAPED.replace(b'"package"', rb'"pack\u0061ge"').replace(b'"id": "fict', rb'"\u0069d": "fict'), "prior.json"),
    "prior-reformatted": prior(json.dumps(dict(reversed(PRIOR.items())), indent="\t").replace('"id":', '"id"\r\n :').encode()),
    "prior-changed": prior(json.dumps({**PRIOR, "nodes": []}).encode(), "notes-0.data"),
    "prior-long-number": prior(EARLIER.replace(b'"nonclinical": true', b'"nonclinical": true, "x": ' + b"9" * 5000)),
    "prior-embedded": prior(json.dumps({"backup": [{"program": PRIOR}]}).encode(), "backup.json"),
    "prior-deleted": lambda: at([{"prior.txt": EARLIER}, {"prior.txt": None}, ADD, PROG], 2, 3),
    "prior-moved": lambda: at([{"prior.txt": EARLIER}, {"prior.txt": None, "program.json": EARLIER}, ADD, PROG], 2, 3),
    "prior-in-lock-commit": lambda: at([{**ADD, "prior.txt": EARLIER}, PROG], 0, 1),
    "merged-before-lock": lambda: at([("on", "side", {"prior.json": EARLIER}), {"prior.json": None}, ("on", "main", {"x": b"x"}), ("merge", "side"), ADD, PROG], 4, 5),
    "in-merge-commit": lambda: at([("on", "side", {"y": b"y"}), ("on", "main", {"x": b"x"}), ("merge", "side", {"prior.json": EARLIER}), {"prior.json": None}, ADD, PROG], 4, 5),
    "merged-after-q0": lambda: at([("on", "side", {"prior.json": EARLIER}), ("on", "main", ADD), PROG, ("merge", "side")], 1, 2),
    "never-merged": lambda: at([("on", "side", {"prior.json": EARLIER}), ("on", "main", ADD), PROG], 1, 2),
    "beside-q0": lambda: at([ADD, ("on", "side", {"prior.json": EARLIER}), ("on", "main", PROG), ("merge", "side")], 0, 2),
    "between-lock-and-q0": lambda: at([ADD, {"prior.txt": EARLIER}, PROG], 0, 2),
    "modified-after-lock": lambda: at([ADD, PROG, {"program.json": P2}], 0, 1, lambda c: [edit(PROG_2, commit=c[2], path="program.json")]),
    "modified-unrecorded": lambda: at([ADD, PROG, {"program.json": THREE}], 0, 1),
    # unrelated content
    "other-package": prior(EARLIER.replace(ID.encode(), b"fictional.other-plan")),
    "other-case": prior(EARLIER.replace(ID.encode(), ID.title().encode())),
    "longer-id": prior(EARLIER.replace(ID.encode(), ID.encode() + b"-2")),
    "prose": prior(f"The package will be called {ID}.\nThe package id: {ID}\n".encode(), "notes.md"),
    "unrelated-json": prior(json.dumps({"id": ID, "package": ID, "packageId": ID, "ppl": {"languageVersion": "ppl-1"}, "note": f'"{ID}"'}).encode(), "index.json"),
    "unrelated-files": lambda: at([UNRELATED, ADD, PROG], 1, 2),
    "path-used-before": lambda: at([{"program.json": b'{"todo": "write it"}'}, ADD, PROG], 1, 2),
    # content that looks like this package but cannot be read as a program
    "broken-draft": prior(EARLIER[:len(EARLIER) // 2]),
    "broken-escaped": prior(ESCAPED[:len(ESCAPED) // 2]),
    "utf-16-draft": prior(EARLIER.decode().encode("utf-16")),
    "bom-draft": prior(b"\xef\xbb\xbf" + EARLIER),
    "duplicate-id": prior(EARLIER.replace(b'"package": {', b'"package": {"id": "fictional.other-plan", ')),
    "no-header": prior(json.dumps({"package": PRIOR["package"]}).encode()),
    "in-markdown": prior(b"# Notes\n\n```json\n" + EARLIER + b"\n```\n", "notes.md"),
    "in-string": prior(json.dumps({"message": EARLIER.decode()}).encode(), "log.json"),
    "q0-with-bom": lambda: at([ADD, {"program.json": b"\xef\xbb\xbf" + PROGRAM_1}], 0, 1, fingerprint=bytes_fp(b"\xef\xbb\xbf" + PROGRAM_1)),
    # git evidence that is incomplete or altered
    "shallow": lambda: at([{"prior.txt": EARLIER}, {**ADD, "prior.txt": None}, PROG], 1, 2, after=shallow),
    "lost-object": lambda: at([{"prior.txt": EARLIER}, ADD, PROG], 1, 2, after=lose),
    "damaged-object": lambda: at([{"prior.txt": EARLIER}, ADD, PROG], 1, 2, after=damage),
    "replace-ref": lambda: at([("on", "a", ADD), ("on", "main", {"x": b"x"}), ("on", "b", PROG), ("merge", "a")], 0, 2, after=pretend("replace")),
    "graft-file": lambda: at([("on", "a", ADD), ("on", "main", {"x": b"x"}), ("on", "b", PROG), ("merge", "a")], 0, 2, after=pretend("graft")),
}

BUILT = {}


def built(name):
    if name not in BUILT:
        entries, folder = HISTORIES[name]()
        h = chain(entries)
        assert not cf.structural(cf.root(), cf.root()["$defs"]["history"], h), name
        cf.in_document(h)
        BUILT[name] = h, folder
    return BUILT[name]


def result(m, row):
    """(refusal or None, status or None, reasons)"""
    h, folder = built(row["history"])
    try:
        facts = m.check_history(h, R1["built"]("worked")[1], folder)
    except m.Refused as e:
        return e.finding[1], None, []
    except Exception as e:
        return None, f"crash ({type(e).__name__})", []
    return (None, *m.independence(facts, statement(row["author"], "author"), statement(row["facilitator"], "facilitator")))


def earlier_program(row):
    """Independent control: does any commit without the lock in its past hold a program with this ID? One commit, one file at
    a time with plain git commands and json.loads; shares no code with check-formats.py. None if the row has no complete repository."""
    h, folder = built(row["history"])
    if folder in (REPO, None) or row["group"] == "git":
        return None

    def g(*a, ok=(0,)):
        r = subprocess.run(["git", "-C", folder, *a], capture_output=True)
        assert r.returncode in ok, r.stderr
        return r
    lock = h["entries"][0]["evidence"]["commit"]
    for c in g("rev-list", "--all").stdout.decode().split():
        if c != lock and g("merge-base", "--is-ancestor", lock, c, ok=(0, 1)).returncode == 0:
            continue
        for p in g("ls-tree", "-r", "--name-only", c).stdout.decode().splitlines():
            try:
                d = json.loads(g("show", f"{c}:{p}").stdout.decode("utf-8"), parse_int=str)
            except (ValueError, RecursionError):
                continue
            d = d["backup"][0]["program"] if isinstance(d, dict) and "backup" in d else d
            if isinstance(d, dict) and isinstance(d.get("package"), dict) and d["package"].get("id") == ID and "ppl" in d:
                return True
    return False


def matrix(m, submitted=False, show=True):
    """The rows that differ from the prediction: {ID: observed}."""
    bad = {}
    for row in doc("repair-2", "matrix.json")["rows"]:
        refused, status, why = result(m, row)
        want, items = row["expect"], len(BASELINE["expectations"])
        credit = items if status == "verified" else 0
        # Exactly the predicted reasons: an extra or a missing one is a difference.
        ok = (refused or "valid", status, sorted(why)) == (want["history"], want["status"], sorted(want["reasons"])) \
            and (credit == items) == (want["originalCredit"] == "every baseline item")
        seen = f"{refused or status}{' ' + '+'.join(why) if why else ''}"
        if not submitted and (found := earlier_program(row)) is not None:
            ok = ok and found == row["earlierProgram"] and not (found and status == "verified")
            if row["group"] != "unreadable":
                ok = ok and found == any(x in why for x in ("PROGRAM-BEFORE-LOCK", "PROGRAM-NOT-AFTER-LOCK"))
            seen += f"; separate search: {'found' if found else 'none'}"
        if submitted:
            ok = seen == row["submitted"]
        elif not ok and DIFFERENT.get(row["id"], {}).get("observed") == seen and credit == 0 == (want["originalCredit"] != "none"):
            ok, seen = True, seen + " (differs from the prediction as recorded in discrepancies.json)"
        if not ok:
            bad[row["id"]] = seen
        if show:
            print(f"{'ok  ' if ok else 'FAIL'} {row['id']:4} {row['title']}: {seen}; original credit {credit}/{items}"
                  + ("" if ok else f"  (expected {row['submitted'] if submitted else want})"))
    return bad


def git_failures():
    """Make each git call of a verified check fail alone (exit 128, no output). No run may stay verified."""
    good, runs = True, []
    for name in ("worked", "clean"):
        h, folder = built(name) if name == "clean" else (chain(W), REPO)
        m = load(text("check-formats.py"))
        real, calls = m.git, []

        def counting(*a, **k):
            calls.append(a[1:3])
            return real(*a, **k)
        m.git = counting
        assert m.independence(m.check_history(h, R1["built"]("worked")[1], folder), R1["AUTHOR"], R1["FACILITATOR"]) == ("verified", [])
        for i in range(len(calls)):
            m = load(text("check-formats.py"))
            seen = [0]

            def failing(*a, **k):
                seen[0] += 1
                return subprocess.CompletedProcess(a, 128, b"", b"injected") if seen[0] == i + 1 else real(*a, **k)
            m.git = failing
            try:
                got = " ".join(m.independence(m.check_history(h, R1["built"]("worked")[1], folder), R1["AUTHOR"], R1["FACILITATOR"])[1]) or "verified"
            except m.Refused as e:
                got = "refused " + e.finding[1]
            good = good and got != "verified"
            print(f"{'ok  ' if got != 'verified' else 'FAIL'} {name} call {i + 1}/{len(calls)} git {' '.join(calls[i])}: {got}")
            runs.append(got != "verified")
    print(f"git-failures: {sum(runs)}/{len(runs)} runs with one failed git call are not verified")
    return good


def identity():
    """Package IDs from the helper against Node's JSON.parse of the UTF-8 text, for every program-like sample of the matrix."""
    samples = {"program-1": PROGRAM_1, "program-2": P2, "earlier": EARLIER, "escaped": ESCAPED}
    for name, make in HISTORIES.items():
        if make.__qualname__ == "prior.<locals>.<lambda>":
            samples[name] = make.__closure__[0].cell_contents  # prior(data, path): the earlier file's bytes
    folder = tempfile.mkdtemp()
    for k, v in samples.items():
        with open(os.path.join(folder, k), "wb") as f:
            f.write(v)
    js = ("const fs=require('fs');for(const f of fs.readdirSync(process.argv[1]).sort()){let id=null;try{const v=JSON.parse(fs.readFileSync(process.argv[1]+'/'+f,'utf8'));"
          "if(v&&typeof v.ppl==='object'&&v.ppl&&'languageVersion' in v.ppl&&v.package&&typeof v.package.id==='string'&&/\\P{White_Space}/u.test(v.package.id))id=v.package.id}catch(e){}console.log(JSON.stringify([f,id]))}")
    node = dict(json.loads(x) for x in subprocess.run(["node", "-e", js, folder], capture_output=True, text=True, check=True).stdout.splitlines())
    expected = {"duplicate-id": "JSON.parse keeps the last id member; the helper refuses duplicate names"}
    good = True
    for k in sorted(samples):
        mine = cf.package_id(samples[k])
        ok = (mine == node[k]) != (k in expected)
        good = good and ok
        print(f"{'ok  ' if ok else 'FAIL'} {k}: helper {mine!r}, JSON.parse {node[k]!r}" + (f" (differs by design: {expected[k]})" if k in expected else ""))
    print(f"identity: {len(samples)} samples, {sum(cf.package_id(v) == node[k] for k, v in samples.items())} agree with JSON.parse, {len(expected)} differ by design")
    return good


# (name, invariant weakened, rows that must fail and how each must then read, (repaired text, faulty text)...)
FAULTS = [
    ("fingerprint-only event selection", "program events are selected by event name, not only by a program fingerprint", {"E01": "verified", "E02": "verified", "E12": "verified"},
     ('programs = [e for e in es if e["event"] in PROGRAM_EVENTS or (e["subject"]["fingerprint"] or {}).get("scheme") == PROGRAM]',
      'programs = [e for e in es if (e["subject"]["fingerprint"] or {}).get("scheme") == PROGRAM]')),
    ("later revisions not checked", "every program event is checked, not only Q0", {"E01": "verified", "E06": "verified", "E16": "verified", "E17": "verified"},
     ('    for e in programs:\n        if (e["subject"]["fingerprint"] or {}).get("scheme") != PROGRAM:',
      '    programs = [q0]\n    for e in programs:\n        if (e["subject"]["fingerprint"] or {}).get("scheme") != PROGRAM:')),
    ("any -bytes scheme accepted", "a program event needs the program scheme", {"E04": "verified"},
     ('        if (e["subject"]["fingerprint"] or {}).get("scheme") != PROGRAM:',
      '        if not ((e["subject"]["fingerprint"] or {}).get("scheme") or "").endswith("-bytes/1"):')),
    ("missing ordering evidence read as verified", "a program event without git evidence leaves the order unshown", {"E07": "verified", "E19": "verified"},
     ('        out.add("NO-GIT")\n        if not git_root', '        pass\n        if not git_root')),
    ("*.json only", "earlier content is read whatever its file name", {"H03": "verified", "H04": "verified"},
     ("kinds = {**scan(git_root, everything, ids),", "kinds = {**scan(git_root, {o: x for o, x in everything.items() if x.endswith('.json')}, ids),")),
    ("literal package ID only", "a file is read if it could name the ID in any JSON spelling", {"H05": "verified", "H06": "verified", "L03": "verified"},
     ('needles = [i.encode() for i in ids] + [b"\\\\", b"\\0", b"\\xff\\xfe", b"\\xfe\\xff"]', "needles = [i.encode() for i in ids]")),
    ("decoded identity not compared", "only a program with the same decoded package ID counts", {"N03": "unverified PROGRAM-BEFORE-LOCK+Q0-NOT-FIRST"},
     ('if isinstance(p, dict) and isinstance(p.get("id"), str) and p["id"] in ids:', 'if isinstance(p, dict) and isinstance(p.get("id"), str):')),
    ("deleted content ignored", "every blob of every earlier commit is read, not only the trees at the lock and before Q0",
     {"H11": "verified", "H14": "verified"},
     ('"rev-list", "--objects", "--stdin"', '"rev-list", "--objects", "--no-walk", "--stdin"'),
     ('sets = {"lock": objects(git_root, past_lock), "not-after-lock": objects(git_root, not_after_lock), "q0": objects(git_root, not_from_q0)}',
      'sets = {"lock": objects(git_root, {lc}), "not-after-lock": objects(git_root, {lc}), "q0": objects(git_root, set(graph[qc]))}')),
    ("failed git inspection ignored", "a git failure or incomplete history is never read as nothing found", {"G01": "verified", "G02": "verified", "G03": "verified"},
     ('        out.add("GIT-INCOMPLETE")', '        pass')),
    ("package text read as authorship", "naming the ID is not a package; only package and id members are", {"N04": "unverified UNRESOLVED-CONTENT", "N05": "unverified UNRESOLVED-CONTENT"},
     ('    return bool(re.search(r"\\bpackage\\b', '    return any(i in t for i in ids) or bool(re.search(r"\\bpackage\\b')),
    ("replace refs and grafts honoured", "git ancestry is read as committed", {"G05": "verified"},
     ('"GIT_NO_REPLACE_OBJECTS": "1", "GIT_GRAFT_FILE": os.devnull, ', "")),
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
        hit = all(bad.get(r, "").split(";")[0] == want for r, want in rows.items())
        good = good and hit
        print(f"{'ok  ' if hit else 'FAIL'} {name} ({invariant})\n       intended: {'; '.join(f'{r} {w}' for r, w in rows.items())}"
              f"\n       rows that fail ({len(bad)}): {'; '.join(f'{k} {v}' for k, v in bad.items()) or 'none'}")
    ok = not matrix(load(clean, text("schemas.json")), show=False)
    print(f"{'ok  ' if ok else 'FAIL'} without a fault every row passes again")
    return good and ok


if __name__ == "__main__":
    args = sys.argv[1:]
    with tempfile.TemporaryDirectory(prefix="av-a3-r2-") as tempfile.tempdir:
        modes = {"git-failures": git_failures, "identity": identity, "faults": faults}
        if args and args[0] in modes:
            sys.exit(0 if modes[args[0]]() else 1)
        if args[:1] != ["matrix"]:
            sys.exit(__doc__)
        module, old = cf, "--submitted" in args
        if old:
            module = load(*(subprocess.run(["git", "-C", REPO, "show", f"{SUBMITTED}:{os.path.relpath(AV3, REPO)}/{f}"], capture_output=True,
                                           text=True, check=True).stdout for f in ("check-formats.py", "schemas.json")))
        failed, total = matrix(module, old), len(doc("repair-2", "matrix.json")["rows"])
        print(f"matrix: {total - len(failed)}/{total} as {'recorded for the Repair 1 submission' if old else 'predicted or recorded'}")
        sys.exit(1 if failed else 0)
