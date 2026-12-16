#!/usr/bin/env python3
"""K1 structural-record checker (Python standard library only).

Usage:
  check-records.py [--corpus DIR] [--classification FILE] RECORDS.json...
  check-records.py --corpus-hashes [--corpus DIR] [--classification FILE]
  check-records.py --self-test

Exit 0: valid. Exit 1: invalid input (every problem is printed as
"<CODE> <path>: <message>"). Exit 2: usage or I/O error.

This checker verifies MECHANICAL invariants only (records.schema.md §6):
shape, enums, citations (hash, line range, excerpt), coverage, references
and the structural pattern derivations. It cannot verify that a reading,
pattern choice or omission is semantically right; that is review work.
"""
import hashlib
import json
import os
import re
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEFAULT_CORPUS = HERE.parents[2] / "corpus"
DEFAULT_CLASSIFICATION = HERE / "corpus-classification.json"

SCHEMA = "k1-records/1"
CLASS_SCHEMA = "k1-classification/1"
CLASSES = {"care-plan source", "design discussion"}
PROVENANCE = {"explicit", "interpretation", "unstated-clinical",
              "authoring-assumption", "implementation-limitation"}
K1_PROVENANCE = {"explicit", "interpretation", "unstated-clinical"}
PATTERNS = {
    "multiple-indications", "conjunctions-alternatives", "required-prerequisites",
    "exclusions-contraindications", "mixed-evidence-scope", "shared-evidence",
    "dependent-decisions", "temporal-conditions", "provider-judgment",
    "conditional-follow-up", "repeated-assessment", "completion-of-earlier-actions",
    "alternative-recommendations", "conflicting-recommendations",
    "missing-source-information", "other"}
MODALITY = {"required", "recommended", "permitted", "discouraged", "prohibited",
            "not-required", "definitional", "instructed", "descriptive", "unspecified"}
NO_CUE_MODALITY = {"instructed", "descriptive", "unspecified"}
ROLES = {"indication", "prerequisite", "exclusion", "earlier-action", "judgment"}
SCOPES = {"point-of-care", "current-episode", "before-current-episode", "unspecified"}
RELATIONS = {"restates", "refines", "exception-to", "alternative-to", "depends-on",
             "follows", "shares-evidence-with", "conflicts-with", "about"}
DISPOSITIONS = {"analyzed", "excluded"}
EXCLUSION_REASONS = {"title-metadata", "background", "rationale-evidence",
                     "evidence-grading", "terminology-reference", "reference-list",
                     "comparative-context"}
KEBAB = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
SHA = re.compile(r"^[0-9a-f]{64}$")

DOC_REQ = {"schema", "protocol", "source", "idPrefix", "coverage", "requirements"}
REC_REQ = {"id", "section", "source", "statement", "modality", "modalityCue",
           "provenance", "conditions", "patterns", "relations"}
REC_OPT = {"logic", "actionTiming", "other", "group", "ambiguity", "notes"}
COND_REQ = {"id", "text", "role", "scope", "temporal", "provenance", "source"}


def norm(s):
    return " ".join(s.split())


class Source:
    """A corpus file: bytes, hash and 1-based lines (LF split, CR and BOM removed)."""

    def __init__(self, path):
        self.raw = path.read_bytes()
        self.sha256 = hashlib.sha256(self.raw).hexdigest()
        text = self.raw.decode("utf-8")
        if text.startswith("﻿"):
            text = text[1:]
        lines = text.split("\n")
        if lines and lines[-1] == "" and text.endswith("\n"):
            lines.pop()
        self.lines = [l[:-1] if l.endswith("\r") else l for l in lines]


