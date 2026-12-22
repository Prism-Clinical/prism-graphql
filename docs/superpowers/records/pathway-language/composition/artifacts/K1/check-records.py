#!/usr/bin/env python3
"""K1 structural-record checker (Python standard library only).

Usage:
  check-records.py [--corpus DIR] [--classification FILE] RECORDS.json...
  check-records.py --corpus-hashes [--corpus DIR] [--classification FILE]
  check-records.py --self-test

Exit 0: valid. Exit 1: invalid input (every problem is printed as
"<CODE> <path>: <message>", then a RESULT line). Exit 2: usage or I/O error.

Two record formats are accepted: `k1-records/2` (PROTOCOL r2, validated by
the r2 rules unchanged) and `k1-records/3` (PROTOCOL r3: reading existence
markers `absent` / `unconditional`, role independent of polarity, E-POLARITY,
necessity qualifiers are not modality cues). A document's `schema` selects the
rules; an r2 document is never validated or derived under r3 semantics.

This checker verifies MECHANICAL invariants only (records.schema.md §8):
shape and types, enums, citations (hash, line range, excerpt), coverage,
references, groups and shared conditions, readings of structural ambiguity,
modality-cue evidence and the structural pattern derivations. It cannot
verify that a reading, role, pattern choice or omission is semantically
right; that is review work.

Every value is type-checked before it is hashed, iterated, compared, indexed
or used in cross-record derivation; a record with a shape error (E-TYPE,
E-FIELD) is reported and kept out of derivation, so malformed input yields
diagnostics, never a traceback.
"""
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEFAULT_CORPUS = HERE.parents[2] / "corpus"
DEFAULT_CLASSIFICATION = HERE / "corpus-classification.json"

SCHEMA = "k1-records/2"
SCHEMA3 = "k1-records/3"
SCHEMAS = (SCHEMA, SCHEMA3)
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
ANALYST_PATTERNS = {"repeated-assessment", "other"}
DERIVED = PATTERNS - ANALYST_PATTERNS
MODALITY = {"required", "recommended", "permitted", "discouraged", "prohibited",
            "not-required", "definitional", "instructed", "descriptive", "unspecified"}
NO_CUE_MODALITY = {"instructed", "descriptive", "unspecified"}
ROLES = {"indication", "prerequisite", "exclusion", "earlier-action", "judgment"}
SCOPES = {"point-of-care", "current-episode", "before-current-episode", "unspecified"}
RELATIONS = {"restates", "refines", "exception-to", "alternative-to", "depends-on",
             "follows", "shares-evidence-with", "conflicts-with", "about"}
AMBIGUITY_KINDS = {"connective", "enumeration", "qualifier-scope", "temporal-anchor",
                   "reference", "modality"}
STRUCTURAL_KINDS = {"connective", "enumeration"}  # always change how conditions combine
ABSENT = ("absent",)  # tree of a reading under which the requirement does not exist (r3)
EXISTENCE_KINDS = {"qualifier-scope", "reference"}  # r3: kinds whose readings may be absent/unconditional
EXISTENCE_MARKERS = ("absent", "unconditional")     # r3 reading markers; each takes only `true`
POSITIVE_EXCLUSION_MODALITY = {"prohibited", "discouraged", "not-required"}  # r3 E-POLARITY
NECESSITY_WORDS = {"only", "if", "when", "unless", "provided", "except", "where", "whenever"}  # r3 E-CUE
DISPOSITIONS = {"analyzed", "excluded"}
EXCLUSION_REASONS = {"title-metadata", "background", "rationale-evidence",
                     "evidence-grading", "terminology-reference", "reference-list",
                     "comparative-context", "guideline-history"}
SHAPE_CODES = {"E-TYPE", "E-FIELD"}
KEBAB = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
COND_ID = re.compile(r"^c[1-9][0-9]*$")
# Identifier capacity amendment (D-K1b-4; PROTOCOL r3 §17), both record formats: canonical positive
# ASCII decimal suffixes, records at least three digits, groups at least two, one spelling per number,
# no upper bound. [0-9], never \d, so non-ASCII digits are rejected.
REC_NUM = r"(?:00[1-9]|0[1-9][0-9]|[1-9][0-9]{2,})"
GRP_NUM = r"(?:0[1-9]|[1-9][0-9]+)"


def id_key(rid):
    """Numeric order of a canonical record ID without int() (no digit limit): width, then digits."""
    s = rid.rsplit("-R", 1)[1]
    return (len(s), s)

DOC_REQ = {"schema", "protocol", "source", "idPrefix", "coverage", "groups", "requirements"}
REC_REQ = {"id", "section", "source", "statement", "modality", "modalityCue",
           "provenance", "conditions", "patterns", "relations"}
REC_OPT = {"logic", "actionTiming", "other", "group", "ambiguities", "notes",
           "modalitySource", "readingDependentPatterns"}
COND_REQ = {"id", "text", "role", "scope", "temporal", "provenance", "source"}
CITE = {"lines", "excerpt"}


def norm(s):
    return " ".join(s.split())


def amb_index_entry(a):
    """(kind, normalized description, normalized reading texts, marked) for the r3
    group-consistency index, or None unless every one of those inputs is structurally
    valid (their diagnostics come from check_ambiguities). Only hashable, validated
    values enter the index."""
    if not isinstance(a, dict) or not isinstance(a.get("kind"), str) or a["kind"] not in AMBIGUITY_KINDS:
        return None
    desc, rd = a.get("description"), a.get("readings")
    if not isinstance(desc, str) or not norm(desc) or not isinstance(rd, list) or len(rd) < 2:
        return None
    texts, marked = [], False
    for x in rd:
        if not isinstance(x, dict) or not isinstance(x.get("text"), str) or not norm(x["text"]):
            return None
        for m in EXISTENCE_MARKERS:
            if m in x:
                if x[m] is not True:
                    return None
                marked = True
        texts.append(norm(x["text"]))
    return a["kind"], norm(desc), tuple(texts), marked


def cue_re(cue):
    """The cue as a whole-word, case-insensitive phrase (whitespace-normalized)."""
    return re.compile(r"(?<!\w)" + re.escape(norm(cue)) + r"(?!\w)", re.IGNORECASE)


def is_int(v):
    return isinstance(v, int) and not isinstance(v, bool)


