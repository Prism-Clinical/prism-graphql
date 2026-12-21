#!/usr/bin/env python3
"""AV-A3 Repair 1 evidence: the independence matrix, and fault checks. Evidence helper only, like check-formats.py.

  python3 check-repair.py matrix            every row of matrix.json through check-formats.py (exit 1 on any difference)
  python3 check-repair.py matrix --submitted the same rows through the checker of the original submission (needs git history)
  python3 check-repair.py faults            put each original defect back, alone, in memory; the matching checks must fail

Histories are built in memory from the unchanged worked example. Rows named git-* use a throwaway git repository in a
temporary folder; no tracked file is written.
"""
import copy, contextlib, io, json, os, subprocess, sys, tempfile, types

HERE = os.path.dirname(os.path.abspath(__file__))
AV3 = os.path.dirname(HERE)
SUBMITTED = "b03f4cb49b8050b6ad27b323d593b357724f4138"
REPO = subprocess.run(["git", "-C", HERE, "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
WORKED = os.path.relpath(os.path.join(AV3, "worked"), REPO)


def load(source, schemas=None):
    m = types.ModuleType("check_formats")
    m.__file__ = os.path.join(AV3, "check-formats.py")
    exec(compile(source, m.__file__, "exec"), m.__dict__)
    if schemas:
        m.ROOT = json.loads(schemas)
    return m


def text(*p):
    with open(os.path.join(AV3, *p), encoding="utf-8") as f:
        return f.read()


def doc(*p):
    return json.loads(text(*p))


cf = load(text("check-formats.py"))
FP = cf.fingerprint
BASELINE = doc("worked", "predictions.baseline.json")
OTHER = doc("invalid", "context", "predictions.baseline.json")
AUTHOR = doc("worked", "author-disclosure.json")
FACILITATOR = doc("worked", "facilitator-record.json")
PROGRAM_1 = text("worked", "program-1.json").encode()


# ---------- histories

def chain(entries):
    """Renumber and rechain copies of the entries."""
    out, prev = [], None
    for i, e in enumerate(entries):
        e = {**copy.deepcopy(e), "seq": i + 1, "previousEntry": prev}
        out.append(e)
        prev = cf.entry_fp(e)
    return {"formatVersion": "ppl-av-history/1", "entries": out}


W = doc("worked", "history.json")["entries"]
LOCK, Q0, REV_B, BIND_1, RUN_1, SEEN_1, REV_C1, REV_C2, PROG_2, BIND_2 = W[2:12]


def edit(e, **kw):
    e = copy.deepcopy(e)
    for k, v in kw.items():
        (e["evidence"] if k in ("commit", "path") else e["subject"] if k == "fingerprint" else e)[k] = v
    return e


def ledger(e):
    return {**copy.deepcopy(e), "evidence": {"type": "ledger-only"}}


def changed(name, change):
    d = doc("worked", name)
    change(d)
    return d


def repo(steps):
    """A throwaway repository. Each step is (branch or None, {path: bytes or None}); returns its folder and the commits."""
    folder = tempfile.mkdtemp(prefix="av-a3-r1-")
    env = {**os.environ, "GIT_CONFIG_GLOBAL": os.devnull, "GIT_CONFIG_SYSTEM": os.devnull}
    for r in ("AUTHOR", "COMMITTER"):
        env.update({f"GIT_{r}_NAME": "fictional", f"GIT_{r}_EMAIL": "fictional@example.invalid"})

    def g(*a):
        return subprocess.run(["git", "-C", folder, *a], env=env, check=True, capture_output=True, text=True).stdout.strip()
    g("init", "-q", "-b", "main")
    g("commit", "-q", "--allow-empty", "-m", "start")
    commits = []
    for branch, files in steps:
        if branch:
            g("checkout", "-q", *(["-b"] if not g("branch", "--list", branch) else []), branch)
        for p, data in files.items():
            if data is None:
                os.remove(os.path.join(folder, p))
            else:
                with open(os.path.join(folder, p), "wb") as f:
                    f.write(data)
        g("add", "-A")
        g("commit", "-q", "-m", "step")
        commits.append(g("rev-parse", "HEAD"))
    return folder, commits, g


P1 = text("worked", "predictions.baseline.json").encode()
P2 = text("worked", "program-2.json").encode()


def in_repo(steps, lock_at, q0_at, q0_path="program.json", extra=(), after=None, **q):
    folder, c, g = repo(steps)
    if after:
        after(g, c)
    entries = [edit(LOCK, commit=c[lock_at], path="p.json"), edit(Q0, commit=c[q0_at] if isinstance(q0_at, int) else q0_at, path=q0_path, **q)]
    entries += [edit(PROG_2, commit=c[i], path=p) for i, p in extra]
    return chain(entries), {}, folder


def pre_q0(names_program=False):
    es = doc("repair-1", "pre-q0", "history.json")["entries"]
    base, rev, binding = (doc("repair-1", "pre-q0", f + ".json") for f in ("predictions.baseline", "revision-p2", "binding"))
    if names_program:
        rev["appliesTo"]["program"] = {"revision": 1, "fingerprint": binding["program"]["fingerprint"]}
        es = [ledger(edit(e, fingerprint=FP(rev))) if e["event"] == "prediction-revised" else e for e in es]
        return chain(es[:3]), [base, rev], REPO
    return chain(es), [base, rev, binding], REPO


def other_binding():
    b = changed("binding-1.json", lambda d: d["tracks"]["original"].update(baseline=FP(OTHER)))
    return chain([LOCK, Q0, REV_B, ledger(edit(BIND_1, fingerprint=FP(b)))]), [b], REPO


ADD = {"p.json": P1}
EARLIER = PROGRAM_1.replace(b"revision 1.", b"revision 0.")
HIDDEN = PROGRAM_1.replace(b"fictional.veltry-step-education", b"fictional.another-name").replace(b"revision 1.", b"revision 0.")
# name: () -> (history, extra documents, git folder)
HISTORIES = {
    "worked": lambda: (chain(W), {}, REPO),
    "worked-recorded-by-author": lambda: (chain([{**e, "recordedBy": BASELINE["author"]} for e in W]), {}, REPO),
    "lock-only": lambda: (chain([LOCK]), {}, REPO),
    "first-3": lambda: (chain(W[:3]), {}, REPO),
    "first-5": lambda: (chain(W[:5]), {}, REPO),
    "first-10": lambda: (chain(W[:10]), {}, REPO),
    "q0-null": lambda: (chain([LOCK, edit(Q0, fingerprint=None)]), {}, REPO),
    "q0-predictions": lambda: (chain([LOCK, edit(Q0, fingerprint=LOCK["subject"]["fingerprint"], path=LOCK["evidence"]["path"])]), {}, REPO),
    "q0-plan-text": lambda: (chain([LOCK, edit(Q0, path=f"{WORKED}/veltry-plan.txt",
                                               fingerprint=cf.digest_bytes("ppl-av-program-bytes/1", text("worked", "veltry-plan.txt").encode()))]), {}, REPO),
    "q0-omitted": lambda: (chain([LOCK, REV_B]), {}, REPO),
    "q0-omitted-binding": lambda: (chain([LOCK, BIND_1, RUN_1, SEEN_1]), {}, REPO),
    "q0-program-2": lambda: (chain([LOCK, {**PROG_2, "event": "authorship-started"}]), {}, REPO),
    "lock-wrong-fingerprint": lambda: (chain([edit(LOCK, fingerprint={**LOCK["subject"]["fingerprint"], "sha256": "0" * 64}), Q0]), {}, REPO),
    "ledger-only": lambda: (chain([ledger(e) for e in W]), {}, REPO),
    "b-after-executed": lambda: (chain([LOCK, Q0, BIND_1, RUN_1, REV_B, SEEN_1]), {}, REPO),
    "pre-q0": pre_q0,
    "pre-q0-names-program": lambda: pre_q0(True),
    "second-lock": lambda: (chain([LOCK, edit(LOCK, fingerprint=FP(OTHER))]), [OTHER], REPO),
    "lock-after-q0": lambda: (chain([Q0, LOCK]), {}, REPO),
    "lock-after-run": lambda: (chain([RUN_1, LOCK]), {}, REPO),
    "draft-after-lock": lambda: (chain([LOCK, W[1], Q0]), {}, REPO),
    "binding-other-baseline": other_binding,
    "no-lock": lambda: (chain([W[0], Q0]), {}, REPO),
    "git-program-first": lambda: in_repo([(None, {"program.json": PROGRAM_1}), (None, ADD)], 1, 0),
    "git-same-commit": lambda: in_repo([(None, {**ADD, "program.json": PROGRAM_1})], 0, 0),
    "git-same-commit-then-program-2": lambda: in_repo([(None, {**ADD, "program.json": PROGRAM_1}), (None, {"program-2.json": P2})], 0, 0, extra=[(1, "program-2.json")]),
    "git-diverged": lambda: in_repo([("a", ADD), ("main", {"x": b"x"}), ("b", {"program.json": PROGRAM_1})], 0, 2,
                                    after=lambda g, c: g("merge", "-q", "--no-edit", "a")),
    "git-no-commit": lambda: in_repo([(None, ADD), (None, {"program.json": PROGRAM_1})], 0, "f" * 40),
    "git-unreachable": lambda: in_repo([(None, ADD), ("side", {"program.json": PROGRAM_1})], 0, 1, after=lambda g, c: g("checkout", "-q", "main")),
    "git-wrong-path": lambda: in_repo([(None, ADD), (None, {"program.json": PROGRAM_1, "notes.txt": b"notes"})], 0, 1, q0_path="notes.txt"),
    "git-program-bytes": lambda: in_repo([(None, ADD), (None, {"program.json": P2})], 0, 1),
    "git-copy-before-lock": lambda: in_repo([(None, {"old.txt": PROGRAM_1}), (None, ADD), (None, {"program.json": PROGRAM_1})], 1, 2),
    "git-deleted-before-lock": lambda: in_repo([(None, {"program.json": PROGRAM_1}), (None, {"program.json": None}), (None, ADD), (None, {"program.json": PROGRAM_1})], 2, 3),
    "git-package-before-lock": lambda: in_repo([(None, {"old.json": EARLIER}), (None, ADD), (None, {"program.json": PROGRAM_1})], 1, 2),
    "git-hidden-program": lambda: in_repo([(None, {"old.json": HIDDEN}), (None, ADD), (None, {"program.json": PROGRAM_1})], 1, 2),
}

# ---------- disclosures

V2 = {**AUTHOR, "formatVersion": "ppl-av-independence/2"}
AUTHORS = {
    "clean": AUTHOR, "other-baseline": {**AUTHOR, "baseline": FP(OTHER)}, "other-signer": {**AUTHOR, "signedBy": "fictional-colleague-1"},
    "resultsSeen": {**AUTHOR, "resultsSeenBeforeLock": True}, "pre-q0": doc("repair-1", "pre-q0", "author-disclosure.json"),
    **{f"v2-{x}": {**V2, "facilitatorPresent": x} for x in ("yes", "no", "unknown")},
    **{k: {**AUTHOR, "beforeLock": {**AUTHOR["beforeLock"], k: True}} for k in AUTHOR["beforeLock"]},
}
FACILITATORS = {
    "clean": FACILITATOR, "other-baseline": {**FACILITATOR, "baseline": FP(OTHER)}, "signed-by-author": {**FACILITATOR, "signedBy": AUTHOR["signedBy"]},
    "no": {**FACILITATOR, "lockBeforeProgramWork": "no"}, "not-observed": {**FACILITATOR, "lockBeforeProgramWork": "not-observed"},
}


def statement(name, position):
    if name is None:
        return None
    kind, _, variant = name.rpartition(":")
    return ({"author": AUTHORS, "facilitator": FACILITATORS}[kind or position])[variant]


# ---------- runs

BUILT = {}


def built(name):
    if name not in BUILT:
        h, extra, folder = HISTORIES[name]()
        assert not cf.structural(cf.root(), cf.root()["$defs"]["history"], h), name
        cf.in_document(h)
        files = ["predictions.draft-1", "predictions.draft-2", "predictions.baseline", "revision-b1", "revision-c1", "revision-c2", "binding-1", "binding-2"]
        BUILT[name] = h, {FP(d)["sha256"]: d for d in [*(doc("worked", f + ".json") for f in files), *extra]}, folder
    return BUILT[name]


def result(m, row, submitted=False):
    """(refusal or None, status or None, reasons)"""
    h, docs, folder = built(row["history"])
    a, f = statement(row["author"], "author"), statement(row["facilitator"], "facilitator")
    for x in (a, f):
        assert x is None or not cf.structural(cf.root(), cf.root()["$defs"][cf.def_name(x["formatVersion"])], x)
    try:
        facts = m.check_history(h, docs, folder)
    except m.Refused as e:
        return e.finding[1], None, []
    try:
        if submitted:
            return None, m.independence(facts, facts["lock"] and facts["lock"]["subject"]["fingerprint"], a, f), []
        return (None, *m.independence(facts, a, f))
    except KeyError as e:
        return None, f"crash (KeyError {e})", []


def matrix(m, submitted=False, show=True):
    """The rows that differ from the prediction: {ID: observed}."""
    bad = {}
    for row in doc("repair-1", "matrix.json")["rows"]:
        refused, status, why = result(m, row, submitted)
        want = row["expect"]
        ok = (refused or "valid", status) == (want["history"], want["status"]) and (submitted or want["reason"] in (why or [None]))
        items = len(facts_baseline(row)["expectations"])
        credit = items if status == "verified" else 0
        ok = ok and (credit == items) == (want["originalCredit"] == "every baseline item")
        if not ok:
            bad[row["id"]] = refused or " ".join([status, "+".join(why)]).strip()
        if show:
            print(f"{'ok  ' if ok else 'FAIL'} {row['id']:5} {row['title']}: {refused or status}{' ' + '+'.join(why) if why else ''}; original credit {credit}/{items}"
                  + ("" if ok else f"  (predicted {want['status'] or want['history']} {want['reason'] or ''})".rstrip()))
    return bad


def facts_baseline(row):
    return doc("repair-1", "pre-q0", "predictions.baseline.json") if row["history"].startswith("pre-q0") else BASELINE


def commitment_without_program(m):
    """The stage-1 commitment is valid with no program, history, binding or git."""
    m.in_document(BASELINE)
    m.check_commitment(BASELINE, doc("worked", "source-manifest.json"), doc("worked", "cases.json"))


def examples(m):
    """Failing lines of `check` run by module m."""
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        m.main(["check"])
    return [x[5:].split(": ")[0 if not x.startswith("FAIL property") else 1].split(" (")[0] for x in out.getvalue().splitlines() if x.startswith("FAIL")]


# Each fault puts one submitted behaviour back, alone: (name, file, (repaired text, submitted behaviour)...)
FAULTS = [
    ("F1 values open again", "schemas.json", ('"then": {"enum": [{}, []]}', '"then": {}')),
    ("F1 only the member name expected refused", "schemas.json", ('"then": {"enum": [{}, []]}', '"then": {"if": {"type": "object"}, "then": {"not": {"required": ["expected"]}}}')),
    ("F2 missing Q0 accepted", "check-formats.py", ('return ["NO-Q0"]', "return []")),
    ("F2 author record: role and signers not checked", "check-formats.py", ('        out.append("AUTHOR-ROLE")', "        pass"), ('        if author and facilitator["signedBy"] == author["signedBy"]:', "        if False:")),
    ("F2 facilitator record: role not checked", "check-formats.py", ('        out.append("FACILITATOR-ROLE")', "        pass")),
    ("F2 absent facilitator document read as none took part", "check-formats.py", ('            out.append("FACILITATOR-RECORD-MISSING" if said == "yes" else "PARTICIPATION-UNKNOWN")', "            pass")),
    ("F2 author baseline not checked", "check-formats.py", ('if author["baseline"] != lock:', "if False:")),
    ("F2 commit order not checked", "check-formats.py", ("if lc == qc or not ancestor(lc, qc):", "if False:")),
    ("F2 results counted only from the results entry", "check-formats.py", ('if ev in ("executed", "results-observed"):', 'if ev == "results-observed":')),
    ("F2 unrecorded program accepted", "check-formats.py", ('d["appliesTo"]["program"]["fingerprint"]["sha256"] not in programs', "False"), ('d["program"]["fingerprint"]["sha256"] not in programs', "False")),
]


def faults():
    good = True
    for name, file, *changes in FAULTS:
        source = {f: text(f) for f in ("check-formats.py", "schemas.json")}
        for new, old in changes:
            assert source[file].count(new) == 1, name
            source[file] = source[file].replace(new, old)
        m = load(source["check-formats.py"], source["schemas.json"])
        rows, lines = matrix(m, show=False), examples(m)
        good = good and bool(rows or lines)
        print(f"{'ok  ' if rows or lines else 'FAIL'} {name}\n       matrix rows that fail: {'; '.join(f'{k} {v}' for k, v in rows.items()) or 'none'}\n       example checks that fail ({len(lines)}): {', '.join(lines) or 'none'}")
    m = load(text("check-formats.py"), text("schemas.json"))
    clean = not matrix(m, show=False) and not examples(m)
    print(f"{'ok  ' if clean else 'FAIL'} without a fault every check passes again")
    return good and clean


if __name__ == "__main__":
    args = sys.argv[1:]
    if args == ["faults"]:
        sys.exit(0 if faults() else 1)
    if args[:1] != ["matrix"]:
        sys.exit(__doc__)
    old = "--submitted" in args
    module = cf
    if old:
        show = [subprocess.run(["git", "-C", REPO, "show", f"{SUBMITTED}:{os.path.relpath(AV3, REPO)}/{f}"], capture_output=True, text=True, check=True).stdout
                for f in ("check-formats.py", "schemas.json")]
        module = load(*show)
    commitment_without_program(module)
    print("ok   the baseline commitment is valid with no program, history or binding read")
    failed = matrix(module, old)
    total = len(doc("repair-1", "matrix.json")["rows"])
    print(f"matrix: {total - len(failed)}/{total} as predicted{' by the submitted checker; differs in ' + ', '.join(failed) if old else ''}")
    print("verified = on the recorded evidence; a person must still examine the repository and the free text (row M25)")
    sys.exit(1 if failed and not old else 0)