class Checker:
    def __init__(self, corpus, classification):
        self.corpus = Path(corpus)
        self.classification_path = Path(classification)
        self.errors = []
        self._sources = {}

    def err(self, code, path, msg):
        self.errors.append((code, path, msg))

    # -- shared loaders ----------------------------------------------------
    def manifest(self):
        m = json.loads((self.corpus / "manifest.json").read_text("utf-8"))
        return {f["file"]: f["sha256"] for f in m["files"]}

    def classification(self):
        return json.loads(self.classification_path.read_text("utf-8"))

    def source(self, name):
        if name not in self._sources:
            self._sources[name] = Source(self.corpus / name)
        return self._sources[name]

    # -- primitive checks --------------------------------------------------
    def fields(self, obj, path, req, opt=frozenset()):
        if not isinstance(obj, dict):
            self.err("E-TYPE", path, "expected an object")
            return False
        for k in sorted(req - obj.keys()):
            self.err("E-FIELD", f"{path}.{k}", "missing required field")
        for k in sorted(obj.keys() - req - opt):
            self.err("E-FIELD", f"{path}.{k}", "unknown field")
        return True

    def text(self, v, path, code="E-EMPTY"):
        if not isinstance(v, str):
            self.err("E-TYPE", path, "expected a string")
            return False
        if not norm(v):
            self.err(code, path, "must not be blank")
            return False
        return True

    def enum(self, v, allowed, path, code="E-ENUM"):
        if not isinstance(v, str) or v not in allowed:
            self.err(code, path, f"unknown value {v!r}")
            return False
        return True

    def lines(self, v, path, n):
        if not (isinstance(v, list) and len(v) == 2
                and all(isinstance(x, int) and not isinstance(x, bool) for x in v)):
            self.err("E-TYPE", path, "expected [first, last] integers")
            return None
        a, b = v
        if not 1 <= a <= b <= n:
            self.err("E-RANGE", path, f"[{a}, {b}] is not within 1..{n} with first <= last")
            return None
        return a, b

    def citation(self, cit, path, src, allowed_lines=None):
        """{lines, excerpt}: excerpt (whitespace-normalized) occurs in the cited
        lines and touches both the first and the last cited line."""
        if not self.fields(cit, path, {"lines", "excerpt"}, {"file", "sha256"}):
            return None
        rng = self.lines(cit.get("lines"), f"{path}.lines", len(src.lines))
        ok_ex = self.text(cit.get("excerpt"), f"{path}.excerpt")
        if rng is None:
            return None
        a, b = rng
        pieces = [norm(l) for l in src.lines[a - 1:b]]
        if not pieces[0] or not pieces[-1]:
            self.err("E-RANGE", f"{path}.lines", f"[{a}, {b}] must start and end on a non-blank line")
            return None
        if allowed_lines is not None and not all(i in allowed_lines for i in range(a, b + 1)):
            self.err("E-EXCLUDED", f"{path}.lines", f"[{a}, {b}] includes a line outside analyzed coverage")
        if not ok_ex:
            return rng
        joined = " ".join(p for p in pieces if p)
        first_end = len(pieces[0])
        last_start = len(joined) - len(pieces[-1])
        ex = norm(cit["excerpt"])
        i = joined.find(ex)
        while i != -1:
            if i < first_end and i + len(ex) > last_start:
                return rng
            i = joined.find(ex, i + 1)
        self.err("E-EXCERPT", f"{path}.excerpt",
                 f"not found within lines [{a}, {b}] spanning the first and last cited line")
        return rng

    # -- corpus classification (K-010) ----------------------------------------
    def check_classification(self):
        man = self.manifest()
        cl = self.classification()
        p = "classification"
        if not self.fields(cl, p, {"schema", "files"}):
            return {}
        if cl.get("schema") != CLASS_SCHEMA:
            self.err("E-SCHEMA", f"{p}.schema", f"expected {CLASS_SCHEMA!r}")
        out = {}
        for i, e in enumerate(cl.get("files") or []):
            ep = f"{p}.files[{i}]"
            if not self.fields(e, ep, {"file", "sha256", "class", "reason", "evidence"}):
                continue
            name = e.get("file")
            if name in out:
                self.err("E-ID", f"{ep}.file", f"duplicate entry {name!r}")
            if name not in man:
                self.err("E-SOURCE", f"{ep}.file", f"{name!r} is not in the manifest")
                continue
            src = self.source(name)
            if not (e.get("sha256") == man[name] == src.sha256):
                self.err("E-HASH", f"{ep}.sha256",
                         f"entry {e.get('sha256')} / manifest {man[name]} / actual {src.sha256} differ")
            self.enum(e.get("class"), CLASSES, f"{ep}.class")
            self.text(e.get("reason"), f"{ep}.reason")
            ev = e.get("evidence")
            if not isinstance(ev, list) or not ev:
                self.err("E-TYPE", f"{ep}.evidence", "expected a non-empty list of citations")
            else:
                for k, c in enumerate(ev):
                    self.citation(c, f"{ep}.evidence[{k}]", src)
            out[name] = e.get("class")
        for name in sorted(set(man) - set(out)):
            self.err("E-SOURCE", p, f"manifest file {name!r} is not classified")
        return out

    def corpus_hashes(self):
        man = self.manifest()
        for name, sha in man.items():
            actual = self.source(name).sha256
            print(("OK " if actual == sha else "BAD"), sha, name)
            if actual != sha:
                self.err("E-HASH", name, f"manifest {sha} != actual {actual}")
        self.check_classification()

    # -- record documents -----------------------------------------------------
    def check_doc(self, doc, p="doc"):
        if not self.fields(doc, p, DOC_REQ):
            return
        if doc.get("schema") != SCHEMA:
            self.err("E-SCHEMA", f"{p}.schema", f"expected {SCHEMA!r}")
        self.text(doc.get("protocol"), f"{p}.protocol")
        prefix = doc.get("idPrefix")
        if not (isinstance(prefix, str) and re.fullmatch(r"[A-Z][A-Z0-9]*", prefix)):
            self.err("E-ID", f"{p}.idPrefix", "expected an upper-case identifier")
            prefix = None
        src = self.check_doc_source(doc.get("source"), f"{p}.source")
        if src is None:
            return
        analyzed = self.check_coverage(doc.get("coverage"), f"{p}.coverage", src)
        recs = doc.get("requirements")
        if not isinstance(recs, list) or not recs:
            self.err("E-TYPE", f"{p}.requirements", "expected a non-empty list")
            return
        ids = {}
        for i, r in enumerate(recs):
            rid = r.get("id") if isinstance(r, dict) else None
            if isinstance(rid, str):
                if rid in ids:
                    self.err("E-ID", f"{p}.requirements[{i}].id", f"duplicate id {rid!r}")
                ids.setdefault(rid, r)
        starts = []
        for i, r in enumerate(recs):
            starts.append(self.check_record(r, f"{p}.requirements[{i}]", src, doc["source"],
                                            prefix, analyzed, ids, i, recs))
        self.check_cross(recs, ids, starts, p, analyzed, doc.get("coverage"))

    def check_doc_source(self, s, p):
        if not self.fields(s, p, {"file", "sha256"}):
            return None
        name = s.get("file")
        man = self.manifest()
        if name not in man:
            self.err("E-SOURCE", f"{p}.file", f"{name!r} is not in the pinned manifest")
            return None
        cls = self.check_classification().get(name)
        if cls != "care-plan source":
            self.err("E-SOURCE", f"{p}.file",
                     f"{name!r} is classified {cls!r}; only care-plan sources can ground requirements")
            return None
        src = self.source(name)
        if not (s.get("sha256") == man[name] == src.sha256):
            self.err("E-HASH", f"{p}.sha256",
                     f"record {s.get('sha256')} / manifest {man[name]} / actual {src.sha256} differ")
        return src

    def check_coverage(self, cov, p, src):
        analyzed = set()
        if not isinstance(cov, list) or not cov:
            self.err("E-TYPE", p, "expected a non-empty list")
            return analyzed
        expect = 1
        for i, seg in enumerate(cov):
            sp = f"{p}[{i}]"
            if not self.fields(seg, sp, {"lines", "disposition"}, {"reason", "note"}):
                continue
            rng = self.lines(seg.get("lines"), f"{sp}.lines", len(src.lines))
            disp = seg.get("disposition")
            self.enum(disp, DISPOSITIONS, f"{sp}.disposition")
            if disp == "excluded":
                self.enum(seg.get("reason"), EXCLUSION_REASONS, f"{sp}.reason")
                self.text(seg.get("note"), f"{sp}.note")
            elif "reason" in seg:
                self.err("E-FIELD", f"{sp}.reason", "only excluded segments carry a reason")
            if rng is None:
                continue
            if rng[0] != expect:
                self.err("E-COVER", f"{sp}.lines", f"segment starts at {rng[0]}, expected {expect} (gap or overlap)")
            expect = rng[1] + 1
            if disp == "analyzed":
                analyzed.update(range(rng[0], rng[1] + 1))
        if expect != len(src.lines) + 1:
            self.err("E-COVER", p, f"coverage ends at {expect - 1}, file has {len(src.lines)} lines")
        return analyzed

    def check_record(self, r, p, src, docsrc, prefix, analyzed, ids, idx, recs):
        if not self.fields(r, p, REC_REQ, REC_OPT):
            return None
        rid = r.get("id")
        if not (isinstance(rid, str) and prefix and re.fullmatch(rf"{prefix}-R\d{{3}}", rid)):
            self.err("E-ID", f"{p}.id", f"expected {prefix}-Rnnn")
        sec = r.get("section")
        start = None
        s = r.get("source")
        if self.fields(s, f"{p}.source", {"file", "sha256", "lines", "excerpt"}):
            if s.get("file") != docsrc.get("file") or s.get("sha256") != docsrc.get("sha256"):
                self.err("E-SOURCE" if s.get("file") != docsrc.get("file") else "E-HASH",
                         f"{p}.source", "file/sha256 differ from the document source")
            rng = self.citation({k: s[k] for k in ("lines", "excerpt") if k in s},
                                f"{p}.source", src, analyzed)
            start = rng[0] if rng else None
        if self.fields(sec, f"{p}.section", {"line", "heading"}):
            ln = sec.get("line")
            if not (isinstance(ln, int) and 1 <= ln <= len(src.lines)):
                self.err("E-SECTION", f"{p}.section.line", "not a line of the source")
            elif norm(src.lines[ln - 1]) != norm(str(sec.get("heading"))):
                self.err("E-SECTION", f"{p}.section.heading", f"does not equal line {ln}")
            elif start is not None and ln > start:
                self.err("E-SECTION", f"{p}.section.line", "heading follows the cited text")
        self.text(r.get("statement"), f"{p}.statement")
        mod = r.get("modality")
        self.enum(mod, MODALITY, f"{p}.modality")
        prov = r.get("provenance")
        if "provenance" in r and self.enum(prov, PROVENANCE, f"{p}.provenance", "E-ENUM-PROV") and prov not in K1_PROVENANCE:
            self.err("E-PROFILE", f"{p}.provenance", f"{prov!r} is not assigned during K1 extraction")
        # conditions
        conds = r.get("conditions")
        cmap = {}
        if not isinstance(conds, list):
            self.err("E-TYPE", f"{p}.conditions", "expected a list")
            conds = []
        for j, c in enumerate(conds):
            cp = f"{p}.conditions[{j}]"
            if not self.fields(c, cp, COND_REQ):
                continue
            cid = c.get("id")
            if not (isinstance(cid, str) and re.fullmatch(r"c\d+", cid)) or cid in cmap:
                self.err("E-ID", f"{cp}.id", f"invalid or duplicate condition id {cid!r}")
            else:
                cmap[cid] = c
            self.text(c.get("text"), f"{cp}.text")
            self.enum(c.get("role"), ROLES, f"{cp}.role")
            self.enum(c.get("scope"), SCOPES, f"{cp}.scope")
            if not isinstance(c.get("temporal"), bool):
                self.err("E-TYPE", f"{cp}.temporal", "expected true or false")
            cprov = c.get("provenance")
            if "provenance" in c and self.enum(cprov, PROVENANCE, f"{cp}.provenance", "E-ENUM-PROV") and cprov not in K1_PROVENANCE:
                self.err("E-PROFILE", f"{cp}.provenance", f"{cprov!r} is not assigned during K1 extraction")
            self.citation(c.get("source"), f"{cp}.source", src, analyzed)
        # modality cue
        cue = r.get("modalityCue")
        if cue is None:
            if mod in MODALITY and mod not in NO_CUE_MODALITY:
                self.err("E-CUE", f"{p}.modalityCue", f"modality {mod!r} needs a source cue")
        elif self.text(cue, f"{p}.modalityCue", "E-CUE") and isinstance(s, dict) \
                and isinstance(s.get("excerpt"), str) and norm(s["excerpt"]):
            hay = [norm(s["excerpt"]).lower()]
            hay += [norm(c["source"].get("excerpt", "")).lower() for c in cmap.values()
                    if isinstance(c.get("source"), dict) and isinstance(c["source"].get("excerpt"), str)]
            if not any(norm(cue).lower() in h for h in hay):
                self.err("E-CUE", f"{p}.modalityCue", f"{cue!r} does not occur in the record's excerpts")
        if "provenance" in r and (mod == "unspecified") != (prov == "unstated-clinical"):
            self.err("E-OMISSION", f"{p}.modality",
                     "modality 'unspecified' is used exactly for unstated-clinical (omission) records")
        # logic
        tree = None
        if "logic" in r:
            tree = self.parse_logic(r["logic"], f"{p}.logic", cmap)
        elif len(cmap) >= 2:
            self.err("E-LOGIC", f"{p}.logic", "required when a record has two or more conditions")
        # action timing
        if "actionTiming" in r:
            at = r["actionTiming"]
            if self.fields(at, f"{p}.actionTiming", {"text", "source"}):
                self.text(at.get("text"), f"{p}.actionTiming.text")
                self.citation(at.get("source"), f"{p}.actionTiming.source", src, analyzed)
        # other
        pats = r.get("patterns")
        if not isinstance(pats, list) or len(set(map(str, pats))) != len(pats or []):
            self.err("E-TYPE", f"{p}.patterns", "expected a list without duplicates")
            pats = []
        for k, pat in enumerate(pats):
            self.enum(pat, PATTERNS, f"{p}.patterns[{k}]", "E-ENUM-PATTERN")
        other = r.get("other")
        if "other" in pats:
            if not isinstance(other, list) or not other:
                self.err("E-OTHER", f"{p}.other", "pattern 'other' requires at least one described entry")
            else:
                for k, o in enumerate(other):
                    op = f"{p}.other[{k}]"
                    if self.fields(o, op, {"label", "description"}):
                        if not (isinstance(o.get("label"), str) and KEBAB.match(o["label"])):
                            self.err("E-OTHER", f"{op}.label", "expected a kebab-case label")
                        self.text(o.get("description"), f"{op}.description", "E-OTHER")
        elif other is not None:
            self.err("E-OTHER", f"{p}.other", "present without pattern 'other'")
        # relations
        rels = r.get("relations")
        if not isinstance(rels, list):
            self.err("E-TYPE", f"{p}.relations", "expected a list")
            rels = []
        seen = set()
        for k, rel in enumerate(rels):
            rp = f"{p}.relations[{k}]"
            if not self.fields(rel, rp, {"type", "target"}, {"note"}):
                continue
            t, tgt = rel.get("type"), rel.get("target")
            self.enum(t, RELATIONS, f"{rp}.type")
            if tgt not in ids:
                self.err("E-REF", f"{rp}.target", f"unknown record {tgt!r}")
            elif tgt == rid:
                self.err("E-REF", f"{rp}.target", "a record cannot relate to itself")
            elif t == "restates":
                if list(ids).index(tgt) > list(ids).index(rid):
                    self.err("E-REF", f"{rp}.target", "restates must point to an earlier record")
                elif any(x.get("type") == "restates" for x in ids[tgt].get("relations") or []
                         if isinstance(x, dict)):
                    self.err("E-REF", f"{rp}.target", "restates must point to a first occurrence")
            if (t, tgt) in seen:
                self.err("E-REF", rp, "duplicate relation")
            seen.add((t, tgt))
            if "note" in rel:
                self.text(rel["note"], f"{rp}.note")
        # group / ambiguity / notes
        if "group" in r and not (isinstance(r["group"], str) and prefix
                                 and re.fullmatch(rf"{prefix}-G\d{{2}}", r["group"])):
            self.err("E-GROUP", f"{p}.group", f"expected {prefix}-Gnn")
        if "ambiguity" in r:
            a = r["ambiguity"]
            if self.fields(a, f"{p}.ambiguity", {"description", "readings"}):
                self.text(a.get("description"), f"{p}.ambiguity.description", "E-AMBIG")
                rd = a.get("readings")
                if not (isinstance(rd, list) and len(rd) >= 2 and all(isinstance(x, str) and norm(x) for x in rd)
                        and len({norm(x) for x in rd}) == len(rd)):
                    self.err("E-AMBIG", f"{p}.ambiguity.readings", "expected two or more distinct non-blank readings")
        if "notes" in r:
            self.text(r["notes"], f"{p}.notes")
        r["_tree"] = tree
        return start

    def parse_logic(self, expr, p, cmap):
        if not isinstance(expr, str):
            self.err("E-TYPE", p, "expected a string")
            return None
        toks = re.findall(r"\(|\)|[A-Za-z0-9_]+|\S", expr)
        pos = [0]
        used = []

        def peek():
            return toks[pos[0]] if pos[0] < len(toks) else None

        def take():
            pos[0] += 1
            return toks[pos[0] - 1]

        def chain(op, sub):
            items = [sub()]
            while peek() == op:
                take()
                items.append(sub())
            return items[0] if len(items) == 1 else (op, items)

        def factor():
            t = peek()
            if t == "not":
                take()
                return ("not", factor())
            if t == "(":
                take()
                e = chain("or", lambda: chain("and", factor))
                if take() != ")":
                    raise ValueError("expected ')'")
                return e
            if t is not None and re.fullmatch(r"c\d+", t):
                take()
                used.append(t)
                return ("id", t)
            raise ValueError(f"unexpected token {t!r}")
        try:
            tree = chain("or", lambda: chain("and", factor))
            if peek() is not None:
                raise ValueError(f"unexpected token {peek()!r}")
        except (ValueError, IndexError) as e:
            self.err("E-LOGIC", p, f"cannot parse: {e}")
            return None
        for cid in sorted(set(used) - set(cmap)):
            self.err("E-LOGIC", p, f"unknown condition {cid!r}")
        if sorted(used) != sorted(cmap):
            self.err("E-LOGIC", p, "every condition must be referenced exactly once")
        return tree

    # -- cross-record checks --------------------------------------------------
    def check_cross(self, recs, ids, starts, p, analyzed, cov):
        order = list(ids)
        # source order: start lines non-decreasing, ids increasing
        prev = 0
        for i, (r, st) in enumerate(zip(recs, starts)):
            if st is None or not isinstance(r, dict):
                continue
            if st < prev:
                self.err("E-ID", f"{p}.requirements[{i}]", "records must follow source order")
            prev = max(prev, st)
        nums = [int(x.rsplit("R", 1)[1]) for x in order if re.fullmatch(r"[A-Z0-9]+-R\d{3}", x)]
        if nums != sorted(nums):
            self.err("E-ID", f"{p}.requirements", "ids must increase in file order")
        # analyzed segments must each start at least one record
        if isinstance(cov, list):
            for i, seg in enumerate(cov):
                if isinstance(seg, dict) and seg.get("disposition") == "analyzed" and \
                        isinstance(seg.get("lines"), list) and len(seg["lines"]) == 2:
                    a, b = seg["lines"]
                    if not any(st is not None and a <= st <= b for st in starts):
                        self.err("E-COVER", f"{p}.coverage[{i}]", "analyzed segment yields no record")
        # groups and duplicate citations
        groups = {}
        cites = {}
        for i, r in enumerate(recs):
            if not isinstance(r, dict):
                continue
            g = r.get("group")
            s = r.get("source") if isinstance(r.get("source"), dict) else {}
            ln = s.get("lines")
            if g and isinstance(ln, list) and len(ln) == 2:
                groups.setdefault(g, []).append(tuple(ln))
            key = (json.dumps(ln), norm(str(s.get("excerpt", ""))))
            if key in cites:
                j = cites[key]
                if not g or recs[j].get("group") != g:
                    self.err("E-DUPCITE", f"{p}.requirements[{i}]",
                             f"same citation as requirements[{j}] without a shared group")
            else:
                cites[key] = i
        for g, rngs in sorted(groups.items()):
            if len(rngs) < 2:
                self.err("E-GROUP", g, "a group needs two or more records")
                continue
            rngs.sort()
            hi = rngs[0][1]
            for a, b in rngs[1:]:
                if a > hi + 1:
                    self.err("E-GROUP", g, "member citations are not one contiguous block")
                    break
                hi = max(hi, b)
        # pattern derivation
        part = {"alternative-to": set(), "conflicts-with": set(), "shares-evidence-with": set()}
        src_of = {"depends-on": set(), "follows": set()}
        for r in recs:
            if not isinstance(r, dict):
                continue
            for rel in r.get("relations") or []:
                if not isinstance(rel, dict):
                    continue
                t = rel.get("type")
                if t in part:
                    part[t].update({r.get("id"), rel.get("target")})
                if t in src_of:
                    src_of[t].add(r.get("id"))
        all_ids = [r.get("id") for r in recs if isinstance(r, dict)]
        for i, r in enumerate(recs):
            if not isinstance(r, dict) or not isinstance(r.get("patterns"), list) \
                    or all_ids.count(r.get("id")) > 1:
                continue  # duplicate ids are reported as E-ID; relations to them are ambiguous
            derived = self.derive(r, part, src_of)
            if derived is None:
                continue
            have = {x for x in r["patterns"] if x in DERIVED}
            for x in sorted(derived - have):
                self.err("E-PATTERN", f"{p}.requirements[{i}].patterns", f"structure requires {x!r}")
            for x in sorted(have - derived):
                self.err("E-PATTERN", f"{p}.requirements[{i}].patterns", f"{x!r} is not supported by the structure")
            r.pop("_tree", None)

    def derive(self, r, part, src_of):
        conds = [c for c in r.get("conditions") or [] if isinstance(c, dict)]
        roles = {c.get("role") for c in conds}
        out = set()
        if "exclusion" in roles:
            out.add("exclusions-contraindications")
        if "prerequisite" in roles:
            out.add("required-prerequisites")
        if "earlier-action" in roles:
            out.add("completion-of-earlier-actions")
        if "judgment" in roles:
            out.add("provider-judgment")
        if any(c.get("temporal") is True for c in conds) or "actionTiming" in r:
            out.add("temporal-conditions")
        scopes = {c.get("scope") for c in conds} - {"unspecified", None}
        if len(scopes) >= 2:
            out.add("mixed-evidence-scope")
        if r.get("provenance") == "unstated-clinical" or \
                any(c.get("provenance") == "unstated-clinical" for c in conds):
            out.add("missing-source-information")
        rid = r.get("id")
        if rid in part["alternative-to"]:
            out.add("alternative-recommendations")
        if rid in part["conflicts-with"]:
            out.add("conflicting-recommendations")
        if rid in part["shares-evidence-with"]:
            out.add("shared-evidence")
        if rid in src_of["depends-on"]:
            out.add("dependent-decisions")
        if rid in src_of["follows"]:
            out.add("conditional-follow-up")
        tree = r.get("_tree")
        if ("logic" in r and tree is None) or ("logic" not in r and len(conds) >= 2) \
                or any(not isinstance(c.get("temporal"), bool) for c in conds):
            return None  # structure already reported invalid; derivation would only cascade
        role = {c.get("id"): c.get("role") for c in conds}

        def has_ind(n):
            if n[0] == "id":
                return role.get(n[1]) == "indication"
            if n[0] == "not":
                return False
            return any(has_ind(x) for x in n[1])

        def walk(n):
            if n is None or n[0] == "id":
                return
            if n[0] == "not":
                walk(n[1])
                return
            if n[0] == "or" and sum(1 for x in n[1] if has_ind(x)) >= 2:
                out.add("multiple-indications")
            else:
                out.add("conjunctions-alternatives")
            for x in n[1]:
                walk(x)
        walk(tree)
        return out