class ConfigError(Exception):
    """The corpus manifest itself is unreadable or malformed (exit 2)."""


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
        self._seen = set()
        self._sources = {}
        self._manifest = None
        self.v3 = False  # rules of the document being checked: True for k1-records/3

    def err(self, code, path, msg):
        if (code, path, msg) not in self._seen:
            self._seen.add((code, path, msg))
            self.errors.append((code, path, msg))

    def shape_errors_since(self, mark):
        return any(code in SHAPE_CODES for code, _, _ in self.errors[mark:])

    # -- shared loaders ----------------------------------------------------
    def manifest(self):
        if self._manifest is None:
            try:
                m = json.loads((self.corpus / "manifest.json").read_text("utf-8"))
                files = m["files"]
                out = {}
                for f in files:
                    if not (isinstance(f["file"], str) and isinstance(f["sha256"], str)):
                        raise TypeError("file/sha256 must be strings")
                    out[f["file"]] = f["sha256"]
            except (ValueError, KeyError, TypeError) as e:
                raise ConfigError(f"corpus manifest is malformed: {e!r}") from e
            self._manifest = out
        return self._manifest

    def source(self, name):
        if name not in self._sources:
            self._sources[name] = Source(self.corpus / name)
        return self._sources[name]

    # -- primitive checks --------------------------------------------------
    def fields(self, obj, path, req, opt=frozenset(), nullable=frozenset()):
        if not isinstance(obj, dict):
            self.err("E-TYPE", path, "expected an object")
            return False
        for k in sorted(req - obj.keys()):
            self.err("E-FIELD", f"{path}.{k}", "missing required field")
        for k in sorted(obj.keys() - req - opt):
            self.err("E-FIELD", f"{path}.{k}", "unknown field")
        for k in sorted((req | opt) & obj.keys()):
            if obj[k] is None and k not in nullable:
                self.err("E-TYPE", f"{path}.{k}", "explicit null is not allowed (omit an optional field instead)")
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
        if not isinstance(v, str):
            self.err("E-TYPE", path, "expected a string")
            return False
        if v not in allowed:
            self.err(code, path, f"unknown value {v!r}")
            return False
        return True

    def str_list(self, v, path, allow_empty=True):
        """A list of strings without duplicates; returns it or None."""
        if not isinstance(v, list) or not all(isinstance(x, str) for x in v):
            self.err("E-TYPE", path, "expected a list of strings")
            return None
        if len(set(v)) != len(v):
            self.err("E-TYPE", path, "duplicate entries")
            return None
        if not allow_empty and not v:
            self.err("E-TYPE", path, "expected a non-empty list")
            return None
        return v

    def lines(self, v, path, n):
        if not (isinstance(v, list) and len(v) == 2 and all(is_int(x) for x in v)):
            self.err("E-TYPE", path, "expected [first, last] integers (booleans are not integers)")
            return None
        a, b = v
        if not 1 <= a <= b <= n:
            self.err("E-RANGE", path, f"[{a}, {b}] is not within 1..{n} with first <= last")
            return None
        return a, b

    def citation(self, cit, path, src, allowed_lines=None):
        """{lines, excerpt}: the whitespace-normalized excerpt occurs in the
        cited lines and touches both the first and the last cited line.
        Returns ((first, last), normalized excerpt or None) or None."""
        if not self.fields(cit, path, CITE):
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
            return rng, None
        joined = " ".join(p for p in pieces if p)
        first_end = len(pieces[0])
        last_start = len(joined) - len(pieces[-1])
        ex = norm(cit["excerpt"])
        i = joined.find(ex)
        while i != -1:
            if i < first_end and i + len(ex) > last_start:
                return rng, ex
            i = joined.find(ex, i + 1)
        self.err("E-EXCERPT", f"{path}.excerpt",
                 f"not found within lines [{a}, {b}] spanning the first and last cited line")
        return rng, None

    # -- corpus classification (K-010) ----------------------------------------
    def check_classification(self):
        man = self.manifest()
        cl = json.loads(self.classification_path.read_text("utf-8"))
        p = "classification"
        if not self.fields(cl, p, {"schema", "files"}):
            return {}
        if cl.get("schema") != CLASS_SCHEMA:
            self.err("E-SCHEMA", f"{p}.schema", f"expected {CLASS_SCHEMA!r}")
        files = cl.get("files")
        if not isinstance(files, list):
            self.err("E-TYPE", f"{p}.files", "expected a list")
            return {}
        out = {}
        for i, e in enumerate(files):
            ep = f"{p}.files[{i}]"
            if not self.fields(e, ep, {"file", "sha256", "class", "reason", "evidence"}):
                continue
            name = e.get("file")
            if not isinstance(name, str):
                self.err("E-TYPE", f"{ep}.file", "expected a string")
                continue
            if name in out:
                self.err("E-ID", f"{ep}.file", f"duplicate entry {name!r}")
            if name not in man:
                self.err("E-SOURCE", f"{ep}.file", f"{name!r} is not in the manifest")
                continue
            src = self.source(name)
            if not (e.get("sha256") == man[name] == src.sha256):
                self.err("E-HASH", f"{ep}.sha256",
                         f"entry {e.get('sha256')!r} / manifest {man[name]} / actual {src.sha256} differ")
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
        if doc.get("schema") not in SCHEMAS:
            self.err("E-SCHEMA", f"{p}.schema", f"expected one of {list(SCHEMAS)!r}")
        self.v3 = doc.get("schema") == SCHEMA3
        self.text(doc.get("protocol"), f"{p}.protocol")
        prefix = doc.get("idPrefix")
        if not (isinstance(prefix, str) and re.fullmatch(r"[A-Z][A-Z0-9]*", prefix)):
            self.err("E-ID", f"{p}.idPrefix", "expected an upper-case identifier")
            prefix = None
        src = self.check_doc_source(doc.get("source"), f"{p}.source")
        if src is None:
            return
        analyzed, segments = self.check_coverage(doc.get("coverage"), f"{p}.coverage", src)
        groups = self.check_groups(doc.get("groups"), f"{p}.groups", src, analyzed, prefix)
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
                ids.setdefault(rid, i)
        infos = []
        for i, r in enumerate(recs):
            infos.append(self.check_record(r, f"{p}.requirements[{i}]", src, doc["source"],
                                           prefix, analyzed, ids))
        self.check_cross(infos, ids, p, segments, groups, analyzed)

    def check_doc_source(self, s, p):
        if not self.fields(s, p, {"file", "sha256"}):
            return None
        name = s.get("file")
        if not isinstance(name, str):
            self.err("E-TYPE", f"{p}.file", "expected a string")
            return None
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
                     f"record {s.get('sha256')!r} / manifest {man[name]} / actual {src.sha256} differ")
        return src

    def check_coverage(self, cov, p, src):
        analyzed, segments = set(), []
        if not isinstance(cov, list) or not cov:
            self.err("E-TYPE", p, "expected a non-empty list")
            return analyzed, segments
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
            elif "reason" in seg or "note" in seg:
                self.err("E-FIELD", f"{sp}.reason", "only excluded segments carry a reason and note")
            if rng is None:
                expect = None  # position unknown: no gap/overlap claim for the next segment
                continue
            if expect is not None and rng[0] != expect:
                self.err("E-COVER", f"{sp}.lines", f"segment starts at {rng[0]}, expected {expect} (gap or overlap)")
            expect = rng[1] + 1
            segments.append((i, disp, rng))
            if disp == "analyzed":
                analyzed.update(range(rng[0], rng[1] + 1))
        if expect is not None and expect != len(src.lines) + 1:
            self.err("E-COVER", p, f"coverage ends at {expect - 1}, file has {len(src.lines)} lines")
        return analyzed, segments

    def check_groups(self, gs, p, src, analyzed, prefix):
        """Declared groups: {id, shared:[{lines, excerpt}], note?}. Returns
        {group id: [(lines, normalized excerpt), ...]} for valid declarations."""
        out = {}
        if not isinstance(gs, list):
            self.err("E-TYPE", p, "expected a list (may be empty)")
            return out
        for i, g in enumerate(gs):
            gp = f"{p}[{i}]"
            if not self.fields(g, gp, {"id", "shared"}, {"note"}):
                continue
            gid = g.get("id")
            if not (isinstance(gid, str) and prefix and re.fullmatch(rf"{prefix}-G{GRP_NUM}", gid)):
                self.err("E-GROUP", f"{gp}.id", f"expected {prefix}-Gnn")
                continue
            if gid in out:
                self.err("E-GROUP", f"{gp}.id", f"duplicate group {gid!r}")
                continue
            if "note" in g:
                self.text(g["note"], f"{gp}.note")
            shared = g.get("shared")
            if not isinstance(shared, list):
                self.err("E-TYPE", f"{gp}.shared", "expected a list of citations (may be empty)")
                continue
            cites = []
            for k, c in enumerate(shared):
                res = self.citation(c, f"{gp}.shared[{k}]", src, analyzed)
                if res and res[1] is not None:
                    cites.append((res[0], res[1]))
            if len(cites) == len(shared):
                out[gid] = cites
        return out

    def check_record(self, r, p, src, docsrc, prefix, analyzed, ids):
        """Validate one record; return an info dict. info['ok'] is False when
        the record has a shape error, which keeps it out of derivation."""
        mark = len(self.errors)
        info = {"ok": False, "path": p, "id": None, "start": None, "cite": None, "group": None,
                "prov": None, "conds": {}, "readings": None, "rels": [], "patterns": None,
                "dependent": None, "timing": False, "group_bad": False, "absent": False, "ambs": []}
        if not self.fields(r, p, REC_REQ, REC_OPT, nullable={"modalityCue"}):
            return info
        rid = r.get("id")
        if isinstance(rid, str) and prefix and re.fullmatch(rf"{prefix}-R{REC_NUM}", rid):
            info["id"] = rid
        else:
            self.err("E-TYPE" if not isinstance(rid, str) else "E-ID", f"{p}.id", f"expected {prefix}-Rnnn")
        # source citation
        s = r.get("source")
        if "source" in r and self.fields(s, f"{p}.source", {"file", "sha256", "lines", "excerpt"}):
            if s.get("file") != docsrc.get("file"):
                self.err("E-SOURCE", f"{p}.source.file", "differs from the document source")
            elif s.get("sha256") != docsrc.get("sha256"):
                self.err("E-HASH", f"{p}.source.sha256", "differs from the document source")
            res = self.citation({k: s[k] for k in CITE if k in s}, f"{p}.source", src, analyzed)
            if res:
                info["start"] = res[0][0]
                info["cite"] = (res[0], res[1])
        rec_excerpt = info["cite"][1] if info["cite"] else None
        # section
        sec = r.get("section")
        if "section" in r and self.fields(sec, f"{p}.section", {"line", "heading"}):
            ln, hd = sec.get("line"), sec.get("heading")
            if not is_int(ln):
                self.err("E-TYPE", f"{p}.section.line", "expected an integer (booleans are not integers)")
            elif not isinstance(hd, str):
                self.err("E-TYPE", f"{p}.section.heading", "expected a string")
            elif not 1 <= ln <= len(src.lines):
                self.err("E-SECTION", f"{p}.section.line", "not a line of the source")
            elif norm(src.lines[ln - 1]) != norm(hd):
                self.err("E-SECTION", f"{p}.section.heading", f"does not equal line {ln}")
            elif info["start"] is not None and ln > info["start"]:
                self.err("E-SECTION", f"{p}.section.line", "heading follows the cited text")
        if "statement" in r:
            self.text(r["statement"], f"{p}.statement")
        mod = r.get("modality")
        mod_ok = "modality" in r and self.enum(mod, MODALITY, f"{p}.modality")
        prov = r.get("provenance")
        if "provenance" in r and self.enum(prov, PROVENANCE, f"{p}.provenance", "E-ENUM-PROV"):
            info["prov"] = prov
            if prov not in K1_PROVENANCE:
                self.err("E-PROFILE", f"{p}.provenance", f"{prov!r} is not assigned during K1 extraction")
        if info["prov"] is not None and mod_ok and (mod == "unspecified") != (prov == "unstated-clinical"):
            self.err("E-OMISSION", f"{p}.modality",
                     "modality 'unspecified' is used exactly for unstated-clinical (omission) records")
        # conditions
        conds = r.get("conditions", [])
        cmap = {}
        if not isinstance(conds, list):
            self.err("E-TYPE", f"{p}.conditions", "expected a list")
            conds = []
        for j, c in enumerate(conds):
            cp = f"{p}.conditions[{j}]"
            if not self.fields(c, cp, COND_REQ):
                continue
            cid = c.get("id")
            if not isinstance(cid, str):
                self.err("E-TYPE", f"{cp}.id", "expected a string")
                continue
            if not COND_ID.match(cid) or cid in cmap:
                self.err("E-ID", f"{cp}.id", f"invalid or duplicate condition id {cid!r}")
                continue
            entry = {"path": cp, "text": None, "role": None, "scope": None, "temporal": None,
                     "prov": None, "cite": None}
            cmap[cid] = entry
            if self.text(c.get("text"), f"{cp}.text"):
                entry["text"] = norm(c["text"])
            if self.enum(c.get("role"), ROLES, f"{cp}.role"):
                entry["role"] = c["role"]
            if self.enum(c.get("scope"), SCOPES, f"{cp}.scope"):
                entry["scope"] = c["scope"]
            if isinstance(c.get("temporal"), bool):
                entry["temporal"] = c["temporal"]
            else:
                self.err("E-TYPE", f"{cp}.temporal", "expected true or false")
            if self.enum(c.get("provenance"), PROVENANCE, f"{cp}.provenance", "E-ENUM-PROV"):
                entry["prov"] = c["provenance"]
                if c["provenance"] not in K1_PROVENANCE:
                    self.err("E-PROFILE", f"{cp}.provenance",
                             f"{c['provenance']!r} is not assigned during K1 extraction")
            res = self.citation(c.get("source"), f"{cp}.source", src, analyzed)
            if res:
                entry["cite"] = (res[0], res[1])
        info["conds"] = cmap
        # modality cue and its evidence (never a condition)
        cue = r.get("modalityCue")
        ms = None
        if "modalitySource" in r:
            res = self.citation(r["modalitySource"], f"{p}.modalitySource", src, analyzed)
            ms = res[1] if res else None
            if cue is None:
                self.err("E-CUE", f"{p}.modalitySource", "present without a modality cue")
        if "modalityCue" not in r:
            pass  # reported as E-FIELD
        elif cue is None:
            if mod_ok and mod not in NO_CUE_MODALITY:
                self.err("E-CUE", f"{p}.modalityCue", f"modality {mod!r} needs a source cue")
        elif self.text(cue, f"{p}.modalityCue", "E-CUE"):
            if mod_ok and mod in NO_CUE_MODALITY:
                self.err("E-CUE", f"{p}.modalityCue", f"modality {mod!r} takes no cue")
            cue_words = re.findall(r"[a-z]+", cue.lower())
            if self.v3 and mod_ok and cue_words and all(w in NECESSITY_WORDS for w in cue_words):
                self.err("E-CUE", f"{p}.modalityCue",
                         f"{cue!r} is a necessity or condition qualifier, not a modality cue "
                         "(PROTOCOL r3 §4); its condition is a prerequisite or another role")
            rx = cue_re(cue)
            hay = [h for h in (rec_excerpt, ms) if h]
            verified = rec_excerpt is not None and ("modalitySource" not in r or ms is not None)
            if verified and not any(rx.search(h) for h in hay):
                self.err("E-CUE", f"{p}.modalityCue",
                         f"{cue!r} does not occur in the record excerpt or the modalitySource excerpt")
            for cid, e in cmap.items():
                if e["role"] not in (None, "judgment") and e["cite"] and e["cite"][1] \
                        and rx.search(e["cite"][1]):
                    self.err("E-CUECOND", f"{e['path']}.source.excerpt",
                             f"cites the modality cue {cue!r}; cue evidence belongs in modalitySource, "
                             "not in a logical condition")
        # action timing
        if "actionTiming" in r:
            at = r["actionTiming"]
            if self.fields(at, f"{p}.actionTiming", {"text", "source"}):
                self.text(at.get("text"), f"{p}.actionTiming.text")
                self.citation(at.get("source"), f"{p}.actionTiming.source", src, analyzed)
            info["timing"] = True
        # ambiguities and logic
        structural = self.check_ambiguities(r, p, cmap)
        if structural is None:
            if "logic" in r:
                tree, used = self.parse_logic(r["logic"], f"{p}.logic", cmap)
                if tree is not None:
                    if sorted(used) != sorted(cmap):
                        self.err("E-LOGIC", f"{p}.logic", "every condition must be referenced exactly once")
                    else:
                        info["readings"] = [(tree, set(cmap))]
            elif len(cmap) >= 2:
                self.err("E-LOGIC", f"{p}.logic", "required when a record has two or more conditions")
            elif len(conds) == len(cmap):
                info["readings"] = [(None, set(cmap))]
        else:
            if "logic" in r:
                self.err("E-AMBIG", f"{p}.logic",
                         "a record with a structural ambiguity carries its logic per reading only")
            elif structural:
                info["readings"] = structural
        if info["readings"]:
            info["absent"] = any(t is ABSENT for t, _ in info["readings"])
        if self.v3 and info["readings"]:
            self.check_polarity(info["readings"], cmap, mod if mod_ok else None)
        for a in r.get("ambiguities", []) if self.v3 and isinstance(r.get("ambiguities"), list) else []:
            entry = amb_index_entry(a)
            if entry is not None:  # malformed ambiguities are reported by check_ambiguities, never indexed
                info["ambs"].append(entry)
        # patterns
        pats = r.get("patterns", [])
        if self.str_list(pats, f"{p}.patterns") is not None:
            if all(self.enum(x, PATTERNS, f"{p}.patterns[{k}]", "E-ENUM-PATTERN") for k, x in enumerate(pats)):
                info["patterns"] = set(pats)
        if "readingDependentPatterns" in r:
            dp = r["readingDependentPatterns"]
            if self.str_list(dp, f"{p}.readingDependentPatterns", allow_empty=False) is not None:
                if all(self.enum(x, PATTERNS if self.v3 else DERIVED, f"{p}.readingDependentPatterns[{k}]",
                                 "E-ENUM-PATTERN") for k, x in enumerate(dp)):
                    info["dependent"] = set(dp)
        else:
            info["dependent"] = set()
        # r3: analyst-assigned patterns are reading-dependent exactly when the requirement is absent
        # under some reading (it cannot hold in a reading where the requirement does not exist)
        if info["patterns"] is not None and info["dependent"] is not None:
            for x in sorted(info["patterns"] & ANALYST_PATTERNS):
                if info["absent"]:
                    self.err("E-PATTERN", f"{p}.patterns",
                             f"{x!r} cannot be certain: the requirement is absent under a reading "
                             "(readingDependentPatterns)")
            for x in sorted(info["dependent"] & ANALYST_PATTERNS):
                if not info["absent"]:
                    self.err("E-PATTERN", f"{p}.readingDependentPatterns",
                             f"analyst-assigned {x!r} is reading-dependent only when the requirement is "
                             "absent under a reading")
        other = r.get("other")
        if info["patterns"] is not None and "other" in info["patterns"] | (info["dependent"] or set()):
            if not isinstance(other, list) or not other:
                self.err("E-OTHER", f"{p}.other", "pattern 'other' requires at least one described entry")
            else:
                for k, o in enumerate(other):
                    op = f"{p}.other[{k}]"
                    if self.fields(o, op, {"label", "description"}):
                        if not (isinstance(o.get("label"), str) and KEBAB.match(o["label"])):
                            self.err("E-OTHER", f"{op}.label", "expected a kebab-case label")
                        self.text(o.get("description"), f"{op}.description", "E-OTHER")
        elif "other" in r and other is not None:
            self.err("E-OTHER", f"{p}.other", "present without pattern 'other'")
        # relations
        rels = r.get("relations", [])
        if not isinstance(rels, list):
            self.err("E-TYPE", f"{p}.relations", "expected a list")
            rels = []
        seen = set()
        for k, rel in enumerate(rels):
            rp = f"{p}.relations[{k}]"
            if not self.fields(rel, rp, {"type", "target"}, {"note"}):
                continue
            t, tgt = rel.get("type"), rel.get("target")
            t_ok = self.enum(t, RELATIONS, f"{rp}.type")
            if not isinstance(tgt, str):
                self.err("E-TYPE", f"{rp}.target", "expected a record id string")
                continue
            if "note" in rel:
                self.text(rel["note"], f"{rp}.note")
            if tgt not in ids:
                self.err("E-REF", f"{rp}.target", f"unknown record {tgt!r}")
            elif tgt == rid:
                self.err("E-REF", f"{rp}.target", "a record cannot relate to itself")
            if not t_ok:
                continue
            if (t, tgt) in seen:
                self.err("E-REF", rp, "duplicate relation")
            seen.add((t, tgt))
            info["rels"].append((t, tgt, rp))
        # group / notes
        if "group" in r:
            if not isinstance(r["group"], str):
                self.err("E-TYPE", f"{p}.group", "expected a string")
                info["group_bad"] = True
            else:
                info["group"] = r["group"]
        if "notes" in r:
            self.text(r["notes"], f"{p}.notes")
        info["ok"] = not self.shape_errors_since(mark)
        return info

    def check_ambiguities(self, r, p, cmap):
        """Validate `ambiguities`. Returns None when no ambiguity is structural
        (no reading carries logic); else the list of (tree, used ids) per
        reading of the one structural ambiguity ([] when it is invalid)."""
        if "ambiguities" not in r:
            return None
        amb = r["ambiguities"]
        if not isinstance(amb, list) or not amb:
            self.err("E-TYPE", f"{p}.ambiguities", "expected a non-empty list")
            return None
        structural = None
        for k, a in enumerate(amb):
            ap = f"{p}.ambiguities[{k}]"
            if not self.fields(a, ap, {"kind", "description", "readings"}, {"conditions"}):
                continue
            kind_ok = self.enum(a.get("kind"), AMBIGUITY_KINDS, f"{ap}.kind")
            self.text(a.get("description"), f"{ap}.description", "E-AMBIG")
            concerned = []
            if "conditions" in a:
                cl = self.str_list(a["conditions"], f"{ap}.conditions", allow_empty=False)
                for x in cl or []:
                    if x not in cmap:
                        self.err("E-AMBIG", f"{ap}.conditions", f"unknown condition {x!r}")
                    else:
                        concerned.append(x)
            if kind_ok and a["kind"] == "temporal-anchor":
                if not concerned:
                    self.err("E-AMBIG", f"{ap}.conditions",
                             "a temporal-anchor ambiguity names the condition(s) whose anchor is open")
                for x in concerned:
                    e = cmap[x]
                    if e["temporal"] is False:
                        self.err("E-AMBIG", f"{e['path']}.temporal", "an open time anchor is temporal")
                    if e["text"] and e["cite"] and e["cite"][1] and e["text"].lower() != e["cite"][1].lower():
                        self.err("E-AMBIG", f"{e['path']}.text",
                                 "with an open anchor the condition text must equal its excerpt "
                                 "(no reference event may be added)")
            rd = a.get("readings")
            if not isinstance(rd, list) or len(rd) < 2:
                self.err("E-AMBIG", f"{ap}.readings", "expected a list of two or more readings")
                continue
            texts, logics, parsed = [], [], []
            markers_ok = True
            for j, x in enumerate(rd):
                xp = f"{ap}.readings[{j}]"
                if not self.fields(x, xp, {"text"}, {"logic", *EXISTENCE_MARKERS} if self.v3 else {"logic"}):
                    markers_ok = False
                    continue
                if self.text(x.get("text"), f"{xp}.text", "E-AMBIG"):
                    texts.append(norm(x["text"]))
                marks = [m for m in EXISTENCE_MARKERS if m in x] if self.v3 else []
                for m in marks:  # r3 only (r2 rejects the fields above)
                    if not isinstance(x[m], bool):
                        self.err("E-TYPE", f"{xp}.{m}", "expected true")
                        markers_ok = False
                    elif x[m] is not True:
                        self.err("E-AMBIG", f"{xp}.{m}", "takes only the value true; omit it otherwise")
                        markers_ok = False
                if len(marks) + ("logic" in x) > 1:
                    self.err("E-AMBIG", xp, "a reading carries exactly one of logic, unconditional, absent")
                    markers_ok = False
                if marks and "logic" not in x:
                    logics.append(xp)
                    if kind_ok and a["kind"] not in EXISTENCE_KINDS:
                        self.err("E-AMBIG", f"{xp}.{marks[0]}",
                                 f"only {sorted(EXISTENCE_KINDS)} ambiguities may have {marks[0]} readings")
                        markers_ok = False
                    elif marks[0] == "absent":
                        parsed.append((ABSENT, set(), "<absent>"))
                    else:
                        parsed.append((None, set(), "<unconditional>"))
                if "logic" in x:
                    logics.append(xp)
                    tree, used = self.parse_logic(x["logic"], f"{xp}.logic", cmap, subset=True)
                    if tree is not None:
                        parsed.append((tree, set(used), norm(x["logic"])))
            if len(set(texts)) != len(texts):
                self.err("E-AMBIG", f"{ap}.readings", "readings must be distinct")
            if not logics:
                if kind_ok and a["kind"] in STRUCTURAL_KINDS:
                    self.err("E-AMBIG", f"{ap}.readings",
                             f"a {a['kind']!r} ambiguity is structural: every reading carries logic")
                continue
            if len(logics) != len(rd):
                self.err("E-AMBIG", f"{ap}.readings", "in a structural ambiguity every reading carries logic"
                         + (", unconditional or absent" if self.v3 else ""))
                structural = []
                continue
            if not markers_ok or len(parsed) != len(rd):
                structural = []
                continue
            if any(t is ABSENT for t, _, _ in parsed):
                if all(t is ABSENT for t, _, _ in parsed):
                    self.err("E-AMBIG", f"{ap}.readings",
                             "at least one reading must be one under which the requirement exists")
                    structural = []
                    continue
                if r.get("provenance") == "unstated-clinical":
                    self.err("E-AMBIG", f"{ap}.readings",
                             "an omission record never has an absent reading (uncertainty is not omission)")
                    structural = []
                    continue

            if structural is not None:
                self.err("E-AMBIG", ap, "at most one structural ambiguity per record")
                structural = []
                continue
            if len(parsed) != len(rd):
                structural = []
                continue
            if len({x[2] for x in parsed}) != len(parsed):
                self.err("E-AMBIG", f"{ap}.readings", "structural readings must differ in logic")
                structural = []
                continue
            unused = set(cmap) - set().union(*(x[1] for x in parsed))
            if unused:
                self.err("E-LOGIC", f"{ap}.readings", f"conditions used by no reading: {sorted(unused)}")
                structural = []
                continue
            structural = [(t, u) for t, u, _ in parsed]
        return structural

    def check_polarity(self, readings, cmap, modality):
        """r3 (PROTOCOL §6.1): role records force, `not` records absence, and the two
        are independent except where the protocol fixes them: an indication or judgment
        is never negated (absence as a trigger is a negated exclusion), and an exclusion
        is positive only where it makes a prohibition, discouragement or waiver apply."""
        for tree, used in readings:
            if tree is ABSENT:
                continue
            pol = {}

            def walk(n, neg):
                if n[0] == "id":
                    pol.setdefault(n[1], set()).add(neg)
                elif n[0] == "not":
                    walk(n[1], not neg)
                else:
                    for x in n[1]:
                        walk(x, neg)
            if tree is None:
                pol = {c: {False} for c in used}
            else:
                walk(tree, False)
            for cid, negs in sorted(pol.items()):
                e = cmap.get(cid)
                if e is None or e["role"] is None:
                    continue
                if True in negs and e["role"] in ("indication", "judgment"):
                    self.err("E-POLARITY", f"{e['path']}.role",
                             f"a negated {e['role']} (absence as a trigger is a negated exclusion; "
                             "absence as a necessary condition is a negated prerequisite)")
                if False in negs and e["role"] == "exclusion" and modality is not None \
                        and modality not in POSITIVE_EXCLUSION_MODALITY:
                    self.err("E-POLARITY", f"{e['path']}.role",
                             f"a positive exclusion in a {modality!r} record (an exclusion is negated unless "
                             "it makes a prohibition, discouragement or waiver apply)")

    def parse_logic(self, expr, p, cmap, subset=False):
        """Returns (tree, used ids) or (None, []). Every referenced id must
        exist and appear at most once."""
        if not isinstance(expr, str):
            self.err("E-TYPE", p, "expected a string")
            return None, []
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
                if peek() != ")":
                    raise ValueError("expected ')'")
                take()
                return e
            if t is not None and COND_ID.match(t):
                take()
                used.append(t)
                return ("id", t)
            raise ValueError(f"unexpected token {t!r}")
        try:
            tree = chain("or", lambda: chain("and", factor))
            if peek() is not None:
                raise ValueError(f"unexpected token {peek()!r}")
        except ValueError as e:
            self.err("E-LOGIC", p, f"cannot parse: {e}")
            return None, []
        bad = False
        for cid in sorted(set(used) - set(cmap)):
            self.err("E-LOGIC", p, f"unknown condition {cid!r}")
            bad = True
        if len(set(used)) != len(used):
            self.err("E-LOGIC", p, "a condition may be referenced at most once")
            bad = True
        return (None, []) if bad else (tree, used)

    # -- cross-record checks --------------------------------------------------
    def check_cross(self, infos, ids, p, segments, groups, analyzed):
        # source order: start lines non-decreasing; ids increasing
        prev = 0
        for i, info in enumerate(infos):
            st = info["start"]
            if st is None:
                continue
            if st < prev:
                self.err("E-ID", f"{p}.requirements[{i}]", "records must follow source order")
            prev = max(prev, st)
        keys = [id_key(x) for x in ids if re.fullmatch(rf"[A-Z0-9]+-R{REC_NUM}", x)]
        if keys != sorted(keys):
            self.err("E-ID", f"{p}.requirements", "ids must increase in file order")
        # analyzed segments must each start at least one record
        for i, disp, (a, b) in segments:
            if disp == "analyzed" and not any(x["start"] is not None and a <= x["start"] <= b for x in infos):
                self.err("E-COVER", f"{p}.coverage[{i}]", "analyzed segment yields no record")
        # restates integrity (needs every record's relations)
        restating = {x["id"] for x in infos if x["id"] and any(t == "restates" for t, _, _ in x["rels"])}
        for info in infos:
            for t, tgt, rp in info["rels"]:
                if t == "restates" and tgt in ids and tgt != info["id"] and info["id"] in ids:
                    if ids[tgt] > ids[info["id"]]:
                        self.err("E-REF", f"{rp}.target", "restates must point to an earlier record")
                    elif tgt in restating:
                        self.err("E-REF", f"{rp}.target", "restates must point to a first occurrence")
        # r3: a record absent under some reading has no recorded relations, and none targets it
        # (a relation would assert both endpoints; PROTOCOL r3 §9 describes such links instead)
        absent_ids = {x["id"] for x in infos if x["absent"] and x["id"]}
        for info in infos:
            for t, tgt, rp in info["rels"]:
                if info["absent"]:
                    self.err("E-REF", rp, "a record absent under some reading carries no relations "
                             "(describe the link in its ambiguity)")
                elif tgt in absent_ids:
                    self.err("E-REF", f"{rp}.target", f"{tgt} is absent under some reading; "
                             "describe the link in that record's ambiguity")
        # groups: declared, two or more members, contiguous, shared conditions
        members = {}
        bad_group_value = any(info["group_bad"] for info in infos)
        for info in infos:
            g = info["group"]
            if g is None:
                continue
            if g not in groups:
                self.err("E-GROUP", f"{info['path']}.group", f"group {g!r} is not declared (or its declaration is invalid)")
                continue
            members.setdefault(g, []).append(info)
        for g, shared in sorted(groups.items()):
            ms = members.get(g, [])
            if len(ms) < 2:
                if not bad_group_value:
                    self.err("E-GROUP", g, "a group needs two or more records")
                continue
            rngs = sorted(m["cite"][0] for m in ms if m["cite"])
            hi = rngs[0][1] if rngs else 0
            for a, b in rngs[1:]:
                if a > hi + 1 and any(n in analyzed for n in range(hi + 1, a)):
                    self.err("E-GROUP", g, "member citations are not one contiguous block")
                    break
                hi = max(hi, b)
            for m in ms:
                if not m["ok"] or m["prov"] == "unstated-clinical":
                    continue  # omission records describe a gap and carry no guard
                for (lines, ex) in shared:
                    hits = [cid for cid, e in m["conds"].items() if e["cite"] == (lines, ex)]
                    if not hits:
                        self.err("E-GROUP", f"{m['path']}.conditions",
                                 f"{g} shared condition {list(lines)} {ex!r} is missing")
                    elif m["readings"] and not all(any(h in used for h in hits) for t, used in m["readings"]
                                                   if t is not ABSENT):
                        self.err("E-GROUP", f"{m['path']}.ambiguities",
                                 f"{g} shared condition {list(lines)} {ex!r} is absent from a reading"
                                 + (" in which the requirement exists" if m["absent"] else ""))
            # r3: when any member marks an open construct, every member carrying it (same kind
            # and normalized description) lists the same readings in the same order. The whole
            # matching set is collected first, so the result does not depend on member order.
            sets = {}
            for m in ms:
                for kind, desc, texts, marked in m["ambs"]:
                    sets.setdefault((kind, desc), []).append((m["path"], texts, marked))
            for entries in sets.values():
                marked = [texts for _, texts, mk in entries if mk]
                if not marked:
                    continue
                # canonical reference: the reading list most marked members carry, ties broken by
                # value (never by position), so diagnostics do not depend on member order
                top = max(marked.count(t) for t in marked)
                ref = min(t for t in marked if marked.count(t) == top)
                split = len(set(marked)) > 1
                for path, texts, _ in entries:
                    if texts != ref:
                        self.err("E-AMBIG", f"{path}.ambiguities",
                                 f"{g}: same open construct (same kind and description) as a member with an absent "
                                 f"or unconditional reading, but different readings or reading order; expected "
                                 f"{list(ref)}" + (" (marked members disagree)" if split else ""))
        # duplicate citations only within one group
        cites = {}
        for i, info in enumerate(infos):
            if not info["cite"]:
                continue
            key = info["cite"]
            if key in cites:
                j = cites[key]
                if info["group"] is None or infos[j]["group"] != info["group"]:
                    self.err("E-DUPCITE", f"{p}.requirements[{i}]",
                             f"same citation as requirements[{j}] without a shared group")
            else:
                cites[key] = i
        # pattern derivation, on shape-valid records only
        part = {"alternative-to": set(), "conflicts-with": set(), "shares-evidence-with": set()}
        src_of = {"depends-on": set(), "follows": set()}
        for info in infos:
            for t, tgt, _ in info["rels"]:
                if t in part:
                    part[t].update({info["id"], tgt})
                if t in src_of:
                    src_of[t].add(info["id"])
        counts = {}
        for info in infos:
            counts[info["id"]] = counts.get(info["id"], 0) + 1
        for i, info in enumerate(infos):
            if not info["ok"] or info["readings"] is None or info["patterns"] is None \
                    or info["dependent"] is None or counts[info["id"]] > 1 \
                    or any(e["role"] is None or e["temporal"] is None or e["scope"] is None
                           or e["prov"] is None for e in info["conds"].values()):
                continue  # invalid structure is already reported; derivation would only cascade
            per = [set() if tree is ABSENT else self.derive(info, tree, used, part, src_of)
                   for tree, used in info["readings"]]
            certain = set.intersection(*per)
            possible = set.union(*per) - certain
            pp = f"{p}.requirements[{i}]"
            have = info["patterns"] & DERIVED
            for x in sorted(certain - have):
                self.err("E-PATTERN", f"{pp}.patterns", f"structure requires {x!r}")
            for x in sorted(have - certain):
                where = "holds only under some readings (readingDependentPatterns)" if x in possible \
                    else "is not supported by the structure"
                self.err("E-PATTERN", f"{pp}.patterns", f"{x!r} {where}")
            for x in sorted(possible - info["dependent"]):
                self.err("E-PATTERN", f"{pp}.readingDependentPatterns", f"readings make {x!r} reading-dependent")
            for x in sorted((info["dependent"] & DERIVED) - possible):
                self.err("E-PATTERN", f"{pp}.readingDependentPatterns", f"{x!r} does not depend on a reading")

    @staticmethod
    def derive(info, tree, used, part, src_of):
        conds = [e for cid, e in info["conds"].items() if cid in used]
        roles = {e["role"] for e in conds}
        out = set()
        for role, pat in (("exclusion", "exclusions-contraindications"),
                          ("prerequisite", "required-prerequisites"),
                          ("earlier-action", "completion-of-earlier-actions"),
                          ("judgment", "provider-judgment")):
            if role in roles:
                out.add(pat)
        if any(e["temporal"] for e in conds) or info["timing"]:
            out.add("temporal-conditions")
        if len({e["scope"] for e in conds} - {"unspecified"}) >= 2:
            out.add("mixed-evidence-scope")
        if info["prov"] == "unstated-clinical" or any(e["prov"] == "unstated-clinical" for e in conds):
            out.add("missing-source-information")
        rid = info["id"]
        for rel, pat in (("alternative-to", "alternative-recommendations"),
                         ("conflicts-with", "conflicting-recommendations"),
                         ("shares-evidence-with", "shared-evidence")):
            if rid in part[rel]:
                out.add(pat)
        if rid in src_of["depends-on"]:
            out.add("dependent-decisions")
        if rid in src_of["follows"]:
            out.add("conditional-follow-up")
        role = {cid: e["role"] for cid, e in info["conds"].items()}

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


