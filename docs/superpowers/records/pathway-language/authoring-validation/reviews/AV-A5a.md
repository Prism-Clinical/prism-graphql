# AV-A5a independent review

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: 6281dcd18b982133e08ce7f801883703ee518875
Claim base: ea30a9c898fb008150186cf14ca594782d7f098d

2026-12-21. Target in-review, three authorized paths. The merged tip b03f4cb4 preserves the artifact and both proposals. No implementation or deployment changes. No blocking findings.

## AVC-P05

Sections 3, 6 and 7 compare four execution options, three access postures and the safeguards. The design distinguishes gateway exposure, dashboard access and child inputs. Section 8 covers accidental exposure paths and section 11 provides failure controls for implementation. Direct submission refuses incomplete inputs. Separate preparation and reporting around a child is compatible with keeping predictions outside execution. AV-A4 should carry that contract forward.

I checked the dashboard at bc6ba48, including the upload action, endpoint selection, rewrite and auth search, and checked gateway/index.js and pathway-service context construction. The exposure concerns are grounded in the pinned sources. Loopback access and an off-by-default flag do not establish user identity. The proposal requires a prepared machine separate from the live host.

## O1 — optional — Clarify the resource promise

AV-A5a.md:16,474–481,526. The summary can sound like an absolute memory cap. The proposed cap covers the V8 heap. Off-heap allocations and the dashboard process remain outside it. The document explicitly acknowledges this and the lack of an enforced network block. Before implementation, distinguish testing that the executor makes no outbound calls (AVC-X09) from preventing all possible outbound access. If containment is required, use an offline trial environment or enforce it outside the process. This review grants no exception to SPEC §7.

## Evidence and gates

Clean target, Node 24.4.1, Python 3.10.5. check-pack.py default and explicit base, git diff --check and ppl-whitespace.sh passed. Offline package install/build and npm pack --dry-run reproduced 244 files. I did not rerun resource exhaustion or network experiments, inspect live processes or deploy anything. Acceptance covers the options analysis only. D-AV-04 and D-AV-05 remain proposed. AV-A5b also needs AV-A4 and stays queued.

Verdict: accepted