DERIVED = PATTERNS - {"repeated-assessment", "other"}


# ---------------------------------------------------------------------------
# Self-test: synthetic corpus, one positive control, one negative control per
# claimed invariant. Each negative control must produce exactly the intended
# error code(s) and nothing else.
# ---------------------------------------------------------------------------
DEMO = ("﻿Demo Care Plan\r\n"
        "Background\r\n"
        "Condition X affects many people.\r\n"
        "Screening\r\n"
        "All patients should be screened at 10 weeks.\r\n"
        "If positive, give drug A or drug B.\r\n"
        "\tColumn\r\n"
        "\tYes\r\n"
        "Unless allergic, drug A is preferred.")
DESIGN = "Design notes\nA discussion.\n"


def _demo_corpus(root):
    (root / "demo.txt").write_bytes(DEMO.encode("utf-8"))
    (root / "design.txt").write_bytes(DESIGN.encode("utf-8"))
    sha = {n: hashlib.sha256((root / n).read_bytes()).hexdigest() for n in ("demo.txt", "design.txt")}
    (root / "manifest.json").write_text(json.dumps({"files": [
        {"file": n, "sha256": h} for n, h in sha.items()]}))
    (root / "class.json").write_text(json.dumps({"schema": CLASS_SCHEMA, "files": [
        {"file": "demo.txt", "sha256": sha["demo.txt"], "class": "care-plan source",
         "reason": "titled a care plan", "evidence": [{"lines": [1, 1], "excerpt": "Demo Care Plan"}]},
        {"file": "design.txt", "sha256": sha["design.txt"], "class": "design discussion",
         "reason": "titled design notes", "evidence": [{"lines": [1, 1], "excerpt": "Design notes"}]}]}))
    return sha