# ---------------------------------------------------------------------------
# Self-test: a synthetic corpus, positive controls and one or more negative
# controls per claimed invariant. Every control runs through the command-line
# entry point in a subprocess: it must exit with the expected status, print a
# RESULT line, print no traceback and report exactly the intended codes (and,
# where given, exactly the intended code/path pairs).
# ---------------------------------------------------------------------------
DEMO_LINES = [
    "﻿Demo Care Plan",                                   # 1  title
    "Background",                                            # 2
    "Condition X affects many people.",                      # 3
    "Screening",                                             # 4  organizational heading
    "All patients should be screened at 10 weeks.",          # 5
    "If positive, give drug A or drug B.",                   # 6
    "\tColumn",                                              # 7  flattened table
    "\tYes",                                                 # 8
    "Unless allergic, drug A is preferred.",                 # 9
    "Contraindications to drugs:",                           # 10 heading: modality only
    "* Drug B: kidney disease or liver disease",             # 11 explicit disjunction
    "At delivery:",                                          # 12 heading: applicability only
    "Give drug C if fever and rash are both present.",       # 13 explicit conjunction, explicit anchor
    "Rash Requiring Review",                                 # 14 heading: modality and applicability
    "Review signs include: cough, wheeze.",                  # 15 enumeration without connective
    "Drug D is reserved for allergy and intolerance.",       # 16 unresolved and/either
    "Recheck on return >2 weeks later.",                     # 17 open time anchor
    "Recheck 4 hours after drug C. Repeat it 2 hours later.",  # 18 explicit / interpreted anchor
    "Patients with risk factors need the following:",        # 19 lead-in: shared condition + cue
    "* Counseling",                                          # 20
    "* Leaflet",                                             # 21
    "Other notes",                                           # 22 organizational heading
    "If negative, give drug E; otherwise give drug F with a leaflet if pregnant.",  # 23
]
DEMO = "\r\n".join(DEMO_LINES)
DESIGN = "Design notes\nA discussion.\n"
DOC_NAME = "doc.json"
DP = DOC_NAME + ".requirements"