def _demo_doc(sha):
    src = {"file": "demo.txt", "sha256": sha["demo.txt"]}

    def cond(cid, text, role, lines, ex, temporal=False, scope="unspecified", prov="explicit"):
        return {"id": cid, "text": text, "role": role, "scope": scope, "temporal": temporal,
                "provenance": prov, "source": {"lines": lines, "excerpt": ex}}
    return {
        "schema": SCHEMA, "protocol": "PROTOCOL.md (self-test)", "idPrefix": "DEMO", "source": src,
        "coverage": [
            {"lines": [1, 3], "disposition": "excluded", "reason": "background", "note": "title and background"},
            {"lines": [4, 9], "disposition": "analyzed"}],
        "requirements": [
            {"id": "DEMO-R001", "section": {"line": 4, "heading": "Screening"},
             "source": dict(src, lines=[5, 5], excerpt="All patients should be screened at 10 weeks."),
             "statement": "Screen all patients at 10 weeks.", "modality": "recommended",
             "modalityCue": "should", "provenance": "explicit",
             "conditions": [cond("c1", "10 weeks", "indication", [5, 5], "at 10 weeks", True, "current-episode")],
             "patterns": ["temporal-conditions"], "relations": []},
            {"id": "DEMO-R002", "section": {"line": 4, "heading": "Screening"},
             "source": dict(src, lines=[6, 6], excerpt="If positive, give drug A"),
             "statement": "If screen positive, give drug A.", "modality": "instructed", "modalityCue": None,
             "provenance": "explicit", "group": "DEMO-G01",
             "conditions": [cond("c1", "screen positive", "indication", [6, 6], "If positive")],
             "patterns": ["conditional-follow-up", "alternative-recommendations"],
             "relations": [{"type": "follows", "target": "DEMO-R001"}]},
            {"id": "DEMO-R003", "section": {"line": 4, "heading": "Screening"},
             "source": dict(src, lines=[6, 6], excerpt="or drug B."),
             "statement": "Alternatively give drug B.", "modality": "instructed", "modalityCue": None,
             "provenance": "explicit", "group": "DEMO-G01",
             "conditions": [cond("c1", "screen positive", "indication", [6, 6], "If positive")],
             "patterns": ["conditional-follow-up", "alternative-recommendations"],
             "relations": [{"type": "follows", "target": "DEMO-R001"},
                           {"type": "alternative-to", "target": "DEMO-R002"}]},
            {"id": "DEMO-R004", "section": {"line": 4, "heading": "Screening"},
             "source": dict(src, lines=[7, 9], excerpt="Column Yes Unless allergic, drug A is preferred."),
             "statement": "Drug A preferred unless allergic.", "modality": "recommended",
             "modalityCue": "preferred", "provenance": "explicit",
             "conditions": [cond("c1", "allergic", "exclusion", [9, 9], "Unless allergic"),
                            cond("c2", "screen positive (by position)", "indication", [6, 6], "If positive",
                                 prov="interpretation")],
             "logic": "c2 and not c1",
             "patterns": ["exclusions-contraindications", "conjunctions-alternatives", "other"],
             "other": [{"label": "demo-label", "description": "self-test use of other"}],
             "relations": [{"type": "refines", "target": "DEMO-R002"}],
             "ambiguity": {"description": "scope of preference", "readings": ["for all", "for positives"]}},
        ]}