# --- r3 fixture: neutral necessary-condition and existence examples (artifacts/K1a/r3-expectations.md §3)
DEMO3_LINES = [
    "Demo Restrictions Plan",                    # 1  title
    "Restrictions",                              # 2  organizational heading
    "Perform A only if X is present.",           # 3  E1 positive prerequisite
    "If X is present, perform A.",               # 4  E2 positive trigger
    "A is permitted if X is present.",           # 5  E3 permission, trigger
    "Perform A only if X is absent.",            # 6  E4 negated prerequisite
    "If X is absent, perform A.",                # 7  E5 negated trigger (exclusion)
    "A is permitted if X is absent.",            # 8  E6 permission, negated exclusion
    "Do not perform A if X is present.",         # 9  E7 prohibition
    "Avoid A when X is present.",                # 10 F  discouragement
    "If Y, perform A only if X.",                # 11 C1
    "If Y, perform A only if no X.",             # 12 C2
    "If Y or Z, perform A only if X.",           # 13 C3
    "Perform A only if both X and Y.",           # 14 C4
    "Perform A only if either X or Y.",          # 15 C5
    "A is acceptable only if no X.",             # 16 C6 permission with negated prerequisite
    "Perform A only if X, unless W.",            # 17 C7 prerequisite and exclusion
    "Group G:",                                  # 18 lead-in supplying a condition
    "Avoid A and B (use only if no X).",         # 19 G  open qualifier carrying an action
    "Doses",                                     # 20 organizational heading
    "Give drug P and drug Q (record the dose and the time).",  # 21 D unconditional actions
    "Perform A and B only if X.",                # 22 S  necessary condition in one reading
]
DOC3_NAME = "doc3.json"
DP3 = DOC3_NAME + ".requirements"


def _demo3_doc(sha):
    src = {"file": "demo3.txt", "sha256": sha["demo3.txt"]}

    def cite(lines, ex):
        return {"lines": lines, "excerpt": ex}

    def cond(cid, text, role, line, ex):
        return {"id": cid, "text": text, "role": role, "scope": "unspecified", "temporal": False,
                "provenance": "explicit", "source": cite([line, line], ex)}

    def rec(n, sec, line, ex, statement, modality, cue, conds, patterns, **kw):
        r = {"id": f"NEU-R{n:03d}", "section": {"line": sec, "heading": DEMO3_LINES[sec - 1]},
             "source": dict(src, lines=[line, line], excerpt=ex), "statement": statement,
             "modality": modality, "modalityCue": cue, "provenance": "explicit",
             "conditions": conds, "patterns": patterns, "relations": []}
        r.update(kw)
        return r
    X = lambda cid, role, line, ex: cond(cid, "X present", role, line, ex)
    PR, CA, EX, MI = "required-prerequisites", "conjunctions-alternatives", "exclusions-contraindications", \
        "multiple-indications"
    L = DEMO3_LINES
    g = lambda cid: cond(cid, "group G", "indication", 18, "Group G")
    scope19 = "'(use only if no X)' follows the last of two agents; it may govern A and B or B only."
    scope21 = "'(record the dose and the time)' follows drug Q; it may govern P and Q or Q only."
    scope22 = "'only if X' follows 'A and B'; it may govern A and B or B only."
    return {
        "schema": SCHEMA3, "protocol": "PROTOCOL.md r3 (self-test)", "idPrefix": "NEU", "source": src,
        "coverage": [{"lines": [1, 1], "disposition": "excluded", "reason": "title-metadata", "note": "title"},
                     {"lines": [2, 22], "disposition": "analyzed"}],
        "groups": [{"id": "NEU-G01", "shared": [cite([18, 18], "Group G")]},
                   {"id": "NEU-G02", "shared": []}, {"id": "NEU-G03", "shared": []}],
        "requirements": [
            rec(1, 2, 3, L[2], "Perform A only if X is present.", "instructed", None,
                [X("c1", "prerequisite", 3, "X is present")], [PR]),
            rec(2, 2, 4, L[3], "If X is present, perform A.", "instructed", None,
                [X("c1", "indication", 4, "If X is present")], []),
            rec(3, 2, 5, L[4], "A is permitted if X is present.", "permitted", "permitted",
                [X("c1", "indication", 5, "if X is present")], []),
            rec(4, 2, 6, L[5], "Perform A only if X is absent.", "instructed", None,
                [X("c1", "prerequisite", 6, "X is absent")], [PR], logic="not c1"),
            rec(5, 2, 7, L[6], "If X is absent, perform A.", "instructed", None,
                [X("c1", "exclusion", 7, "If X is absent")], [EX], logic="not c1"),
            rec(6, 2, 8, L[7], "A is permitted if X is absent.", "permitted", "permitted",
                [X("c1", "exclusion", 8, "if X is absent")], [EX], logic="not c1"),
            rec(7, 2, 9, L[8], "Do not perform A if X is present.", "prohibited", "Do not",
                [X("c1", "exclusion", 9, "if X is present")], [EX]),
            rec(8, 2, 10, L[9], "Avoid A when X is present.", "discouraged", "Avoid",
                [X("c1", "exclusion", 10, "when X is present")], [EX]),
            rec(9, 2, 11, L[10], "If Y, perform A only if X.", "instructed", None,
                [cond("c1", "Y", "indication", 11, "If Y"), X("c2", "prerequisite", 11, "only if X")],
                [CA, PR], logic="c1 and c2"),
            rec(10, 2, 12, L[11], "If Y, perform A only if no X.", "instructed", None,
                [cond("c1", "Y", "indication", 12, "If Y"), X("c2", "prerequisite", 12, "no X")],
                [CA, PR], logic="c1 and not c2"),
            rec(11, 2, 13, L[12], "If Y or Z, perform A only if X.", "instructed", None,
                [cond("c1", "Y", "indication", 13, "If Y"), cond("c2", "Z", "indication", 13, "Z"),
                 X("c3", "prerequisite", 13, "only if X")], [CA, MI, PR], logic="(c1 or c2) and c3"),
            rec(12, 2, 14, L[13], "Perform A only if both X and Y.", "instructed", None,
                [X("c1", "prerequisite", 14, "X"), cond("c2", "Y", "prerequisite", 14, "Y")],
                [CA, PR], logic="c1 and c2"),
            rec(13, 2, 15, L[14], "Perform A only if either X or Y.", "instructed", None,
                [X("c1", "prerequisite", 15, "X"), cond("c2", "Y", "prerequisite", 15, "Y")],
                [CA, PR], logic="c1 or c2"),
            rec(14, 2, 16, L[15], "A is acceptable only if no X.", "permitted", "acceptable",
                [X("c1", "prerequisite", 16, "no X")], [PR], logic="not c1"),
            rec(15, 2, 17, L[16], "Perform A only if X, unless W.", "instructed", None,
                [X("c1", "prerequisite", 17, "only if X"), cond("c2", "W", "exclusion", 17, "unless W")],
                [CA, EX, PR], logic="c1 and not c2"),
            rec(16, 18, 19, L[18], "Group G: avoid A.", "discouraged", "Avoid", [g("c1")], [], group="NEU-G01"),
            rec(17, 18, 19, L[18], "Group G: avoid B.", "discouraged", "Avoid", [g("c1")], [], group="NEU-G01"),
            rec(18, 18, 19, L[18], "Group G: use B only if no X.", "instructed", None,
                [g("c1"), X("c2", "prerequisite", 19, "no X")], [CA, PR], logic="c1 and not c2", group="NEU-G01"),
            rec(19, 18, 19, L[18], "Group G: use of A under '(use only if no X)', whose scope is open.",
                "instructed", None, [g("c1"), X("c2", "prerequisite", 19, "no X")], [],
                readingDependentPatterns=[CA, PR], group="NEU-G01",
                ambiguities=[{"kind": "qualifier-scope", "description": scope19, "readings": [
                    {"text": "the parenthetical governs A and B", "logic": "c1 and not c2"},
                    {"text": "the parenthetical governs B only", "absent": True}]}]),
            rec(20, 20, 21, "Give drug P", "Give drug P.", "instructed", None, [], [], group="NEU-G02"),
            rec(21, 20, 21, "drug Q", "Give drug Q.", "instructed", None, [], [], group="NEU-G02"),
        ] + [
            rec(n, 20, 21, "(record the dose and the time)", st, "instructed", None, [], [], group="NEU-G02", **kw)
            for n, st, kw in (
                (22, "Record the dose of drug Q.", {}),
                (23, "Record the time of drug Q.", {}),
                (24, "Record the dose of drug P, if the parenthetical governs P.", {"ambiguities": [
                    {"kind": "qualifier-scope", "description": scope21, "readings": [
                        {"text": "it governs P and Q", "unconditional": True},
                        {"text": "it governs Q only", "absent": True}]}]}),
                (25, "Record the time of drug P, if the parenthetical governs P.", {"ambiguities": [
                    {"kind": "qualifier-scope", "description": scope21, "readings": [
                        {"text": "it governs P and Q", "unconditional": True},
                        {"text": "it governs Q only", "absent": True}]}]}))
        ] + [
            rec(26, 20, 22, L[21], "Perform A; whether 'only if X' governs A is open.", "instructed", None,
                [X("c1", "prerequisite", 22, "only if X")], [], readingDependentPatterns=[PR], group="NEU-G03",
                ambiguities=[{"kind": "qualifier-scope", "description": scope22, "readings": [
                    {"text": "it governs A and B", "logic": "c1"},
                    {"text": "it governs B only", "unconditional": True}]}]),
            rec(27, 20, 22, L[21], "Perform B only if X.", "instructed", None,
                [X("c1", "prerequisite", 22, "only if X")], [PR], group="NEU-G03"),
        ]}



def _demo_corpus(root):
    (root / "demo.txt").write_bytes(DEMO.encode("utf-8"))
    (root / "design.txt").write_bytes(DESIGN.encode("utf-8"))
    (root / "demo3.txt").write_bytes("\n".join(DEMO3_LINES).encode("utf-8") + b"\n")
    sha = {n: hashlib.sha256((root / n).read_bytes()).hexdigest() for n in ("demo.txt", "design.txt", "demo3.txt")}
    (root / "manifest.json").write_text(json.dumps({"files": [
        {"file": n, "sha256": h} for n, h in sha.items()]}))
    (root / "class.json").write_text(json.dumps({"schema": CLASS_SCHEMA, "files": [
        {"file": "demo.txt", "sha256": sha["demo.txt"], "class": "care-plan source",
         "reason": "titled a care plan", "evidence": [{"lines": [1, 1], "excerpt": "Demo Care Plan"}]},
        {"file": "design.txt", "sha256": sha["design.txt"], "class": "design discussion",
         "reason": "titled design notes", "evidence": [{"lines": [1, 1], "excerpt": "Design notes"}]},
        {"file": "demo3.txt", "sha256": sha["demo3.txt"], "class": "care-plan source",
         "reason": "titled a plan", "evidence": [{"lines": [1, 1], "excerpt": "Demo Restrictions Plan"}]}]}))
    return sha


def _demo_doc(sha):
    src = {"file": "demo.txt", "sha256": sha["demo.txt"]}

    def cite(lines, ex):
        return {"lines": lines, "excerpt": ex}

    def cond(cid, text, role, lines, ex, temporal=False, scope="unspecified", prov="explicit"):
        return {"id": cid, "text": text, "role": role, "scope": scope, "temporal": temporal,
                "provenance": prov, "source": cite(lines, ex)}

    def rec(n, sec, lines, ex, statement, modality, cue, conds, patterns, relations=(), **kw):
        r = {"id": f"DEMO-R{n:03d}", "section": {"line": sec, "heading": norm(DEMO_LINES[sec - 1].lstrip("﻿"))},
             "source": dict(src, lines=lines, excerpt=ex), "statement": statement,
             "modality": modality, "modalityCue": cue, "provenance": kw.pop("prov", "explicit"),
             "conditions": conds, "patterns": patterns, "relations": list(relations)}
        r.update(kw)
        return r

    heading_c = lambda cid: cond(cid, "at delivery", "indication", [12, 12], "At delivery:", True, "point-of-care")
    return {
        "schema": SCHEMA, "protocol": "PROTOCOL.md (self-test)", "idPrefix": "DEMO", "source": src,
        "coverage": [
            {"lines": [1, 3], "disposition": "excluded", "reason": "background", "note": "title and background"},
            {"lines": [4, 23], "disposition": "analyzed"}],
        "groups": [
            {"id": "DEMO-G01", "shared": [cite([6, 6], "If positive")], "note": "two alternative drugs"},
            {"id": "DEMO-G02", "shared": [cite([19, 19], "Patients with risk factors")]},
            {"id": "DEMO-G03", "shared": [cite([23, 23], "otherwise")], "note": "split of the otherwise branch"}],
        "requirements": [
            rec(1, 4, [5, 5], "All patients should be screened at 10 weeks.", "Screen all patients at 10 weeks.",
                "recommended", "should",
                [cond("c1", "10 weeks", "indication", [5, 5], "at 10 weeks", True, "current-episode")],
                ["temporal-conditions"]),
            rec(2, 4, [6, 6], "If positive, give drug A", "If screen positive, give drug A.", "instructed", None,
                [cond("c1", "screen positive", "indication", [6, 6], "If positive")],
                ["conditional-follow-up", "alternative-recommendations"],
                [{"type": "follows", "target": "DEMO-R001"}], group="DEMO-G01"),
            rec(3, 4, [6, 6], "or drug B.", "Alternatively give drug B.", "instructed", None,
                [cond("c1", "screen positive", "indication", [6, 6], "If positive")],
                ["conditional-follow-up", "alternative-recommendations"],
                [{"type": "follows", "target": "DEMO-R001"}, {"type": "alternative-to", "target": "DEMO-R002"}],
                group="DEMO-G01"),
            rec(4, 4, [7, 9], "Column Yes Unless allergic, drug A is preferred.", "Drug A preferred unless allergic.",
                "recommended", "preferred",
                [cond("c1", "allergic", "exclusion", [9, 9], "Unless allergic"),
                 cond("c2", "screen positive (by position)", "indication", [6, 6], "If positive", prov="interpretation")],
                ["exclusions-contraindications", "conjunctions-alternatives", "other"],
                [{"type": "refines", "target": "DEMO-R002"}], logic="c2 and not c1",
                other=[{"label": "demo-label", "description": "self-test use of other"}],
                ambiguities=[{"kind": "reference", "description": "scope of preference",
                              "readings": [{"text": "for all"}, {"text": "for positives"}]}]),
            # heading establishes modality only: cue evidence, no condition
            rec(5, 10, [11, 11], "Drug B: kidney disease or liver disease", "Drug B is contraindicated in kidney or liver disease.",
                "prohibited", "Contraindications",
                [cond("c1", "kidney disease", "exclusion", [11, 11], "kidney disease"),
                 cond("c2", "liver disease", "exclusion", [11, 11], "liver disease")],
                ["exclusions-contraindications", "conjunctions-alternatives"],
                [{"type": "exception-to", "target": "DEMO-R003"}], logic="c1 or c2",
                modalitySource=cite([10, 10], "Contraindications to drugs:")),
            # heading establishes applicability only; explicit conjunction; explicit time anchor
            rec(6, 12, [13, 13], "Give drug C if fever and rash are both present.", "At delivery, give drug C if fever and rash.",
                "instructed", None,
                [heading_c("c1"), cond("c2", "fever", "indication", [13, 13], "fever"),
                 cond("c3", "rash", "indication", [13, 13], "rash are both present")],
                ["conjunctions-alternatives", "temporal-conditions"], logic="c1 and c2 and c3"),
            # heading establishes modality and applicability; enumeration without connective:
            # the readings give different patterns
            rec(7, 14, [15, 15], "Review signs include: cough, wheeze.", "Rash with the listed signs requires review.",
                "required", "Requiring",
                [cond("c1", "rash", "indication", [14, 14], "Rash"),
                 cond("c2", "cough", "indication", [15, 15], "cough"),
                 cond("c3", "wheeze", "indication", [15, 15], "wheeze")],
                ["conjunctions-alternatives"], readingDependentPatterns=["multiple-indications"],
                modalitySource=cite([14, 14], "Rash Requiring Review"),
                ambiguities=[{"kind": "enumeration", "description": "list without a stated connective",
                              "readings": [{"text": "any listed sign", "logic": "c1 and (c2 or c3)"},
                                           {"text": "all listed signs", "logic": "c1 and c2 and c3"}]}]),
            # unresolved conjunction vs disjunction: the readings share their patterns
            rec(8, 14, [16, 16], "Drug D is reserved for allergy and intolerance.", "Drug D is reserved for allergy and intolerance.",
                "recommended", "reserved for",
                [cond("c1", "allergy", "prerequisite", [16, 16], "allergy"),
                 cond("c2", "intolerance", "prerequisite", [16, 16], "intolerance")],
                ["required-prerequisites", "conjunctions-alternatives"],
                ambiguities=[{"kind": "connective", "description": "both or either",
                              "readings": [{"text": "both", "logic": "c1 and c2"},
                                           {"text": "either", "logic": "c1 or c2"}]}]),
            # time anchor requiring interpretation, left open
            rec(9, 14, [17, 17], "Recheck on return >2 weeks later.", "Recheck on return more than 2 weeks later.",
                "instructed", None,
                [cond("c1", "on return >2 weeks later", "indication", [17, 17], "on return >2 weeks later", True)],
                ["temporal-conditions"],
                ambiguities=[{"kind": "temporal-anchor", "description": "later than which event is not stated",
                              "conditions": ["c1"],
                              "readings": [{"text": "after the screen"}, {"text": "after the review"}]}]),
            # explicit time anchor
            rec(10, 14, [18, 18], "Recheck 4 hours after drug C.", "Recheck 4 hours after drug C.", "instructed", None,
                [cond("c1", "4 hours after drug C", "earlier-action", [18, 18], "4 hours after drug C", True)],
                ["completion-of-earlier-actions", "temporal-conditions"]),
            # time anchor settled by an interpretation (one reading, labelled)
            rec(11, 14, [18, 18], "Repeat it 2 hours later.", "Repeat the recheck 2 hours after it.", "instructed", None,
                [cond("c1", "2 hours after the recheck", "earlier-action", [18, 18], "2 hours later", True,
                      prov="interpretation")],
                ["completion-of-earlier-actions", "temporal-conditions"]),
            # lead-in supplies a shared condition and the cue
            rec(12, 14, [20, 20], "* Counseling", "Patients with risk factors need counseling.", "required", "need",
                [cond("c1", "risk factors", "indication", [19, 19], "Patients with risk factors")], [],
                group="DEMO-G02", modalitySource=cite([19, 19], "need the following:")),
            rec(13, 14, [21, 21], "* Leaflet", "Patients with risk factors need a leaflet.", "required", "need",
                [cond("c1", "risk factors", "indication", [19, 19], "Patients with risk factors")], [],
                group="DEMO-G02", modalitySource=cite([19, 19], "need the following:")),
            # one instruction split: the otherwise branch is kept on both parts;
            # the trailing qualifier's scope stays open on the first part
            rec(14, 22, [23, 23], "If negative, give drug E", "If negative, give drug E.", "instructed", None,
                [cond("c1", "negative", "indication", [23, 23], "If negative")], []),
            rec(15, 22, [23, 23], "otherwise give drug F with a leaflet if pregnant.", "Otherwise give drug F.",
                "instructed", None,
                [cond("c1", "negative", "exclusion", [23, 23], "otherwise", prov="interpretation"),
                 cond("c2", "pregnant", "indication", [23, 23], "if pregnant")],
                ["exclusions-contraindications"], group="DEMO-G03",
                readingDependentPatterns=["conjunctions-alternatives"],
                ambiguities=[{"kind": "qualifier-scope", "description": "'if pregnant' may govern the drug or only the leaflet",
                              "readings": [{"text": "leaflet only", "logic": "not c1"},
                                           {"text": "drug and leaflet", "logic": "not c1 and c2"}]}]),
            rec(16, 22, [23, 23], "otherwise give drug F with a leaflet if pregnant.", "Otherwise, if pregnant, give a leaflet.",
                "instructed", None,
                [cond("c1", "negative", "exclusion", [23, 23], "otherwise", prov="interpretation"),
                 cond("c2", "pregnant", "indication", [23, 23], "if pregnant")],
                ["exclusions-contraindications", "conjunctions-alternatives"], group="DEMO-G03", logic="not c1 and c2"),
        ]}