def _mutations():
    """(name, invariant, expected codes, mutate(doc, sha, root))."""
    def rec(d, i):
        return d["requirements"][i]

    def setp(path, value):
        def m(d, sha, root):
            obj = d
            for k in path[:-1]:
                obj = obj[k]
            obj[path[-1]] = value
        return m

    def delp(path):
        def m(d, sha, root):
            obj = d
            for k in path[:-1]:
                obj = obj[k]
            del obj[path[-1]]
        return m

    def tamper_source(d, sha, root):
        (root / "demo.txt").write_bytes(DEMO.replace("many", "some").encode("utf-8"))

    R = "requirements"
    return [
        ("wrong hash (record)", "hash equality", {"E-HASH"}, setp(["source", "sha256"], "0" * 64)),
        ("source changed on disk", "hash equality with actual file", {"E-HASH"}, tamper_source),
        ("consistent wrong hash in document and records", "document hash equals manifest", {"E-HASH"},
         lambda d, sha, root: [x.update(sha256="1" * 64) for x in [d["source"]] + [r["source"] for r in d[R]]]),
        ("out-of-range lines", "line range within file", {"E-RANGE"}, setp([R, 0, "source", "lines"], [5, 99])),
        ("reversed range", "first <= last", {"E-RANGE"}, setp([R, 0, "source", "lines"], [5, 4])),
        ("excerpt not at lines", "excerpt within cited lines", {"E-EXCERPT"},
         setp([R, 0, "source", "lines"], [6, 6])),
        ("range wider than excerpt", "excerpt touches first and last line", {"E-EXCERPT"},
         setp([R, 0, "source", "lines"], [5, 6])),
        ("empty excerpt", "non-blank excerpt", {"E-EMPTY"}, setp([R, 0, "source", "excerpt"], "  ")),
        ("unknown pattern", "known pattern values", {"E-ENUM-PATTERN"},
         setp([R, 0, "patterns"], ["temporal-conditions", "timing"])),
        ("missing provenance class", "required fields", {"E-FIELD"}, delp([R, 0, "provenance"])),
        ("unknown provenance class", "known provenance classes", {"E-ENUM-PROV"},
         setp([R, 0, "provenance"], "inferred")),
        ("implementation-limitation in K1", "K1 provenance profile", {"E-PROFILE"},
         setp([R, 0, "conditions", 0, "provenance"], "implementation-limitation")),
        ("unknown field", "no unknown fields", {"E-FIELD"}, setp([R, 0, "provenence"], "explicit")),
        ("wrong type", "field types", {"E-TYPE"}, setp([R, 0, "conditions", 0, "temporal"], "yes")),
        ("blank statement", "non-blank text", {"E-EMPTY"}, setp([R, 0, "statement"], "")),
        ("unknown modality", "known enums", {"E-ENUM"}, setp([R, 0, "modality"], "advised")),
        ("design discussion as source", "care-plan sources only", {"E-SOURCE"},
         lambda d, sha, root: d["source"].update(file="design.txt", sha256=sha["design.txt"])),
        ("file not in manifest", "valid source reference", {"E-SOURCE"},
         setp(["source", "file"], "missing.txt")),
        ("record file differs from document", "record source reference", {"E-SOURCE"},
         setp([R, 0, "source", "file"], "design.txt")),
        ("schema version", "schema id", {"E-SCHEMA"}, setp(["schema"], "k1-records/0")),
        ("duplicate id", "id uniqueness", {"E-ID"}, setp([R, 3, "id"], "DEMO-R003")),
        ("out-of-order ids", "ids follow source order", {"E-ID"},
         lambda d, sha, root: d[R].insert(0, d[R].pop(1))),
        ("unknown relation target", "reference integrity", {"E-REF"},
         setp([R, 1, "relations", 0, "target"], "DEMO-R999")),
        ("restates a later record", "restates points backwards", {"E-REF", "E-PATTERN"},
         setp([R, 1, "relations", 0], {"type": "restates", "target": "DEMO-R004"})),
        ("logic references unknown condition", "logic integrity", {"E-LOGIC"},
         setp([R, 3, "logic"], "c2 and not c9")),
        ("missing logic", "logic required for 2+ conditions", {"E-LOGIC"}, delp([R, 3, "logic"])),
        ("pattern not supported", "pattern derivation", {"E-PATTERN"},
         setp([R, 0, "patterns"], ["temporal-conditions", "provider-judgment"])),
        ("derived pattern missing", "pattern derivation", {"E-PATTERN"},
         setp([R, 3, "patterns"], ["conjunctions-alternatives", "other"])),
        ("other without description", "other is described", {"E-OTHER"},
         setp([R, 3, "other"], [{"label": "demo-label", "description": " "}])),
        ("coverage gap", "coverage partitions the file", {"E-COVER"},
         setp(["coverage", 0, "lines"], [1, 2])),
        ("excluded without reason", "excluded segments carry a reason", {"E-ENUM"},
         setp(["coverage", 0, "reason"], "boring")),
        ("citation in excluded segment", "citations within analyzed coverage", {"E-EXCLUDED"},
         setp([R, 0, "conditions", 0, "source"], {"lines": [3, 3], "excerpt": "Condition X"})),
        ("analyzed segment without record", "analyzed segments yield records", {"E-COVER"},
         lambda d, sha, root: d["coverage"].__setitem__(slice(None), [
             {"lines": [1, 1], "disposition": "analyzed"},
             {"lines": [2, 3], "disposition": "excluded", "reason": "background", "note": "x"},
             {"lines": [4, 9], "disposition": "analyzed"}])),
        ("same citation without group", "no double counting", {"E-DUPCITE"},
         lambda d, sha, root: [d[R][2].update(source=dict(d[R][1]["source"])), d[R][1].pop("group"),
                               d[R][2].pop("group")]),
        ("singleton group", "groups have 2+ members", {"E-GROUP"}, setp([R, 2, "group"], "DEMO-G02")),
        ("heading mismatch", "section heading equals its line", {"E-SECTION"},
         setp([R, 0, "section", "heading"], "Screening Plan")),
        ("cue absent from excerpt", "modality cue occurs in source", {"E-CUE"},
         setp([R, 0, "modalityCue"], "must")),
        ("omission with a modality", "omission records are unspecified", {"E-OMISSION", "E-PATTERN"},
         setp([R, 0, "provenance"], "unstated-clinical")),
        ("single reading ambiguity", "ambiguity lists readings", {"E-AMBIG"},
         setp([R, 3, "ambiguity", "readings"], ["for all"])),
        ("classification hash wrong", "classification hash equality", {"E-HASH"},
         lambda d, sha, root: (root / "class.json").write_text(
             (root / "class.json").read_text().replace(sha["design.txt"], "f" * 64))),
    ]