def _mutations():
    """(name, invariant, expected codes, expected (code, path) pairs or None, mutate(doc, sha, root))."""
    R = "requirements"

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

    def r0(field):
        return f"{DP}[0].{field}"

    return [
        # --- citations, hashes, sources (r1 controls, intent unchanged) ---
        ("wrong hash (record)", "hash equality", {"E-HASH"}, None, setp(["source", "sha256"], "0" * 64)),
        ("source changed on disk", "hash equality with actual file", {"E-HASH"}, None, tamper_source),
        ("consistent wrong hash in document and records", "document hash equals manifest", {"E-HASH"}, None,
         lambda d, sha, root: [x.update(sha256="1" * 64) for x in [d["source"]] + [r["source"] for r in d[R]]]),
        ("out-of-range lines", "line range within file", {"E-RANGE"}, None, setp([R, 0, "source", "lines"], [5, 99])),
        ("reversed range", "first <= last", {"E-RANGE"}, None, setp([R, 0, "source", "lines"], [5, 4])),
        ("excerpt not at lines", "excerpt within cited lines", {"E-EXCERPT"}, None,
         setp([R, 0, "source", "lines"], [6, 6])),
        ("range wider than excerpt", "excerpt touches first and last line", {"E-EXCERPT"}, None,
         setp([R, 0, "source", "lines"], [5, 6])),
        ("empty excerpt", "non-blank excerpt", {"E-EMPTY"}, None, setp([R, 0, "source", "excerpt"], "  ")),
        ("unknown pattern", "known pattern values", {"E-ENUM-PATTERN"}, None,
         setp([R, 0, "patterns"], ["temporal-conditions", "timing"])),
        ("missing provenance class", "required fields", {"E-FIELD"}, None, delp([R, 0, "provenance"])),
        ("missing modality cue field", "required fields", {"E-FIELD"}, {("E-FIELD", r0("modalityCue"))},
         delp([R, 0, "modalityCue"])),
        ("unknown provenance class", "known provenance classes", {"E-ENUM-PROV"}, None,
         setp([R, 0, "provenance"], "inferred")),
        ("implementation-limitation in K1", "K1 provenance profile", {"E-PROFILE"}, None,
         setp([R, 0, "conditions", 0, "provenance"], "implementation-limitation")),
        ("unknown field", "no unknown fields", {"E-FIELD"}, None, setp([R, 0, "provenence"], "explicit")),
        ("wrong type", "field types", {"E-TYPE"}, None, setp([R, 0, "conditions", 0, "temporal"], "yes")),
        ("blank statement", "non-blank text", {"E-EMPTY"}, None, setp([R, 0, "statement"], "")),
        ("unknown modality", "known enums", {"E-ENUM"}, None, setp([R, 0, "modality"], "advised")),
        ("design discussion as source", "care-plan sources only", {"E-SOURCE"}, None,
         lambda d, sha, root: d["source"].update(file="design.txt", sha256=sha["design.txt"])),
        ("file not in manifest", "valid source reference", {"E-SOURCE"}, None,
         setp(["source", "file"], "missing.txt")),
        ("record file differs from document", "record source reference", {"E-SOURCE"},
         {("E-SOURCE", f"{DP}[0].source.file")}, setp([R, 0, "source", "file"], "design.txt")),
        ("nested citation names another file", "nested citations are {lines, excerpt}", {"E-FIELD"},
         {("E-FIELD", f"{DP}[0].conditions[0].source.file")},
         setp([R, 0, "conditions", 0, "source", "file"], "design.txt")),
        ("schema version", "schema id", {"E-SCHEMA"}, None, setp(["schema"], "k1-records/1")),
        ("duplicate id", "id uniqueness", {"E-ID"}, None, setp([R, 3, "id"], "DEMO-R003")),
        ("out-of-order ids", "ids follow source order", {"E-ID"}, None,
         lambda d, sha, root: d[R].insert(0, d[R].pop(1))),
        ("unknown relation target", "reference integrity", {"E-REF"}, None,
         setp([R, 1, "relations", 0, "target"], "DEMO-R999")),
        ("restates a later record", "restates points backwards", {"E-REF", "E-PATTERN"}, None,
         setp([R, 1, "relations", 0], {"type": "restates", "target": "DEMO-R004"})),
        ("logic references unknown condition", "logic integrity", {"E-LOGIC"}, None,
         setp([R, 3, "logic"], "c2 and not c9")),
        ("missing logic", "logic required for 2+ conditions", {"E-LOGIC"}, None, delp([R, 3, "logic"])),
        ("pattern not supported", "pattern derivation", {"E-PATTERN"}, None,
         setp([R, 0, "patterns"], ["temporal-conditions", "provider-judgment"])),
        ("derived pattern missing", "pattern derivation", {"E-PATTERN"}, None,
         setp([R, 3, "patterns"], ["conjunctions-alternatives", "other"])),
        ("other without description", "other is described", {"E-OTHER"}, None,
         setp([R, 3, "other"], [{"label": "demo-label", "description": " "}])),
        ("coverage gap", "coverage partitions the file", {"E-COVER"}, None, setp(["coverage", 0, "lines"], [1, 2])),
        ("excluded without reason", "excluded segments carry a reason", {"E-ENUM"}, None,
         setp(["coverage", 0, "reason"], "boring")),
        ("citation in excluded segment", "citations within analyzed coverage", {"E-EXCLUDED"}, None,
         setp([R, 0, "conditions", 0, "source"], {"lines": [3, 3], "excerpt": "Condition X"})),
        ("analyzed segment without record", "analyzed segments yield records", {"E-COVER"}, None,
         lambda d, sha, root: d["coverage"].__setitem__(slice(None), [
             {"lines": [1, 1], "disposition": "analyzed"},
             {"lines": [2, 3], "disposition": "excluded", "reason": "background", "note": "x"},
             {"lines": [4, 23], "disposition": "analyzed"}])),
        ("same citation without group", "no double counting", {"E-DUPCITE"}, None,
         lambda d, sha, root: [d[R][2].update(source=dict(d[R][1]["source"])), d[R][1].pop("group"),
                               d[R][2].pop("group"), d["groups"].pop(0)]),
        ("singleton group", "groups have 2+ members", {"E-GROUP"}, None,
         lambda d, sha, root: [d[R][2].pop("group"), d["groups"].__setitem__(0, dict(d["groups"][0], shared=[]))]),
        ("heading mismatch", "section heading equals its line", {"E-SECTION"}, None,
         setp([R, 0, "section", "heading"], "Screening Plan")),
        ("cue absent from excerpt", "modality cue occurs in source", {"E-CUE"}, None,
         setp([R, 0, "modalityCue"], "must")),
        ("omission with a modality", "omission records are unspecified", {"E-OMISSION", "E-PATTERN"}, None,
         setp([R, 0, "provenance"], "unstated-clinical")),
        ("single reading ambiguity", "ambiguity lists readings", {"E-AMBIG"}, None,
         setp([R, 3, "ambiguities", 0, "readings"], [{"text": "for all"}])),
        ("classification hash wrong", "classification hash equality", {"E-HASH"}, None,
         lambda d, sha, root: (root / "class.json").write_text(
             (root / "class.json").read_text().replace(sha["design.txt"], "f" * 64))),
        # --- F4: the review's counterexamples and the type audit ---
        ("other: null without pattern other", "no explicit null", {"E-TYPE"}, {("E-TYPE", r0("other"))},
         setp([R, 0, "other"], None)),
        ("section.line true with matching heading", "booleans are not line numbers", {"E-TYPE"},
         {("E-TYPE", r0("section.line"))},
         lambda d, sha, root: d[R][0].update(section={"line": True, "heading": "Demo Care Plan"})),
        ("patterns [[]]", "pattern values are strings", {"E-TYPE"}, {("E-TYPE", r0("patterns"))},
         setp([R, 0, "patterns"], [[]])),
        ("conditions 1", "conditions is a list", {"E-TYPE"}, {("E-TYPE", r0("conditions"))},
         setp([R, 0, "conditions"], 1)),
        ("relation target []", "relation target is a string", {"E-TYPE"}, {("E-TYPE", f"{DP}[1].relations[0].target")},
         setp([R, 1, "relations", 0], {"type": "depends-on", "target": []})),
        ("relation type unhashable", "relation type is a string", {"E-TYPE"}, {("E-TYPE", f"{DP}[1].relations[0].type")},
         setp([R, 1, "relations", 0, "type"], ["follows"])),
        ("condition entry not an object", "conditions are objects", {"E-TYPE"}, {("E-TYPE", f"{DP}[0].conditions[0]")},
         setp([R, 0, "conditions", 0], "c1")),
        ("condition id unhashable", "condition ids are strings", {"E-TYPE"}, {("E-TYPE", f"{DP}[0].conditions[0].id")},
         setp([R, 0, "conditions", 0, "id"], ["c1"])),
        ("group not a string", "group ids are strings", {"E-TYPE"}, {("E-TYPE", f"{DP}[1].group")},
         setp([R, 1, "group"], ["DEMO-G01"])),
        ("logic not a string", "logic is a string", {"E-TYPE"}, {("E-TYPE", f"{DP}[3].logic")},
         setp([R, 3, "logic"], 2)),
        ("actionTiming null", "no explicit null", {"E-TYPE"}, {("E-TYPE", r0("actionTiming"))},
         setp([R, 0, "actionTiming"], None)),
        ("modalitySource lines boolean", "booleans are not line numbers", {"E-TYPE"},
         {("E-TYPE", f"{DP}[4].modalitySource.lines")}, setp([R, 4, "modalitySource", "lines"], [True, 10])),
        ("requirement not an object", "records are objects", {"E-TYPE"}, {("E-TYPE", f"{DP}[13]")},
         setp([R, 13], "DEMO-R014")),
        ("ambiguities not a list", "ambiguities is a list", {"E-TYPE"}, {("E-TYPE", f"{DP}[3].ambiguities")},
         setp([R, 3, "ambiguities"], {"kind": "reference"})),
        ("reading not an object", "readings are objects", {"E-TYPE"},
         {("E-TYPE", f"{DP}[3].ambiguities[0].readings[0]")}, setp([R, 3, "ambiguities", 0, "readings", 0], "for all")),
        ("coverage lines are strings", "coverage lines are integers", {"E-TYPE"},
         {("E-TYPE", f"{DOC_NAME}.coverage[0].lines")}, setp(["coverage", 0, "lines"], ["1", "3"])),
        ("groups not a list", "groups is a list", {"E-TYPE", "E-GROUP"}, None, setp(["groups"], {})),
        ("classification files not a list", "classification shape", {"E-TYPE", "E-SOURCE"}, None,
         lambda d, sha, root: (root / "class.json").write_text(json.dumps({"schema": CLASS_SCHEMA, "files": 3}))),
        ("whitespace-only description", "non-blank text", {"E-AMBIG"},
         {("E-AMBIG", f"{DP}[3].ambiguities[0].description")}, setp([R, 3, "ambiguities", 0, "description"], " \t")),
        ("readingDependentPatterns empty", "omit when empty", {"E-TYPE"},
         {("E-TYPE", f"{DP}[0].readingDependentPatterns")}, setp([R, 0, "readingDependentPatterns"], [])),
        # --- F1: unresolved structure ---
        ("structural ambiguity with definitive logic", "readings carry the logic", {"E-AMBIG"},
         {("E-AMBIG", f"{DP}[7].logic")}, setp([R, 7, "logic"], "c1 and c2")),
        ("reading-dependent pattern listed as certain", "reading-dependent patterns stay separate", {"E-PATTERN"},
         {("E-PATTERN", f"{DP}[6].patterns"), ("E-PATTERN", f"{DP}[6].readingDependentPatterns")},
         lambda d, sha, root: [d[R][6].update(patterns=["conjunctions-alternatives", "multiple-indications"]),
                               d[R][6].pop("readingDependentPatterns")]),
        ("reading-dependent pattern omitted", "reading-dependent patterns are recorded", {"E-PATTERN"},
         {("E-PATTERN", f"{DP}[6].readingDependentPatterns")}, delp([R, 6, "readingDependentPatterns"])),
        ("one reading without logic", "every structural reading has logic", {"E-AMBIG"}, None,
         delp([R, 7, "ambiguities", 0, "readings", 1, "logic"])),
        ("connective ambiguity beside definitive logic", "connective/enumeration ambiguities are structural",
         {"E-AMBIG"}, {("E-AMBIG", f"{DP}[7].ambiguities[0].readings")},
         lambda d, sha, root: [x.pop("logic") for x in d[R][7]["ambiguities"][0]["readings"]]
         and None or d[R][7].update(logic="c1 and c2")),
        ("identical reading logic", "structural readings differ", {"E-AMBIG"}, None,
         setp([R, 7, "ambiguities", 0, "readings", 1, "logic"], "c1 and c2")),
        ("condition in no reading", "every condition is read", {"E-LOGIC"}, None,
         lambda d, sha, root: d[R][7]["conditions"].append(
             {"id": "c3", "text": "x", "role": "indication", "scope": "unspecified", "temporal": False,
              "provenance": "explicit", "source": {"lines": [16, 16], "excerpt": "Drug D"}})),
        ("open anchor completed in the condition text", "open anchors keep source wording", {"E-AMBIG"},
         {("E-AMBIG", f"{DP}[8].conditions[0].text")},
         setp([R, 8, "conditions", 0, "text"], "on return more than 2 weeks after the screen")),
        ("temporal-anchor without conditions", "open anchors name their condition", {"E-AMBIG"}, None,
         delp([R, 8, "ambiguities", 0, "conditions"])),
        ("unknown ambiguity kind", "known ambiguity kinds", {"E-ENUM"}, None,
         setp([R, 8, "ambiguities", 0, "kind"], "vague")),
        # --- F2: shared conditions of split instructions ---
        ("shared branch condition dropped", "split records keep the shared guard", {"E-GROUP", "E-PATTERN"},
         {("E-GROUP", f"{DP}[15].conditions"), ("E-PATTERN", f"{DP}[15].patterns")},
         lambda d, sha, root: d[R][15].update(conditions=[d[R][15]["conditions"][1]], logic="c2")),
        ("shared guard absent from a reading", "shared guards hold in every reading", {"E-GROUP", "E-PATTERN"},
         {("E-GROUP", f"{DP}[14].ambiguities"), ("E-PATTERN", f"{DP}[14].patterns"),
          ("E-PATTERN", f"{DP}[14].readingDependentPatterns")},
         setp([R, 14, "ambiguities", 0, "readings", 0, "logic"], "c2")),
        ("undeclared group", "groups are declared", {"E-GROUP"}, {("E-GROUP", f"{DP}[11].group"), ("E-GROUP", "DEMO-G02")},
         lambda d, sha, root: [d[R][11].update(group="DEMO-G09")]),
        # --- F3: citation support is not a condition ---
        ("cue carried by a condition", "conditions never carry the cue", {"E-CUECOND", "E-CUE"},
         {("E-CUECOND", f"{DP}[4].conditions[2].source.excerpt"), ("E-CUE", f"{DP}[4].modalityCue")},
         lambda d, sha, root: [d[R][4].pop("modalitySource"), d[R][4]["conditions"].append(
             {"id": "c3", "text": "contraindications heading", "role": "indication", "scope": "unspecified",
              "temporal": False, "provenance": "explicit",
              "source": {"lines": [10, 10], "excerpt": "Contraindications to drugs:"}}),
             d[R][4].update(logic="c3 and (c1 or c2)")]),
        ("modality citation missing", "cue evidence present", {"E-CUE"}, {("E-CUE", f"{DP}[4].modalityCue")},
         delp([R, 4, "modalitySource"])),
        ("modality citation at wrong lines", "cue evidence verified", {"E-EXCERPT"},
         {("E-EXCERPT", f"{DP}[4].modalitySource.excerpt")}, setp([R, 4, "modalitySource", "lines"], [12, 12])),
        ("modality citation without the cue", "cue evidence contains the cue", {"E-CUE"},
         {("E-CUE", f"{DP}[4].modalityCue")}, setp([R, 4, "modalitySource"], {"lines": [12, 12], "excerpt": "At delivery:"})),
        ("modality citation on a cue-less record", "no cue evidence without a cue", {"E-CUE"},
         {("E-CUE", f"{DP}[5].modalitySource")}, setp([R, 5, "modalitySource"], {"lines": [12, 12], "excerpt": "At delivery:"})),
    ]


# r3 controls on the neutral fixture. Expected codes were written in artifacts/K1a/r3-expectations.md
# §3.2 before this checker was amended; numbers are the repair prompt's control numbers.
def _rd(n, k=0):  # readings of NEU-R(n+1)'s ambiguity k
    return lambda d: d["requirements"][n]["ambiguities"][k]["readings"]


POSITIVE3 = [
    ("r3 fixture: 1-3, 16-21, 25-29 (present/absent, unconditional, prerequisite polarity)", lambda d: None),
    ("r3 9: requirement absent under one of three readings",
     lambda d: _rd(18)(d).append({"text": "only 'use' governs A", "logic": "c1"})),
    ("r3 A1: analyst pattern reading-dependent on a record absent under a reading",
     lambda d: d["requirements"][23].update(readingDependentPatterns=["other"], other=[
         {"label": "procedure-specification", "description": "recording parameters of a given drug"}])),
]


def _mutations3():
    R = "requirements"
    P = lambda n, f: f"{DP3}[{n}].{f}"

    def m(fn):
        return fn

    def unc_and_logic(d):
        _rd(23)(d)[0]["logic"] = "c1"

    def rel(src, tgt):
        return lambda d: d[R][src]["relations"].append({"type": "refines", "target": f"NEU-R{tgt + 1:03d}"})

    def omission_absent(d):
        r = d[R][19]
        r.update(provenance="unstated-clinical", modality="unspecified", modalityCue=None,
                 statement="The source does not state X.", patterns=["missing-source-information"],
                 ambiguities=[{"kind": "qualifier-scope", "description": "d", "readings": [
                     {"text": "a", "unconditional": True}, {"text": "b", "absent": True}]}])

    return [
        ("r3 4: every reading absent", {"E-AMBIG"}, {("E-AMBIG", P(23, "ambiguities[0].readings"))},
         lambda d: _rd(23)(d)[0].update(absent=True) or _rd(23)(d)[0].pop("unconditional")),
        ("r3 5: absence marker missing", {"E-AMBIG"}, {("E-AMBIG", P(18, "ambiguities[0].readings"))},
         lambda d: _rd(18)(d)[1].pop("absent")),
        ("r3 6: absence marker with logic", {"E-AMBIG"}, {("E-AMBIG", P(18, "ambiguities[0].readings[1]"))},
         lambda d: _rd(18)(d)[1].update(logic="c1 and not c2")),
        ("r3 7: empty logic without a marker", {"E-LOGIC"}, {("E-LOGIC", P(18, "ambiguities[0].readings[0].logic"))},
         lambda d: _rd(18)(d)[0].update(logic="")),
        ("r3 8a: absence marker not a boolean", {"E-TYPE"}, {("E-TYPE", P(18, "ambiguities[0].readings[1].absent"))},
         lambda d: _rd(18)(d)[1].update(absent="true")),
        ("r3 8b: absence marker false", {"E-AMBIG"}, {("E-AMBIG", P(18, "ambiguities[0].readings[1].absent"))},
         lambda d: _rd(18)(d)[1].update(absent=False)),
        ("r3 8c: unconditional reading with logic", {"E-AMBIG", "E-LOGIC"}, None, unc_and_logic),
        ("r3 10: reading references an unknown condition", {"E-LOGIC"},
         {("E-LOGIC", P(18, "ambiguities[0].readings[0].logic"))}, lambda d: _rd(18)(d)[0].update(logic="c1 and not c3")),
        # 11 as predicted (r3-expectations §3.2 said E-GROUP, E-PATTERN): dropping c1 from the only reading
        # that uses it leaves c1 unreferenced, so E-LOGIC (deviation recorded in the K1a artifact)
        ("r3 11 (as predicted): inherited condition dropped from the only present reading", {"E-LOGIC"},
         {("E-LOGIC", P(18, "ambiguities[0].readings"))}, lambda d: _rd(18)(d)[0].update(logic="not c2")),
        ("r3 11b: inherited group condition missing from one of two present readings", {"E-GROUP"},
         {("E-GROUP", P(18, "ambiguities"))},
         lambda d: _rd(18)(d).append({"text": "only 'use' governs A", "logic": "not c2"})),
        ("r3 13: pattern certain although the requirement is absent under a reading", {"E-PATTERN"},
         {("E-PATTERN", P(18, "patterns"))}, lambda d: d[R][18].update(patterns=["required-prerequisites"])),
        ("r3 14a: relation from a record absent under a reading", {"E-REF"},
         {("E-REF", P(18, "relations[0]"))}, rel(18, 17)),
        ("r3 14b: relation to a record absent under a reading", {"E-REF"},
         {("E-REF", P(17, "relations[0].target"))}, rel(17, 18)),
        ("r3 15: fabricated contradiction instead of absence", {"E-LOGIC"},
         {("E-LOGIC", P(18, "ambiguities[0].readings[1].logic"))},
         lambda d: _rd(18)(d)[1].pop("absent") and None or _rd(18)(d)[1].update(logic="c2 and not c2")),
        ("r3 16: same open construct, readings in another order", {"E-AMBIG"},
         {("E-AMBIG", P(24, "ambiguities"))}, lambda d: _rd(24)(d).reverse()),
        ("r3 A2: analyst pattern certain on a record absent under a reading", {"E-PATTERN"},
         {("E-PATTERN", P(23, "patterns"))}, lambda d: d[R][23].update(patterns=["other"], other=[
             {"label": "procedure-specification", "description": "recording parameters"}])),
        ("r3 A3: analyst pattern reading-dependent without an absent reading", {"E-PATTERN"},
         {("E-PATTERN", P(0, "readingDependentPatterns"))},
         lambda d: d[R][0].update(readingDependentPatterns=["other"], other=[
             {"label": "procedure-specification", "description": "x"}])),
        ("r3 U1: two unconditional readings", {"E-AMBIG"}, {("E-AMBIG", P(21, "ambiguities[0].readings"))},
         lambda d: d[R][21].update(ambiguities=[{"kind": "qualifier-scope", "description": "d", "readings": [
             {"text": "a", "unconditional": True}, {"text": "b", "unconditional": True}]}])),
        ("r3 U2: unconditional reading drops a shared group condition", {"E-GROUP"},
         {("E-GROUP", P(18, "ambiguities"))},
         lambda d: _rd(18)(d)[1].pop("absent") and None or _rd(18)(d)[1].update(unconditional=True)),
        ("r3 O1: omission record with an absent reading", {"E-AMBIG"},
         {("E-AMBIG", P(19, "ambiguities[0].readings"))}, omission_absent),
        ("r3 K1: absent reading in an enumeration ambiguity", {"E-AMBIG"},
         {("E-AMBIG", P(18, "ambiguities[0].readings[1].absent"))},
         lambda d: d[R][18]["ambiguities"][0].update(kind="enumeration")),
        ("r3 23: necessity qualifier used as a permission cue", {"E-CUE"}, {("E-CUE", P(0, "modalityCue"))},
         lambda d: d[R][0].update(modality="permitted", modalityCue="only if")),
        ("r3 30a: exclusion polarity lost in an instructed record", {"E-POLARITY"},
         {("E-POLARITY", P(4, "conditions[0].role"))}, lambda d: d[R][4].pop("logic")),
        ("r3 P1: negated indication", {"E-POLARITY"}, {("E-POLARITY", P(1, "conditions[0].role"))},
         lambda d: d[R][1].update(logic="not c1")),
    ]


def _group_controls():
    """r3 repair round 2 (r3 review F1, F2): order-independent group consistency and
    malformed index inputs. Each entry: (name, expected (code, path) pairs; empty = pass, mutate)."""
    R = "requirements"
    T1, T2 = "it governs P and Q", "it governs Q only"
    P = lambda n, f="ambiguities": f"{DP3}[{n}].{f}"

    def form(d, n, f, desc=None, texts=None):
        """Put construct C on NEU-R(n+1) in form f: M marked, Mr marked reversed, U unmarked,
        X unmarked reversed, None removed."""
        if f is None:
            d[R][n].pop("ambiguities", None)
            return
        desc = desc if desc is not None else d[R][23]["ambiguities"][0]["description"] if "ambiguities" in d[R][23] \
            else d[R][24]["ambiguities"][0]["description"]
        t = list(texts or (T1, T2))
        if f in ("M", "Mr"):
            rds = [{"text": t[0], "unconditional": True}, {"text": t[1], "absent": True}]
        else:
            rds = [{"text": x} for x in t]
        if f in ("Mr", "X"):
            rds.reverse()
        d[R][n]["ambiguities"] = [{"kind": "qualifier-scope", "description": desc, "readings": rds}]

    def setup(**slots):  # slots: r22..r25 -> form; others unchanged
        def mut(d):
            desc = d[R][23]["ambiguities"][0]["description"]
            for key, f in slots.items():
                form(d, int(key[1:]) - 1, f, desc)
            return d
        return mut

    def seq(*fns):
        return lambda d: [f(d) for f in fns] and None

    def ws(reverse):
        def mut(d):
            desc = d[R][23]["ambiguities"][0]["description"]
            form(d, 21, "X" if reverse else "U", desc.replace(" ", "  ", 3) + "\n",
                 (T1.replace(" ", "\n  ", 1), " " + T2 + " "))
        return mut

    def g01_three(d):
        _rd(18)(d).append({"text": "only 'use' governs A", "logic": "c1"})
        d[R][17]["ambiguities"] = [{"kind": "qualifier-scope", "description": d[R][18]["ambiguities"][0]["description"],
                                    "readings": [{"text": x["text"]} for x in _rd(18)(d)[:2]]}]

    def g01_labels(d):
        d[R][17]["ambiguities"] = [{"kind": "qualifier-scope", "description": d[R][18]["ambiguities"][0]["description"],
                                    "readings": [{"text": x["text"]} for x in _rd(18)(d)]}]

    def g03_labels(d):
        d[R][26]["ambiguities"] = [{"kind": "qualifier-scope", "description": d[R][25]["ambiguities"][0]["description"],
                                    "readings": [{"text": x["text"]} for x in _rd(25)(d)]}]

    def setk(n, path, v, missing=False):
        def mut(d):
            obj = d[R][n]["ambiguities"][0]
            for k in path[:-1]:
                obj = obj[k]
            if missing:
                obj.pop(path[-1])
            else:
                obj[path[-1]] = v
        return mut

    out = [
        ("G1 matching unmarked members", set(), setup(r22="U", r23="U")),
        ("G1b matching marked members", set(), setup(r22="M", r23="M")),
        ("G2 marked first, inconsistent later member", {("E-AMBIG", P(22))}, setup(r22="M", r23="X", r24=None, r25=None)),
        ("G3a marked last, inconsistent earlier member", {("E-AMBIG", P(21))}, setup(r22="X", r24=None, r25="M")),
        ("G3b review case: unmarked copies, later one reversed", {("E-AMBIG", P(22))}, setup(r22="U", r23="X")),
        ("G4 marked in the middle", {("E-AMBIG", P(21))}, setup(r22="X", r23="M", r24="U", r25=None)),
        ("G5a several marked, one inconsistent unmarked", {("E-AMBIG", P(21))}, setup(r22="X")),
        ("G5b marked members disagree", {("E-AMBIG", P(24))}, setup(r25="Mr")),
        ("G6 entirely unmarked set, orders differ", set(), setup(r22="U", r23="X", r24="U", r25=None)),
        ("G7 different description in the same group", set(),
         lambda d: form(d, 21, "X", "another open construct")),
        ("G8 identical description in another group", set(),
         lambda d: form(d, 26, "X", d[R][23]["ambiguities"][0]["description"])),
        ("G9a normalized whitespace, same order", set(), ws(False)),
        ("G9b normalized whitespace, reversed", {("E-AMBIG", P(21))}, ws(True)),
        ("G10 same labels in another order on a marked member", {("E-AMBIG", P(21))}, setup(r22="Mr")),
        ("G11a additional reading", {("E-AMBIG", P(21))},
         lambda d: form(d, 21, "U", None, (T1, T2)) or d[R][21]["ambiguities"][0]["readings"].append(
             {"text": "it governs P only"})),
        ("G11b missing reading", {("E-AMBIG", P(17))}, g01_three),
        ("G12a matching labels, different logic", set(), g01_labels),
        ("G12b matching labels, logic and unconditional", set(), g03_labels),
    ]
    slots = ("r22", "r23", "r24", "r25")
    for mi, ms in enumerate(slots):
        for xi, xs in enumerate(slots):
            if mi != xi:
                f = {s: "U" for s in slots}
                f.update({ms: "M", xs: "X"})
                out.append((f"G-perm M@{ms} X@{xs}", {("E-AMBIG", P(21 + xi))}, setup(**f)))
        f = {s: "U" for s in slots}
        f[ms] = "M"
        out.append((f"G-perm+ M@{ms}", set(), setup(**f)))
    for label, v, missing, want in (
            ("empty array", [], False, {("E-TYPE", P(23, "ambiguities[0].kind"))}),
            ("non-empty array", [1], False, {("E-TYPE", P(23, "ambiguities[0].kind"))}),
            ("empty object", {}, False, {("E-TYPE", P(23, "ambiguities[0].kind"))}),
            ("non-empty object", {"a": 1}, False, {("E-TYPE", P(23, "ambiguities[0].kind"))}),
            ("null", None, False, {("E-TYPE", P(23, "ambiguities[0].kind"))}),
            ("boolean", True, False, {("E-TYPE", P(23, "ambiguities[0].kind"))}),
            ("number", 3, False, {("E-TYPE", P(23, "ambiguities[0].kind"))}),
            ("missing", None, True, {("E-FIELD", P(23, "ambiguities[0].kind")), ("E-TYPE", P(23, "ambiguities[0].kind"))}),
            ("unknown string", "vague", False, {("E-ENUM", P(23, "ambiguities[0].kind"))}),
            ("blank string", "", False, {("E-ENUM", P(23, "ambiguities[0].kind"))})):
        out.append((f"K-kind {label}", want, setk(23, ["kind"], v, missing)))
    for label, v, want in (("empty array", [], "E-TYPE"), ("empty object", {}, "E-TYPE"), ("null", None, "E-TYPE"),
                           ("blank string", "", "E-AMBIG")):
        out.append((f"K-desc {label}", {(want, P(23, "ambiguities[0].description"))}, setk(23, ["description"], v)))
    for label, v in (("a string", "x"), ("empty array", [])):
        out.append((f"K-readings {label}", {("E-AMBIG", P(23, "ambiguities[0].readings"))}, setk(23, ["readings"], v)))
    for label, v, want in (("empty array", [], "E-TYPE"), ("empty object", {}, "E-TYPE"), ("blank string", "", "E-AMBIG")):
        out.append((f"K-text {label}", {(want, P(23, "ambiguities[0].readings[0].text"))},
                    setk(23, ["readings", 0, "text"], v)))
    for label, v in (("empty array", []), ("empty object", {})):
        out.append((f"K-marker {label}", {("E-TYPE", P(23, "ambiguities[0].readings[1].absent"))},
                    setk(23, ["readings", 1, "absent"], v)))
    rev = setup(r22="X")
    out += [
        ("K-S1 malformed kind does not suppress a valid inconsistency",
         {("E-TYPE", P(23, "ambiguities[0].kind")), ("E-AMBIG", P(21))}, seq(rev, setk(23, ["kind"], []))),
        ("K-S2 malformed description does not suppress a valid inconsistency",
         {("E-TYPE", P(24, "ambiguities[0].description")), ("E-AMBIG", P(21))}, seq(rev, setk(24, ["description"], {}))),
        ("K-S3 malformed reading text does not suppress a valid inconsistency",
         {("E-TYPE", P(23, "ambiguities[0].readings[0].text")), ("E-AMBIG", P(21))},
         seq(rev, setk(23, ["readings", 0, "text"], []))),
        ("K-S4 malformed marker does not suppress a valid inconsistency",
         {("E-TYPE", P(23, "ambiguities[0].readings[1].absent")), ("E-AMBIG", P(21))},
         seq(rev, setk(23, ["readings", 1, "absent"], []))),
    ]
    return out


def _legacy_controls():
    """r2 documents keep r2 rules (no silent reinterpretation)."""
    R = "requirements"
    return [
        ("r2 L1: existence marker in an r2 document", False, {"E-FIELD"},
         lambda d, sha, root: d[R][7]["ambiguities"][0]["readings"][1].update(absent=True)),
        ("r2 L2: negated indication in an r2 document (r2 rules unchanged)", True, set(),
         lambda d, sha, root: d[R][1].update(logic="not c1")),
        ("r2 L3: necessity qualifier as a cue in an r2 document (r2 rules unchanged)", True, set(),
         lambda d, sha, root: d[R][7].update(modalityCue="reserved")),
        ("r2 L4: same text-only construct in another order in an r2 group (r2 rules unchanged)", True, set(),
         lambda d, sha, root: [d[R][n].update(ambiguities=[{"kind": "reference", "description": "which drug is meant",
                                                            "readings": [{"text": t} for t in order]}])
                               for n, order in ((1, ("a", "b")), (2, ("b", "a")))] and None),
        ("r2 L5: malformed ambiguity kind in an r2 document", False, {"E-TYPE"},
         lambda d, sha, root: d[R][1].update(ambiguities=[{"kind": [], "description": "which drug is meant",
                                                           "readings": [{"text": "a"}, {"text": "b"}]}])),
    ]