def self_test():
    failures = 0
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)

        def run(mutate=None):
            sha = _demo_corpus(root)
            doc = _demo_doc(sha)
            if mutate:
                mutate(doc, sha, root)
            ck = Checker(root, root / "class.json")
            ck.check_doc(json.loads(json.dumps(doc)))
            return ck.errors

        errs = run()
        print(("PASS" if not errs else "FAIL"), "positive control: valid synthetic records accepted")
        for e in errs:
            print("   ", *e)
        failures += bool(errs)
        controls = _mutations()
        for name, inv, want, mut in controls:
            got = {e[0] for e in run(mut)}
            ok = got == want
            failures += not ok
            print(("PASS" if ok else "FAIL"), f"{name} [{inv}] -> expected {sorted(want)}, got {sorted(got)}")
        # corpus-hash mode on the synthetic corpus
        _demo_corpus(root)
        ck = Checker(root, root / "class.json")
        ck.check_classification()
        print(("PASS" if not ck.errors else "FAIL"), "positive control: synthetic classification accepted")
        failures += bool(ck.errors)
        # E-JSON through the command-line path
        import contextlib, io
        bad = root / "bad.json"
        bad.write_text("{")
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            rc = main(["check-records.py", "--corpus", str(root), "--classification", str(root / "class.json"), str(bad)])
        ok = rc == 1 and {l.split()[0] for l in buf.getvalue().splitlines() if l.startswith("E-")} == {"E-JSON"}
        failures += not ok
        print(("PASS" if ok else "FAIL"), "malformed JSON [file parses] -> expected ['E-JSON'] and exit 1")
    total = len(controls) + 3
    print(f"self-test: {total - failures}/{total} controls behaved as intended")
    return 1 if failures else 0


def main(argv):
    args = argv[1:]
    corpus, classification = DEFAULT_CORPUS, DEFAULT_CLASSIFICATION
    files, mode = [], "records"
    while args:
        a = args.pop(0)
        if a == "--self-test":
            return self_test()
        if a == "--corpus-hashes":
            mode = "hashes"
        elif a == "--corpus" and args:
            corpus = Path(args.pop(0))
        elif a == "--classification" and args:
            classification = Path(args.pop(0))
        elif a.startswith("-"):
            print(f"usage error: unknown option {a}", file=sys.stderr)
            return 2
        else:
            files.append(a)
    ck = Checker(corpus, classification)
    try:
        if mode == "hashes":
            ck.corpus_hashes()
        else:
            if not files:
                print("usage: check-records.py [--corpus DIR] [--classification FILE] RECORDS.json...",
                      file=sys.stderr)
                return 2
            for f in files:
                try:
                    doc = json.loads(Path(f).read_text("utf-8"))
                except json.JSONDecodeError as e:
                    ck.err("E-JSON", f, str(e))
                    continue
                before = len(ck.errors)
                ck.check_doc(doc, os.path.basename(f))
                if len(ck.errors) == before:
                    summarize(doc, f)
    except OSError as e:
        print(f"I/O error: {e}", file=sys.stderr)
        return 2
    for code, path, msg in ck.errors:
        print(code, f"{path}: {msg}")
    print("RESULT:", "fail" if ck.errors else "pass", f"({len(ck.errors)} problems)")
    return 1 if ck.errors else 0


def summarize(doc, f):
    recs = doc["requirements"]
    restating = [r for r in recs if any(x["type"] == "restates" for x in r["relations"])]
    prov, cprov, pats = {}, {}, {}
    for r in recs:
        prov[r["provenance"]] = prov.get(r["provenance"], 0) + 1
        for c in r["conditions"]:
            cprov[c["provenance"]] = cprov.get(c["provenance"], 0) + 1
        for x in r["patterns"]:
            pats[x] = pats.get(x, 0) + 1
    print(f"{f}: {len(recs)} records ({len(recs) - len(restating)} not restating), "
          f"{sum(len(r['conditions']) for r in recs)} conditions")
    print("  record provenance:", dict(sorted(prov.items())))
    print("  condition provenance:", dict(sorted(cprov.items())))
    print("  patterns (records):", dict(sorted(pats.items())))


if __name__ == "__main__":
    sys.exit(main(sys.argv))