def _id_controls():
    """Identifier capacity amendment (D-K1b-4, PROTOCOL r3 §17). Each entry mirrors the control of the same
    name in artifacts/K1a/id-controls.py with its committed expected (code, path) pairs; empty = pass.
    (name, format '3' | '2', expected pairs, mutate(doc))."""
    R, P3, P2 = "requirements", DP3, DP
    long0, long1 = "1" + "0" * 5000, "1" + "0" * 4999 + "1"  # beyond the default 4300-digit int() limit

    def ren(m):
        def walk(v):
            if isinstance(v, dict):
                return {k: walk(x) for k, x in v.items()}
            if isinstance(v, list):
                return [walk(x) for x in v]
            return m.get(v, v) if isinstance(v, str) else v
        return lambda d: d.update(walk(d))

    def last(v):
        return lambda d: d[R][26].__setitem__("id", v)

    def seq(*fs):
        return lambda d: [f(d) for f in fs] and None

    def rel(i, t, tgt):
        return lambda d: d[R][i]["relations"].append({"type": t, "target": tgt})

    def pat(i, x):
        return lambda d: d[R][i].__setitem__("patterns", sorted(set(d[R][i]["patterns"]) | {x}))
    w = ren({"NEU-R026": "NEU-R999", "NEU-R027": "NEU-R1000"})
    grp = lambda v: {("E-GROUP", f"{DOC3_NAME}.groups[2].id"), ("E-GROUP", f"{P3}[25].group"),
                     ("E-GROUP", f"{P3}[26].group")}
    alt = "alternative-recommendations"
    return [
        ("RA-1000(4d): NEU-R1000 accepted", "3", set(), last("NEU-R1000")),
        ("RA-(5001d): 5001-digit record id accepted", "3", set(), last("NEU-R" + long0)),
        ("RR02 '000': NEU-R000 rejected", "3", {("E-ID", f"{P3}[26].id")}, last("NEU-R000")),
        ("RR09 '0999': extra leading zero rejected", "3", {("E-ID", f"{P3}[26].id")}, last("NEU-R0999")),
        ("RR14: Arabic-Indic digits rejected", "3", {("E-ID", f"{P3}[26].id")}, last("NEU-R\u0660\u0662\u0668")),
        ("GA-100(3d): NEU-G100 accepted", "3", set(), ren({"NEU-G03": "NEU-G100"})),
        ("GR01 '00': NEU-G00 rejected", "3", grp("NEU-G00"), ren({"NEU-G03": "NEU-G00"})),
        ("GR06 '0100': extra leading zero rejected", "3", grp("NEU-G0100"), ren({"NEU-G03": "NEU-G0100"})),
        ("X01 duplicate widened record id", "3", {("E-ID", f"{P3}[26].id")},
         ren({"NEU-R026": "NEU-R1000", "NEU-R027": "NEU-R1000"})),
        ("X05 R1000 then R999 (lexical order would hide it)", "3", {("E-ID", f"{DOC3_NAME}.requirements")},
         ren({"NEU-R026": "NEU-R1000", "NEU-R027": "NEU-R999"})),
        ("X06 R999 then R1000 (lexical order would reject it)", "3", set(), w),
        ("X08 5001-digit ids out of order", "3", {("E-ID", f"{DOC3_NAME}.requirements")},
         ren({"NEU-R026": "NEU-R" + long1, "NEU-R027": "NEU-R" + long0})),
        ("X14 alternative-to across R999/R1000", "3", set(),
         seq(w, rel(26, "alternative-to", "NEU-R999"), pat(25, alt), pat(26, alt))),
        ("X16 alternative-to across R999/R1000 without its pattern", "3",
         {("E-PATTERN", f"{P3}[25].patterns"), ("E-PATTERN", f"{P3}[26].patterns")},
         seq(w, rel(26, "alternative-to", "NEU-R999"))),
        ("X17 unknown widened relation target", "3", {("E-REF", f"{P3}[26].relations[0].target")},
         seq(ren({"NEU-R027": "NEU-R1000"}), rel(26, "refines", "NEU-R1001"))),
        ("X20 member names an undeclared widened group", "3",
         {("E-DUPCITE", f"{P3}[26]"), ("E-GROUP", "NEU-G100"), ("E-GROUP", f"{P3}[26].group")},
         seq(ren({"NEU-G03": "NEU-G100"}), lambda d: d[R][26].__setitem__("group", "NEU-G101"))),
        ("L01 r2: DEMO-R1000 accepted (one grammar for both formats)", "2", set(),
         ren({"DEMO-R016": "DEMO-R1000"})),
        ("L05 r2: non-ASCII digits rejected", "2", {("E-ID", f"{P2}[15].id")},
         ren({"DEMO-R016": "DEMO-R\u0660\u0661\u0667"})),
    ]


POSITIVE_VARIANTS = [
    # legitimate edge cases that must be accepted
    ("empty conditions, no logic, empty relations", lambda d, sha, root: None),
    ("modalitySource added to a record whose excerpt already has the cue (derivation unchanged)",
     lambda d, sha, root: d["requirements"][0].update(modalitySource={"lines": [5, 5], "excerpt": "should be screened"})),
    ("id numbering with a gap", lambda d, sha, root: [r.update(id=f"DEMO-R{int(r['id'][-3:]) + (1 if int(r['id'][-3:]) > 13 else 0):03d}")
                                                      for r in d["requirements"]]
     and [x.update(target=f"DEMO-R{int(x['target'][-3:]) + (1 if int(x['target'][-3:]) > 13 else 0):03d}")
          for r in d["requirements"] for x in r["relations"]] and None),
    ("group gap made only of excluded lines", lambda d, sha, root: d["coverage"].__setitem__(slice(None), [
        {"lines": [1, 3], "disposition": "excluded", "reason": "background", "note": "x"},
        {"lines": [4, 19], "disposition": "analyzed"},
        {"lines": [20, 20], "disposition": "analyzed"},
        {"lines": [21, 23], "disposition": "analyzed"}])),
]


def _run_cli(root, doc_path):
    return subprocess.run([sys.executable, "-I", *(["-O"] * sys.flags.optimize), str(Path(__file__).resolve()),
                           "--corpus", str(root),
                           "--classification", str(root / "class.json"), str(doc_path)],
                          capture_output=True, text=True)


def _parse(out):
    pairs = set()
    for line in out.splitlines():
        m = re.match(r"^(E-[A-Z-]+) (.+?): ", line)
        if m:
            pairs.add((m.group(1), m.group(2)))
    return pairs


def self_test():
    failures, total = 0, 0
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)

        def run(mutate):
            sha = _demo_corpus(root)
            doc = _demo_doc(sha)
            mutate(doc, sha, root)
            path = root / DOC_NAME
            path.write_text(json.dumps(doc))
            return _run_cli(root, path)

        def verdict(name, ok, detail):
            nonlocal failures, total
            total += 1
            failures += not ok
            print(("PASS" if ok else "FAIL"), name, detail)

        for name, mut in POSITIVE_VARIANTS:
            p = run(mut)
            ok = p.returncode == 0 and "RESULT: pass" in p.stdout and "Traceback" not in p.stderr
            verdict(f"positive control: {name}", ok, "" if ok else f"exit {p.returncode}\n{p.stdout}{p.stderr}")
        for name, inv, want, want_pairs, mut in _mutations():
            p = run(mut)
            pairs = _parse(p.stdout)
            got = {c for c, _ in pairs}
            ok = (p.returncode == 1 and "Traceback" not in p.stderr and "RESULT: fail" in p.stdout
                  and got == want and (want_pairs is None or pairs == want_pairs))
            detail = f"[{inv}] -> expected {sorted(want)}{'' if want_pairs is None else ' at ' + str(sorted(want_pairs))}"
            if not ok:
                detail += f"; exit {p.returncode}, got {sorted(pairs)}" + (" TRACEBACK" if "Traceback" in p.stderr else "")
            verdict(name, ok, detail)
        # r3 fixture
        def run3(mutate):
            sha = _demo_corpus(root)
            doc = _demo3_doc(sha)
            mutate(doc)
            path = root / DOC3_NAME
            path.write_text(json.dumps(doc))
            return _run_cli(root, path)
        for name, mut in POSITIVE3:
            p = run3(mut)
            ok = p.returncode == 0 and "RESULT: pass" in p.stdout and "Traceback" not in p.stderr
            verdict(f"positive control: {name}", ok, "" if ok else f"exit {p.returncode}\n{p.stdout}{p.stderr}")
        for name, want, want_pairs, mut in _mutations3():
            p = run3(mut)
            pairs = _parse(p.stdout)
            got = {c for c, _ in pairs}
            ok = (p.returncode == 1 and "Traceback" not in p.stderr and "RESULT: fail" in p.stdout
                  and got == want and (want_pairs is None or pairs == want_pairs))
            detail = f"-> expected {sorted(want)}{'' if want_pairs is None else ' at ' + str(sorted(want_pairs))}"
            if not ok:
                detail += f"; exit {p.returncode}, got {sorted(pairs)}" + (" TRACEBACK" if "Traceback" in p.stderr else "")
            verdict(name, ok, detail)
        for name, want_pairs, mut in _group_controls():
            p = run3(mut)
            pairs = _parse(p.stdout)
            if want_pairs:
                ok = (p.returncode == 1 and "Traceback" not in p.stderr and "RESULT: fail" in p.stdout
                      and pairs == want_pairs
                      and f"({len(re.findall(r'^E-[A-Z-]+ ', p.stdout, re.M))} problems)" in p.stdout)
            else:
                ok = p.returncode == 0 and "RESULT: pass (0 problems)" in p.stdout and "Traceback" not in p.stderr
            detail = f"-> expected {sorted(want_pairs) if want_pairs else 'pass'}"
            if not ok:
                detail += f"; exit {p.returncode}, got {sorted(pairs)}" + (" TRACEBACK" if "Traceback" in p.stderr else "")
            verdict(f"r3 {name}", ok, detail)
        for name, passes, want, mut in _legacy_controls():
            p = run(mut)
            got = {c for c, _ in _parse(p.stdout)}
            ok = "Traceback" not in p.stderr and (p.returncode == 0 and "RESULT: pass" in p.stdout if passes
                                                  else p.returncode == 1 and got == want)
            verdict(name, ok, "" if ok else f"exit {p.returncode}, got {sorted(got)}\n{p.stdout}")
        for name, fmt, want_pairs, mut in _id_controls():
            p = run3(mut) if fmt == "3" else run(lambda d, sha, root, m=mut: m(d))
            pairs = _parse(p.stdout)
            n = len(re.findall(r"^E-[A-Z-]+ ", p.stdout, re.M))
            ok = "Traceback" not in p.stderr and (
                p.returncode == 1 and "RESULT: fail" in p.stdout and pairs == want_pairs and n == len(want_pairs)
                if want_pairs else p.returncode == 0 and "RESULT: pass (0 problems)" in p.stdout)
            detail = f"-> expected {sorted(want_pairs) if want_pairs else 'pass'}"
            if not ok:
                detail += f"; exit {p.returncode}, got {sorted(pairs)}" + (" TRACEBACK" if "Traceback" in p.stderr else "")
            verdict(f"ids {name}", ok, detail)
        # classification mode on the synthetic corpus
        _demo_corpus(root)
        ck = Checker(root, root / "class.json")
        ck.check_classification()
        verdict("positive control: synthetic classification accepted", not ck.errors, "")
        # malformed JSON through the command line
        bad = root / "bad.json"
        bad.write_text("{")
        p = _run_cli(root, bad)
        verdict("malformed JSON [file parses]", p.returncode == 1 and {c for c, _ in _parse(p.stdout)} == {"E-JSON"}
                and "RESULT: fail" in p.stdout and "Traceback" not in p.stderr, "-> expected ['E-JSON'] and exit 1")
        # usage and I/O errors exit 2
        p = subprocess.run([sys.executable, "-I", str(Path(__file__).resolve()), "--bogus"], capture_output=True, text=True)
        verdict("usage error [exit 2]", p.returncode == 2 and "Traceback" not in p.stderr, "")
        p = _run_cli(root, root / "absent.json")
        verdict("missing file [I/O error, exit 2]", p.returncode == 2 and "Traceback" not in p.stderr, "")
        (root / "manifest.json").write_text(json.dumps({"files": [{"file": 1}]}))
        p = _run_cli(root, root / DOC_NAME)
        verdict("malformed manifest [configuration error, exit 2]", p.returncode == 2 and "Traceback" not in p.stderr, "")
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
    except (OSError, UnicodeDecodeError) as e:
        print(f"I/O error: {e}", file=sys.stderr)
        return 2
    except ConfigError as e:
        print(f"configuration error: {e}", file=sys.stderr)
        return 2
    for code, path, msg in ck.errors:
        print(code, f"{path}: {msg}")
    print("RESULT:", "fail" if ck.errors else "pass", f"({len(ck.errors)} problems)")
    return 1 if ck.errors else 0


def summarize(doc, f):
    """Counts for a document that passed every check (so its shape is valid)."""
    recs = doc["requirements"]
    restating = [r for r in recs if any(x["type"] == "restates" for x in r["relations"])]
    prov, cprov, pats, dep, kinds = {}, {}, {}, {}, {}
    for r in recs:
        prov[r["provenance"]] = prov.get(r["provenance"], 0) + 1
        for c in r["conditions"]:
            cprov[c["provenance"]] = cprov.get(c["provenance"], 0) + 1
        for x in r["patterns"]:
            pats[x] = pats.get(x, 0) + 1
        for x in r.get("readingDependentPatterns", []):
            dep[x] = dep.get(x, 0) + 1
        for a in r.get("ambiguities", []):
            k = a["kind"] + (" (structural)" if any(m in x for x in a["readings"]
                                                    for m in ("logic",) + EXISTENCE_MARKERS) else "")
            kinds[k] = kinds.get(k, 0) + 1
    print(f"{f}: {len(recs)} records ({len(recs) - len(restating)} not restating), "
          f"{sum(len(r['conditions']) for r in recs)} conditions, {len(doc['groups'])} groups, "
          f"{sum(1 for r in recs if 'modalitySource' in r)} records with modalitySource")
    print("  record provenance:", dict(sorted(prov.items())))
    print("  condition provenance:", dict(sorted(cprov.items())))
    print("  patterns (records, certain):", dict(sorted(pats.items())))
    print("  reading-dependent patterns (records):", dict(sorted(dep.items())))
    print("  ambiguities by kind:", dict(sorted(kinds.items())))
    absent = [r["id"] for r in recs if any(x.get("absent") is True for a in r.get("ambiguities", [])
                                           for x in a["readings"])]
    if absent:  # printed only for r3 documents that use it, so r2 output is unchanged
        print(f"  records absent under some reading (all their patterns reading-dependent): {len(absent)}")


if __name__ == "__main__":
    sys.exit(main(sys.argv))
