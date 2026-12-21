# AV-A5a — Integration boundary and safeguards

Executor: Claude Opus 5.5 AV-A5a execution session, 2026-12-21 (not the reviewer)
Status: in-review
Branch: feat/ppl-authoring-validation-workstream
Base commit: ea30a9c898fb008150186cf14ca594782d7f098d
Expectations commit: none
Claim commit: 4524c7cc2901bcb0ba9fcadd4e28c031847e5278

## Executive summary

**The question.** How does a physician author open a page, load a care plan written in PPL with made-up patients and expected answers, press Run, and see where the program and the expectations differ, without putting an unprotected program-runner on the internet?

**Two answers are proposed. The owner can approve either without the other.**

1. **Where the program runs (D-AV-04).** Inside the existing admin dashboard, on its server side, using a fixed copy of the PPL library. Each run happens in a separate, short-lived process that gets only the program, the synthetic patients and the run settings, and is stopped if it takes too long or uses too much memory. The live pathway service, the gateway and the database are not touched.
2. **Who can reach it (D-AV-05).** For the first trial, only someone sitting at one prepared computer. The page answers on that computer's own address and nowhere else. The feature is off unless it is deliberately switched on there.

**Why not the other places.**
- Adding it to the live pathway service would publish it to everyone who can reach the platform, because nothing there checks who is calling.
- A separate service is safer for many users, but it is one more thing to build and operate for one author. The design keeps that move cheap.
- A command-line tool with a report viewer is the safest and is nearly free, but the author could not press Run on the page. It is the fallback.

**What the physician can do under this proposal.** The whole loop at the prepared computer: import, validate, run, compare, inspect, download. No one else has to operate it.

**What the physician cannot do.** Use it from an arbitrary computer, share a link, or keep results on a server. Nothing is stored unless D-AV-06 later allows it.

**What the owner must provide.** A computer that is not the live server, permission to change the dashboard repository, and the two decisions.

**What cannot be guaranteed.** Time limits, file limits and "one run at a time" can be fully enforced. Memory is limited in the main but not absolutely. A hard block on network access is *not* possible in this design on the Node versions we test; we rely on the library containing no network code and on tests that prove it. The separate-service option would close that gap, which is why it is required before anyone beyond the first author uses this.

Nothing described here is built. Neither decision is approved.

## Given → produced

**Given:** [prompts/AV-A5a.md](../prompts/AV-A5a.md) and the owner's AV-A5a assignment; accepted [AV-A0](AV-A0.md) with its [admin/backend](AV-A0/inventory-admin-backend.md) and [exports](AV-A0/inventory-exports.md) inventories; both repositories, read-only.

**Baselines.**

| Repository | Commit read | Difference from the AV-A0 baseline |
|---|---|---|
| `Prism-Clinical/prism-graphql` (short: **G**) | claim `4524c7cc2901bcb0ba9fcadd4e28c031847e5278` | None in the inspected trees: `git diff --stat 6a7be52 HEAD -- libs apps gateway shared deploy k8s .github docker-compose.yml docs/AUTHORIZATION_DEBT.md` is empty |
| `Prism-Clinical/prism-admin-dashboard` (short: **D**) | `bc6ba48779ae711cd423eeeecc24d8f807f0d58c` | None: `git ls-remote origin master` returned the same SHA on 2026-12-21. Read only through git objects, never the working tree |

**Produced:** this file; the D-AV-04 and D-AV-05 rows and a log entry in [DECISIONS.md](../DECISIONS.md), both `proposed`; the AV-A5a tracker row and history. No code, package, infrastructure or service was changed.

## Authority and decisions

- Relied on: OD-8 (no production change), OD-9, OD-10 (a narrow testing interface in the existing UI); R-UI-1, R-UI-3, R-PROD-5, R-TEST-2, R-IND-1, R-IND-2; [SPEC §§ 4.4, 6.7–6.10, 7](../SPEC.md).
- Proposed here: D-AV-04 (gates the start of AV-C2a) and D-AV-05 (gates the start of AV-C2b and acceptance of AV-C5). Neither gates this review.
- Assumed and not settled here: D-AV-01, D-AV-03, D-AV-06, D-AV-08. Where this design depends on one, it says so.

## 1. Verified current architecture

Evidence kinds: **[config]** seen in a repository file; **[version]** read in the source of the exact locked package version; **[docs]** authoritative documentation; **[inference]**; **[unverified]**.

### 1.1 What exists

| # | Fact | Kind | Evidence |
|---|---|---|---|
| V1 | The dashboard has seven page routes and four navigation entries, no route handlers and no middleware | [config] | D `src/app/**/page.tsx`; `src/components/layout/Sidebar.tsx:22-51`; `git ls-tree -r --name-only` |
| V2 | One server action exists. It reads an uploaded file fully into memory, sets no size limit of its own, and calls GraphQL without credentials | [config] | D `src/app/pathways/actions.ts:1, 91-106, 34-42` |
| V3 | That action picks `GRAPHQL_INTERNAL_URL`, then `NEXT_PUBLIC_GRAPHQL_URL`, then `localhost:4000` | [config] | D `src/app/pathways/actions.ts:119-122` |
| V4 | Browser GraphQL goes to `/graphql`, which the dashboard server rewrites to the gateway. No auth link | [config] | D `next.config.ts:7-14`; `src/lib/apollo-client.ts:6-10, 37` |
| V5 | The dashboard has no authentication: a search of `src` and `next.config.ts` for auth, bearer, cookie and `x-user` terms finds nothing | [config] | `git grep -nilE "auth(enticat\|oriz)\|x-user\|bearer\|cookie" bc6ba48 -- src next.config.ts` → exit 1 |
| V6 | The dashboard starts with `next start -p 3001`, with no host given | [config] | D `package.json:8` |
| V7 | With no host given, Next 16.1.6 listens on `0.0.0.0`, that is, on every network interface | [version] | `next@16.1.6` `dist/bin/next:125` (help text of `--hostname`) |
| V8 | The Monaco editor shows positioned markers, but its loader fetches Monaco from a public CDN by default, and the dashboard does not override that | [config] + [version] | D `src/components/editor/JsonEditor.tsx:5, 52-71`; no `loader.config` in `src`; `@monaco-editor/loader@1.7.0` `lib/cjs/config/index.js:7` |
| V9 | pathway-service opens a PostgreSQL pool and a Redis client at boot and hands both to every resolver | [config] | G `apps/pathway-service/src/index.ts:34-50, 61-71` |
| V10 | pathway-service takes user and role from request headers, with permissive defaults (AD-1) | [config] | G `apps/pathway-service/src/index.ts:62-63`; `docs/AUTHORIZATION_DEBT.md:12-25` |
| V11 | Its schema is one static file with 24 queries and 29 mutations, loaded at boot. There is no per-operation switch | [config] | G `apps/pathway-service/src/index.ts:52-55`; `schema.graphql:1470, 1584`; counts from AV-A0 |
| V12 | Gateway: introspection on, no authentication, 10 MB JSON limit, no `context` function, listens on all interfaces | [config] | G `gateway/index.js:44-47, 53-73, 80` |
| V13 | `startStandaloneServer` (used by pathway-service) accepts any CORS origin and JSON bodies up to 50 MB | [version] | `@apollo/server` 4.12.0 and 4.12.2, `dist/cjs/standalone/index.js:19` (files identical). pathway-service itself has no lockfile (`^4.3.3`), so its installed version is [unverified] |
| V14 | The library is `private`, version `0.0.0-experimental`, with one runtime dependency (`canonicalize` 2.1.0). Outside tests it imports only `node:crypto`; the CLI under `src/try` also uses `node:fs` and `node:path` | [config] | G `libs/pathway-language/package.json:3-4, 20-22`; `src/try/try-ppl.ts:14-15`; merge-readiness `M1.md:61` |
| V15 | The library contains no network, database, `eval` or dynamic `import()` code | [config] | `grep -rnE "\beval\(\|new Function\|import\(" libs/pathway-language/src` outside tests → none; imports as V14 |
| V16 | A compiled package is valid only in the process that produced it | [config] | G `libs/pathway-language/src/compile/compile.ts:93-100` |
| V17 | `try:ppl` runs one program against one scenario, exits 0/1/2/3/70, and has no expectation input | [config] | G `libs/pathway-language/src/try/try-ppl.ts:34, 44-54` |
| V18 | PPL CI tests Node 22 and 24. The pathway-service image runs Node 18, which the library's own guide says is not verified | [config] | G `.github/workflows/ppl-ci.yml:39`; `apps/pathway-service/Dockerfile:2, 77`; `libs/pathway-language/try/README.md` § Setup |
| V19 | No service, gateway, shared, deploy, k8s or script file refers to the library | [config] | `git grep -n pathway-language -- apps gateway shared deploy k8s scripts` → exit 1 |

### 1.2 X2: does the gateway forward caller headers? Resolved for the repository's Node gateway

AV-A0 left this open ([AV-A0 § 7](AV-A0.md#7-ui-and-integration-boundaries)). The absence of custom forwarding code proves nothing by itself, so the default behaviour was read in the locked source.

**Version matching.** `gateway/package-lock.json` locks `@apollo/gateway` 2.11.2 and `@apollo/server` 4.12.2. Both tarballs were downloaded from the npm registry, their SHA-512 matched the lockfile's `integrity`, and they were unpacked and read without being executed or installed.

**What the source does.**
1. `gateway/index.js:36-39` gives no `buildService`, so the gateway builds a plain `RemoteGraphQLDataSource` with only a URL (`@apollo/gateway` `dist/index.js:509-518`).
2. For each subgraph call it builds a new request with `query`, `variables`, `operationName` and `http`. `http` is undefined, or holds one header, `apollo-federation-include-trace` (`dist/executeQueryPlan.js:313-332`). The caller's request is passed separately, as `incomingRequestContext`.
3. The data source copies headers only from that new request, adds `Content-Type`, and then calls `willSendRequest` if one is configured. None is (`dist/datasources/RemoteGraphQLDataSource.js:33-47`).

**Finding [version].** Through this gateway, a caller's `x-user-id`, `x-user-role`, `authorization` and cookies do **not** reach pathway-service. It always sees its defaults, `PROVIDER` and the development provider ID. The root lockfile's `@apollo/gateway` 2.13.0 has a byte-identical data-source file and the same call at the same lines.

**What this does not mean.**
- It is not a protection. Every anonymous caller is served as `PROVIDER`.
- pathway-service reached directly still believes any header. `docker-compose.yml:786` publishes port 4016, and `docker-compose.prod.yml` has no pathway-service entry that removes it.
- The k8s configuration uses a different gateway, Apollo Router, configured to forward **every** header (`k8s/base/router/apollo-router.yaml:21-25`). There the answer is the opposite. No k8s file defines pathway-service, so that path is configuration only.
- The version actually installed on any host is [unverified]. The range `^2.10.0` admits versions that were not read.

**Consequence for this slice.** A header-based check would be both forgeable (AD-1) and, behind the Node gateway, unable to see the header at all. No option below uses one.

### 1.3 Deployment evidence

| Source | What it shows | Status |
|---|---|---|
| G `deploy/nginx.conf:57-86`, `deploy/setup-vm.sh:125-130` | A public HTTPS host proxying straight to the dashboard on 3001 and another to the gateway on 4000. No user check, no address restriction. Firewall opens 22, 80, 443 to all | [config]; whether in use is [unverified] |
| G `deploy/ecosystem.config.js:7-18, 208-220` | The dashboard process is given the database password, Redis password and an API key in its environment | [config]; whether in use is [unverified] |
| G `.github/workflows/cd-deploy.yml:3-5, 47-55` | Every push to `main` redeploys the staging compose stack | [config]; noted in merge-readiness `M1.md:71`; whether the secrets are set is [unverified] |
| G `k8s/components/ingress/ingress.yaml:13-23` | A public host for the dashboard | [config]; use is [unverified] |
| Workspace `CLAUDE.md` | Describes a manually deployed live host running pathway-service, gateway and dashboard behind a public proxy, on the same machine used for development | **Untracked local guidance**, not repository evidence. `git ls-files` lists no `CLAUDE.md` |

No service, process, proxy or database was queried. Nothing here states what is live.

**No tracked configuration shows a network restriction in front of the dashboard.** Every deployed variant in the repository is public by design.

## 2. Why the browser cannot run it

Five source files import `createHash` from `node:crypto` (AV-A0 § 7), which browsers do not provide. Making it run there would need either a replacement hash implementation or a bundler substitute inside code whose digests are accepted contracts (R-SEM-1), and would create a second build of the evaluator to prove equal (R-SEM-2). A browser tab also gives weaker control over runaway execution. Excluded for the trial. It would be reconsidered only if the library itself gained a reviewed browser build.

## 3. Options

All options assume the library work of AV-B1a–B10 exists. "New" means beyond that.

### 3.1 Data flows

```text
A  Browser ─► dashboard /graphql rewrite ─► gateway :4000 ─► pathway-service :4016 ─► PPL library
                                                             (holds DB pool + Redis)

B  Browser ─► dashboard server action ─► submission step ─► child process (PPL library) ─► compare ─► report
             (same process as the UI)                        program + cases + config only

C  Browser ─► dashboard server action ─► PPL testing service (own process/container) ─► PPL library

D  Terminal: CLI ─► report.json          Browser ─► dashboard page (file picker) ─► rendered report
```

### 3.2 Architecture comparison

| Criterion | A. GraphQL in pathway-service | B. Dashboard server action + packaged library | C. Separate PPL testing service | D. CLI + static viewer |
|---|---|---|---|---|
| **Repository changes** | G: schema, resolvers, conditional schema loading, Dockerfile, package link. D: page, operations | G: bounded-runner module, pack script. D: one route, server actions, vendored package | G: new app, Dockerfile, health check. D: page, client | D: one viewer page |
| **Package distribution** | Local path link inside G. The Dockerfile copies only named folders (`apps/pathway-service/Dockerfile:10-12`), so it must change; the `workspace:*` form used for siblings is rewritten by `sed` there (`:33-34`) | One `npm pack` tarball committed to the dashboard and referenced as `file:`. `npm publish` is refused for a `private` package, and git dependencies cannot name a sub-folder | Path link inside G, built into its image | None: the CLI runs from a G checkout |
| **Version pinning** | Whatever commit the service was built from | Tarball hash fixed in the dashboard lockfile; G commit recorded inside the package | Image digest or commit | G commit checked out |
| **Same result as CLI and CI** | Same source, but Node 18 in the image versus 22/24 in CI (V18) | Same built files as the CLI; run on Node 24 | Same source, chosen Node | It is the CLI |
| **Process and isolation** | In the live clinical process unless a child process is added. Evaluation is synchronous, so a slow program would stall every other request | Child process per run | Own process; a container adds memory and network isolation | Own process |
| **File handling** | File contents become GraphQL strings | Form upload held in memory; attachment stays in the browser | As B, then a second hop | CLI reads local paths; viewer reads one report file |
| **Network boundary** | Everything that reaches the gateway or port 4016 | Everything that reaches the dashboard port | Dashboard port plus the new service port | Dashboard port, viewer only |
| **Database access** | Pool and Redis client in the same process | None in the dashboard code; its environment may carry credentials (§ 1.3), so the child gets an empty environment | None | None |
| **Authentication** | None available (AD-1) | None available; depends on D-AV-05 | Same, plus service-to-service trust | Operating-system login |
| **Resource controls** | Global 10 MB and 50 MB body limits; time and memory only with a child process | Time, input, output, concurrency; memory mostly (§ 7.3) | All, with a container | Time and memory by hand |
| **Exposure through existing infrastructure** | Highest. New fields join the public graph and appear in introspection; reachable by any gateway client, not only the page | Medium. Reachable wherever the dashboard is, even without opening the page | Medium. As B, plus the service port | Lowest. Nothing executes behind the page |
| **Effect on live services** | Changes a live clinical service, its image and its schema; needs its rebuild and restart, and gateway recomposition | None to pathway-service or gateway. The dashboard gains a dormant package if merged to `master` and redeployed | None, if never deployed there | None |
| **Side effect of merging** | A push to `main` redeploys staging (§ 1.3) | Library half: push to `main` redeploys staging with unchanged image content. UI half: `master`, no workflow in that repository | As A for a new image | As B, smaller |
| **Operational burden for the trial** | Highest: PostgreSQL, Redis, pathway-service, gateway with eleven other subgraphs disabled, dashboard | Lowest with a Run button: the dashboard alone | Two processes | Lowest overall, but terminal use |
| **Testing and review burden** | Highest: must re-prove a live service unchanged | Moderate: boundary tests in G, page tests in D (which has none today) | Moderate to high: B's plus a service, image and transport | Lowest |
| **Failure handling** | A crash takes down pathway resolution | A crash ends one child; the page reports it | A crash affects only the service | Exit code in a terminal |
| **Remove or disable** | Schema change and redeploy | Flag off, or remove one route folder and one dependency | Stop the service | Delete one page |
| **Author experience** | Complete | **Complete** | Complete | **Incomplete:** the author must run a command and import its output |

A small consequence of the dashboard's rewrite: under A, page traffic would also be cut at 30 seconds by Next's proxy default (`next@16.1.6` `dist/server/lib/router-utils/proxy-request.js:33` [version]).

**Fairness note on A.** The child process in B could be used in A as well, and would fix A's time and memory problem. It would not change A's exposure, its shared database credentials, its Node version or its effect on a live service.

**Option D cannot provide the complete import-and-run experience.** The author must leave the page to execute. It still meets the trial's purpose, because [AV-D3](../prompts/AV-D3.md) allows the CLI "as D1 specifies". It is the fallback.

### 3.3 What each option exposes, given AD-1

| Option | Who could execute PPL if the feature were on and no network control existed |
|---|---|
| A | Anyone who can reach the gateway, the dashboard's `/graphql` path, or port 4016. Discoverable by introspection. A role check would not help: headers are forgeable, and dropped by the Node gateway |
| B | Anyone who can reach the dashboard port. Server actions are ordinary POST endpoints. AD-1 is neither used nor widened, because the gateway and pathway-service are not involved |
| C | Anyone who can reach the dashboard port or the service port. AD-1 not involved |
| D | No one through the network. Someone who can log in to the machine |

## 4. Recommended boundary (D-AV-04): option B with a child-process executor

### 4.1 Data flow and boundaries

```text
┌ Browser (trial machine) ────────────────────────────────────────────────────────┐
│ 1 IMPORT  source attachment ── hashed here, never uploaded, never opened         │
│           program · cases · predictions · binding · synthetic-only declaration   │
└───────────────┬─────────────────────────────────────────────────────────────────┘
                │ program, cases, predictions, binding, source FINGERPRINT, declaration
┌ Dashboard server process (Node) ────────────────────────────────────────────────┐
│ 0 GATE    flag on? host allowed? declaration present? sizes within limits?       │
│ 1 VALIDATE structure (B5 cases, B9 commitment)                                   │
│ 2 ASSEMBLE submission: bind, or refuse (B9) ─────── keeps predictions, binding,  │
│                │                                    source fingerprint, policy   │
│   builds a new object holding ONLY {program, cases, configuration}               │
└────────────────┼────────────────────────────────────────────────────────────────┘
                 │ standard input                          ▲ standard output
┌ Child process, one per run ─────────────────────────────┼───────────────────────┐
│ 3 COMPILE (native → existing compiler)   4 EXECUTE each case (B6)                │
│ empty environment · no file writes · no child processes · time and heap limits   │
└─────────────────────────────────────────────────────────┼───────────────────────┘
                 actual results + execution identity ──────┘   child has exited
┌ Dashboard server process ───────────────────────────────────────────────────────┐
│ 5 COMPARE (B7): binding + actual results    6 REPORT (B8/B9): adds provenance    │
└───────────────┬─────────────────────────────────────────────────────────────────┘
┌ Browser ──────▼─────────────────────────────────────────────────────────────────┐
│ 7 PRESENT: Recommendations first; mismatches; evidence; fingerprints; download   │
└─────────────────────────────────────────────────────────────────────────────────┘
```

| Step | Logical boundary | Physical boundary |
|---|---|---|
| 1 Import and structural validation | Knows files, not meaning | Browser, then dashboard process |
| 2 Submission assembly | Only place that sees predictions, binding and source fingerprint before execution | Dashboard process; ends by constructing the child's input |
| 3 Compilation | Program in, package or diagnostics out | Child process |
| 4 Case execution | Package, cases, configuration in; actual results out | **Same** child process, because a compiled package cannot leave it (V16) |
| 5 Comparison | Two finished artifacts in | Dashboard process, only after the child has exited |
| 6 Report generation | Adds submission provenance | Dashboard process |
| 7 Presentation | Displays the report, changes nothing | Browser |

### 4.2 Operations

The page gets three server actions and nothing else:

| Action | Does | Runs the child? |
|---|---|---|
| `version` | Returns library version, G commit, compiler and evaluator identity, limits | No |
| `validate` | Structure, compile and binding checks; diagnostics | Compile only |
| `submit` | Validate, bind, execute, compare, report, in that order, in one request | Yes |

- **No separate "execute" action.** Execution without a commitment and binding must be refused (AVC-C15), and showing results early would move the author past X₀ (SPEC § 6.10).
- **No separate "compare" action.** The server keeps nothing between requests, so a compare action would have to accept "actual results" sent back by the browser, and could no longer tell whether they came from the evaluator. `submit` still reports execution and comparison as separate stages with separate statuses.
- This differs in form from the wording of AV-C2a ("execute" operation) and AV-C4 ("separate operations"). AV-A5b should reconcile it (§ 12).

### 4.3 Reused, and to be built

| Reused | From |
|---|---|
| Compiler, evaluator, case import, executor, comparator, renderer, submission step | Library, AV-B1a–B10. No second implementation |
| Exit-code classes 0/1/2/3/70 as the child's result classes | `try-ppl.ts:34` |
| Dashboard layout, navigation pattern, upload pattern, server-action pattern | D `Sidebar.tsx`, `UploadPathwayButton.tsx`, `actions.ts` |
| Marker mechanism, if AV-A5b chooses it | D `JsonEditor.tsx:52-71` (see S-20 on the CDN) |

**Files this design names** (for AV-C2a's *Authorized outputs*, once approved):

| Repository | File | Purpose | Slice |
|---|---|---|---|
| G | `libs/pathway-language/src/testing/boundary.ts` | Limits, child start, timeout, output cap, one-at-a-time lock, result classes | C2a |
| G | `libs/pathway-language/src/testing/boundary-child.ts` | Reads one JSON object from standard input, rejects unknown keys, compiles and executes, writes one JSON object | C2a |
| G | `libs/pathway-language/src/__tests__/testing/boundary.test.ts` | AVC-X08, AVC-X09 and the checks in § 11 | C2a |
| G | `libs/pathway-language/package.json` | A `files` list (today `npm pack` would ship 244 files including sources and tests) and one pack script | C2a |
| G | `libs/pathway-language/scripts/pack-testing.cjs` | Refuses a modified working tree; writes the G commit into the package; sets a unique version | C2a |
| G | `libs/pathway-language/src/index.ts` | One delimited export block | C2a |
| D | `src/app/ppl-testing/` (name set by A5b), `vendor/<package>.tgz`, `package.json`, `package-lock.json`, `Sidebar.tsx` (one entry) | Page, thin server actions, pinned package | C2b–C4 |

`apps/pathway-service/`, `gateway/` and every existing dashboard route stay unchanged.

**Design dependency on AV-A4 and AV-B9.** The submission step must be callable in two halves, *prepare* (validate, bind) and *finish* (compare, report), with execution between them supplied by the caller. If AV-B9 can only call the executor inside its own process, the child boundary does not fit. A4 should state this; nothing in SPEC prevents it.

### 4.4 Version selection

1. One G commit builds one tarball, by a script that refuses uncommitted changes.
2. The version is unique per build (for example `0.0.0-experimental.<commit>`). Today every build is `0.0.0-experimental`, which cannot tell two builds apart.
3. The dashboard lockfile stores the tarball's SHA-512. A changed file fails installation.
4. Every result carries package version, G commit, language version, profile and Node version. The page cannot choose a version.
5. The CLI and the page run the same built files, so parity is a byte comparison (AV-C2a positive control).

### 4.5 Why this option

1. It gives the complete experience with one process to start.
2. It leaves the live clinical service, the gateway and the database alone (OD-8, R-PROD-5), and does not touch AD-1.
3. The author's program cannot stall or crash the dashboard, because it runs in a process that can be killed.
4. The child's input is a short, checkable list. That makes SPEC § 4.4 a physical fact.
5. The runner module knows nothing about Next.js. Wrapping it in a service later (option C) reuses it whole.

This is **not** the current D-AV-04 text, which proposes GraphQL operations in prism-graphql. That proposal was reconsidered against V9–V13 and § 3.3, and is recorded here as an alternative.

### 4.6 What would change the recommendation

| Condition | Then |
|---|---|
| More than one author, or any shared or hosted environment | Option C in a container with no network, before that use |
| A hard network or memory guarantee is required for the first trial | Option C, or run the prepared machine offline |
| The owner does not authorize changes to the dashboard repository | Option D's CLI half; the viewer also needs that repository |
| The author is content with a command line | Option D, and skip C2a–C4 for the trial |
| Verified authentication exists at the gateway and other clients need the operations | Reconsider A with the same child process |
| AV-A4 finds the two-halves dependency (§ 4.3) unworkable | Run the whole submission in the child and weaken the physical separation, which needs a new review, or choose C |

## 5. Execution independence (SPEC § 4)

**What crosses into the child**, and nothing else: the program bytes, the cases, the execution configuration. The compiler and evaluator version is not sent: it is the installed package. The child rejects any other key.

| SPEC § 4.4 item kept outside | Where it lives | Why it cannot reach the child |
|---|---|---|
| Original care-plan attachment | Browser only | Never sent to the server. Only its SHA-256 is |
| Prediction commitment (expected outcomes) | Dashboard process | Not a field of the child's input object; unknown keys refused (AVC-I04) |
| Binding and mappings | Dashboard process | Same |
| Comparison policy | Dashboard process, step 5 | Loaded after the child has exited |
| Human evaluation | Browser download, author's record | Created after the report |

Files, environment and arguments are closed as side channels: nothing is written to disk for the child, its environment is empty, and its argument list is fixed.

**Same rule in each viable option.** A: the resolver would build the same object. C: the service's request body has the same three fields. D: the CLI has no expectations argument. In A, B and C, the caller holds the predictions and the executor does not.

**Why changing an expectation cannot change a result.** Let the identities be, at the logical level SPEC § 6.1 already fixes:

```text
execution identity   = f(program, case inputs, configuration, compiler/evaluator version)
submission identity  = g(source, predictions, binding, program, cases, configuration, versions)
report identity      = h(submission identity, execution identity, actual results, comparison policy)
```

An expectation appears in *g* and *h* only. The evaluator is deterministic and has no clock (AV-A0 S22), so equal execution inputs give equal results.

| The author changes… | Execution fingerprint | Actual results | Submission identity | Report identity |
|---|---|---|---|---|
| An expected outcome | same | **byte-identical** | changes | changes |
| A mapping in the binding | same | byte-identical | changes | changes |
| The source attachment | same | byte-identical | changes | changes |
| Comparison policy | same | byte-identical | — (AV-A4) | changes |
| A case input | changes | may change | changes | changes |
| The program | changes | may change | changes | changes |

This slice does not define fingerprint formats (AV-A3) or comparison rules (AV-A4). AVC-I01, C11, C12 and I04 (AV-B6) and I03 (AV-B9) test the claims.

**One limit.** If AV-A3 lets a case carry a free-text label or description, an author could write an expectation there. It would reach the child as data and change the case fingerprint, but the evaluator does not read it. AVC-P03 requires that an expectation *cannot be expressed* in the case file; AV-A3 owns that.

## 6. Access posture (D-AV-05)

### 6.1 Comparison

| | A. Local only | B. Deployed behind a verified network restriction | C. Wait for verified application authentication |
|---|---|---|---|
| **Who can access it** | Whoever is logged in at the prepared machine | Whoever is on the approved network or tunnel | Named, signed-in users with the right role |
| **From where** | That machine only | Approved devices | Anywhere the application is offered |
| **To install or configure** | Node 24, the two pinned checkouts, the flag, a start command bound to `127.0.0.1` | A non-live host, an access layer that identifies people (VPN, SSH tunnel or an identity-aware proxy), firewall rules, and proof they work | Token verification at the service, claims-based roles, sign-in for the dashboard. AD-1 is open and nothing here is scheduled |
| **Can the cofounder run the intended trial?** | Yes, at the prepared machine | Yes, from their own approved device | Not until that work is done |
| **What stops unauthorized execution** | The operating system: other machines cannot connect to a loopback address | The access layer, not the application | The application |
| **How it handles AD-1** | Sidesteps it: no untrusted caller, no use of role headers, no gateway | Replaces it with an outer check; AD-1 stays open inside | Closes it |
| **Assumptions to verify** | The listener is loopback only; the machine is not the live host; no remote-desktop or tunnel exposes it | Every path is covered, including the application port and `/graphql`; a device outside is refused; the proxy cannot be bypassed | An independent review of the authentication itself |
| **Operational complexity** | Low | Medium | High |
| **Unsupported on purpose** | Links, remote use, several users, server-side history | Public use, unattended use, production data | — |

**None of these is an access control:** a hidden menu entry, an unguessable address, the feature flag alone, client-sent identity headers, or a "synthetic data only" tick-box in the page. They reduce accidents. The design uses some of them for that, and says so.

A proxy or firewall that admits only a content-delivery network's addresses is also **not** posture B: it limits which servers may connect, while every person can still come through.

### 6.2 Recommendation: A, local only

**Conditions before use** (all required; checked by the person preparing the machine and recorded in AV-D1/D3):

| # | Condition | How it is shown |
|---|---|---|
| P1 | The machine is not a live or shared host. The untracked `CLAUDE.md` says the current development machine is also the live host, so it does not qualify | Statement by the operator |
| P2 | The dashboard listens on loopback only: started with `next start -H 127.0.0.1 -p <port>`. The existing `npm start` does **not** do this (V6, V7) | List of listening sockets on the machine; a second device on the same network is refused |
| P3 | Flag set in that machine's start command only, never in a committed file | Repository search |
| P4 | `GRAPHQL_INTERNAL_URL` and `NEXT_PUBLIC_GRAPHQL_URL` unset at build and run, and no gateway running, so the other dashboard pages cannot reach real data | Environment listing; those pages show a load error |
| P5 | Both commits recorded, package hash verified by installation, Node 24 | `version` action output |
| P6 | AV-C5 accepted (end-to-end and fault checks) | Tracker |
| P7 | Participants read and accept: synthetic data only | AV-D1 materials |

**Who can participate.** The physician author named by D-AV-07, a facilitator, and the operator who prepares the machine. One person at a time. The machine may be the author's own computer, if the operator prepares it.

**What remains unavailable.** Any deployed environment, remote access, multiple users, stored history, real patient data, production care plans.

**If the author cannot come to the machine.** Use the CLI on their own prepared computer, or return to the owner for posture B on a non-live host with a tunnel that identifies the user. The executor may not switch posture.

**Conditions for broader deployment later.** All of: (1) the owner approves a new posture and, separately, the deployment; (2) identity is verified, either by closing AD-1 with verified claims or by an identity-aware access layer proven to cover every path; (3) execution moves to option C with operating-system network and memory limits; (4) D-AV-06 is approved if anything is stored; (5) per-user limits and an audit record exist; (6) an independent security review.

### 6.3 The decisions are independent

| D-AV-04 | D-AV-05 | Effect |
|---|---|---|
| Approved | Approved | AV-C2a and AV-C2b gates open (C2b also needs EXT-ADMIN; both need their prerequisites) |
| Approved | Changes requested | C2a can proceed, since the runner has no network surface. C2b waits |
| Changes requested | Approved | Local-only applies to A, B, C or D unchanged. C2a waits |
| Changes requested | Changes requested | Language and testing lanes continue; the UI waits |

## 7. Safeguards

### 7.1 Specification

"Enforced" describes the later implementation, never today. Nothing is enforced now.

| # | Safeguard | Specification for the recommended design |
|---|---|---|
| S-1 | File types | Program `.ppl`; cases, predictions, binding `.json`; attachment `.pdf`, `.docx`, `.txt`, `.md`. One file per slot, except one attachment. Extension is a convenience check. The real check is that each executable file parses as its format, in strict UTF-8 |
| S-2 | File sizes | § 7.3 |
| S-3 | Combined size | § 7.3, checked before parsing |
| S-4 | Case and record counts | § 7.3 |
| S-5 | Program complexity | § 7.3: declarations and nesting depth, checked by the parser before compilation |
| S-6 | Time | Wall-clock limit on the child, ended with a kill signal that cannot be caught. No partial results are returned |
| S-7 | Memory | V8 heap limit on the child, plus an output cap. Heap only: see § 7.3 |
| S-8 | Concurrency | One run at a time per server. A second is refused with "a run is in progress", not queued |
| S-9 | Input validation | Exact keys, required fields, no defaults, existing depth limit of 32 for records (`s1/payload.ts:71`) |
| S-10 | Malformed or partial submissions | Refused with a named reason. Never executed, never shown as passed |
| S-11 | Synthetic-only declaration | Required field of **every** `validate` and `submit` request, checked on the server and recorded in the report. It records responsibility. It cannot detect real data |
| S-12 | No PHI | Notice on the page and in trial materials; no field for a name, date of birth or record number is offered; contents never logged. **No automated PHI detection is claimed** |
| S-13 | No network from the executor | No network code in the library (V14, V15); an automated check on the packed files that only allowed modules are imported; AVC-X09. Not a hard block in B (§ 7.3) |
| S-14 | No database from the executor | No client library in the package, empty environment, no credentials. AVC-X09 |
| S-15 | Attachment | Stays in the browser. Hashed with the browser's built-in SHA-256, available on `localhost`. Never opened, converted or rendered; a text file may be shown as plain text |
| S-16 | Temporary storage | None planned: request in memory, child through standard input and output. If a future change needs a file: private directory, deleted on every exit path, and a new review |
| S-17 | Logging and errors | Logs hold run ID, stage, outcome class, duration, sizes, fingerprints. Never contents, diagnostic text quoting the input, or stack traces. The author sees a plain message and the run ID. No third-party telemetry |
| S-18 | No persistence | Nothing stored on the server or in browser storage unless D-AV-06 approves it. Downloads are the author's own action |
| S-19 | Off by default | One server-side setting read per request. Absent, empty or unrecognized means off. Not a `NEXT_PUBLIC_` name, which would be fixed at build time and shipped to browsers. Off: the page returns not-found **and** each action refuses |
| S-20 | No third-party content in the page | The Monaco loader's CDN default (V8) must not be used here: serve it locally or use a plain read-only view. A script from outside could read the author's documents |
| S-21 | No effect on live workflows | No change to pathway-service, gateway, database or existing routes; no GraphQL call from the page |
| S-22 | Fixed version | § 4.4 |
| S-23 | Host check | With the local posture, every request must name the expected local host and port. This stops a hostile website from reaching the page through a rebound domain name, and stops accidental publication behind the repository's proxy, which forwards the public host name (`deploy/nginx.conf:81`). It is an accident brake, not an access control |

### 7.2 Option-by-safeguard matrix

**Full** = the option can enforce it completely once built. **Part** = enforceable with the stated gap. **No** = not enforceable inside that boundary. **n/a** = the situation cannot arise. Rows in bold are the SPEC § 7 minimum safeguards.

| Safeguard | A. pathway-service | B. Server action + child process | C. Separate service (container) | D. CLI + viewer |
|---|---|---|---|---|
| **File-type limits** (S-1) | Full, in resolver | Full, in gate and parser | Full, in both | Full, in CLI |
| **File-size limits** (S-2) | Part: checked after 10 MB / 50 MB bodies are already parsed | Full | Full | Full |
| Combined limits (S-3) | Part: same | Full: below Next's own 1 MB action limit | Full | Full |
| Case count, complexity (S-4, S-5) | Full | Full | Full | Full |
| **Execution time** (S-6) | No in-process: synchronous evaluation cannot be interrupted. Full with a child | Full | Full | Full |
| **Memory** (S-7) | No in-process. Part with a child | Part: heap limited, off-heap not | Full, container limit | Part |
| Concurrency (S-8) | Full per instance | Full per instance | Full | Part: the user can start two |
| Input validation, malformed input (S-9, S-10) | Full | Full | Full | Full |
| **Synthetic-only declaration** (S-11) | Full as a required field | Full as a required field | Full as a required field | Full as a required argument |
| **No PHI** (S-12) | No detection. Real data is one service away | No detection | No detection | No detection |
| **No network from the executor** (S-13) | No in-process: the service itself uses the network | Part: by absence of code and tests | Full: container without network | Part: as B |
| **No database from the executor** (S-14) | No in-process: pool and Redis are in the same process. Part with a child | Full: no client, no credentials | Full | Full |
| Attachment handling (S-15) | Full if kept in the browser | Full: kept in the browser | Full if kept in the browser | Full: CLI only hashes it |
| Temporary storage (S-16) | Full: none | Full: none | Full: none | n/a: the user's own files |
| Logging and redaction (S-17) | Part: gateway and proxies also handle the content | Full in our code; Next logs its own errors | Part: two services | Full |
| **Retention per D-AV-06** (S-18) | Full, but storage is one call away | Full: no store present | Full | Part: files stay where the user puts them |
| **Disabled by default** (S-19) | Part: needs conditional schema, or the fields stay visible in introspection | Full | Full: not started | Full: nothing runs |
| **Access per D-AV-05: local only** | Part: gateway and service listen on all interfaces today | Full with P2 | Part: two listeners to restrict | Full |
| Access per D-AV-05: network restriction | Part: also restricts or bypasses existing gateway users | Part: same port as the rest of the dashboard | Full: its own port | n/a |
| **No effect on live workflows** (S-21) | No: same process and schema | Full | Full | Full |
| Version selection (S-22) | Part: Node 18 image | Full | Full | Full |
| No filesystem access from the executor | No in-process | Part: Node permission flags, by Node's own statement not a defence against hostile code | Full: read-only container | Part: as B |

### 7.3 Numerical limits

**Observed**, on a scratch copy of the library at the claim commit, Node 20.20.0, one development machine, with the script in [§ Measurement script](#measurement-script). These size the limits. They are not a benchmark or an acceptance result.

| Observation | Value |
|---|---|
| Largest tracked program / scenario / conformance fixture | 7,151 / 2,272 / 10,322 bytes |
| Generated program, 300 declarations | 125,046 bytes; about 0.1 s for compile plus one case; 394,009 result bytes |
| Generated case, 1,000 records | 361,256 bytes; about 0.4 s; 861,084 result bytes |
| Expression nested 1,000 deep / 20,000 deep | Compiles / **throws `RangeError`** (stack overflow; the compiler has no depth limit of its own) |
| Child in an endless loop, 15 s limit | Killed at 15.0 s |
| Child filling the heap, 128 MiB limit | Aborted after about 1 s |
| Child allocating 512 MiB outside the heap, same limit | **Not stopped** |
| Child reading a file outside its allowance, permission flag on | `ERR_ACCESS_DENIED` |
| Child opening a network connection, permission flag on | **Allowed** |

Node's documentation agrees: `--permission` is stable from v22.13 and v23.5, covers files, child processes, workers, WASI and add-ons, and "does not protect against malicious code"; network control (`--allow-net`) first appears in v25.0.0 as "Active development" (nodejs.org `api/permissions` and `api/cli`, v24.x and v25.x, read 2026-12-21). CI runs 22 and 24.

**Proposed.** All are constants in one file. Whether they are right is for the named slice to test.

| Limit | Proposed | Why | Later test |
|---|---|---|---|
| Program | 128 KiB | 18 times the largest existing program; about 300 declarations | C2a: at, below and above the limit |
| Declarations | 300 | The largest size measured | C2a |
| Nesting depth, program | 64 | Far above any existing program; far below the observed overflow | B1b or C2a: 64 accepted, 65 refused, never `RangeError` |
| Cases file | 384 KiB | 100 cases at 3.9 KB each; the largest existing scenario is 2.3 KB | C2a |
| Cases per submission | 100 | Enough to flip every condition of a small plan once; a person must review them all | C2a; D1 confirms it suits the trial |
| Records per case | 50 | Largest case measured was 1,000; 50 is generous for a hand-written patient | B5 or C2a |
| Predictions | 256 KiB | 100 cases with citations and rationale | C2a, after AV-A3 fixes the format |
| Binding | 64 KiB | IDs and fingerprints only | Same |
| Whole request | 900 KiB | Below Next's default 1 MB for server actions (`next@16.1.6` `action-handler.js:554-566` [version]), so the dashboard's global setting, shared with pathway upload, need not change | C2b: refused before parsing |
| Attachment | 10 MiB, one file | Held in the browser only | C3 |
| Time per `submit` / `validate` | 30 s / 10 s | The largest shapes (300 declarations over 100 cases) extrapolate to roughly 10 s | C2a: endless and slow programs; C5 on the real trial machine |
| Child heap | 512 MiB | Far above the sizes measured, and small for a laptop | C2a: heap exhaustion becomes "execution failed" |
| Child output | 16 MiB | 300 declarations over 100 cases would be about 39 MB and is refused with "result too large"; 60 declarations over 100 cases, about 8 MB, fits | C2a |
| Concurrent runs | 1 | One author | C2a |

### 7.4 What option B can and cannot enforce

| Resource | Enforceable? | By what | Gap |
|---|---|---|---|
| Time | Yes | Kill signal from the parent | None known on Linux and macOS. Windows behaviour is [unverified] |
| Memory | Mostly | V8 heap limit | Memory outside the heap, and the dashboard process itself, bounded only by input and output limits |
| Files | Mostly | Permission flag: read its own package and that package's one dependency, write nothing | Not a defence against hostile *code*; PPL is data to an interpreter, and the package is ours |
| Child processes, workers | Mostly | Permission flag | Same |
| Network | **No** | Absence of code, import check, AVC-X09 | Needs option C, an offline machine, or a future Node version |

## 8. Failure modes

### 8.1 Ways execution could become exposed by accident

| | Way | Prevented by | What is left |
|---|---|---|---|
| X-1 | **The flag is on where it should not be**: a copied environment file, or a page built with the flag on and served as static content after it is turned off | Read per request, not at build; page never pre-rendered; off unless exactly the expected value; refuses if the posture is `local` and the host is not local (S-19, S-23); never in a committed file (P3) | Someone sets both on a public host deliberately |
| X-2 | **The page is hidden but its actions still answer.** A server action is a POST endpoint, callable without opening the page. Next compares `Origin` with the host but, when `Origin` is absent, only records a warning and continues (`action-handler.js:387-390` [version]) | Every action repeats all of step 0; the menu entry is never the control | Anyone who can reach the port while the flag is on. Closed only by D-AV-05 |
| X-3 | **"Local" is not local.** The normal start command listens on every interface (V6, V7), so anyone on the same Wi-Fi could connect | Dedicated start command bound to `127.0.0.1` (P2); socket check and second-device check before each session | Someone uses `npm start` out of habit: the host check refuses other host names, but a caller can forge that header |
| X-4 | **It rides along with a normal deployment.** Once merged to dashboard `master`, the next routine redeploy installs the package on the live host | Off by default. The trial can run from the feature branch, so merging to `master` is not needed for it and stays a separate owner choice | Dormant code on a live host, one setting away from X-1 |
| X-5 | **A website the author visits calls the local page** | Origin comparison for ordinary cross-site posts; host check for rebound names | None known |

### 8.2 Negative controls and failures

"Owner" is the slice that must later test it.

| Trigger | Expected behaviour | Enforced at | Residual risk | Owner |
|---|---|---|---|---|
| Execution attempted while disabled | Page not found; actions refuse; no child starts | Step 0, in every action | See X-1 | C2b (AVC-X07) |
| Direct call bypassing the page | Same checks and limits as the page. No weaker path | Step 0 and `boundary.ts` | Reachability is posture, not code | C2a, C2b |
| Oversized or invalid input | Refused with file and reason before the child starts | Next body limit, step 0, B5 | Next's own 413 message is technical; A5b supplies copy | C2a (AVC-X08), C3 (AVC-X01) |
| Deeply nested program | "Nested too deeply", with position | Parser limit; the child contains any overflow | Applies to JSON input too until native-only | B1b, C2a |
| Active or hostile content in the attachment | Nothing happens: not uploaded, opened or rendered | Browser page | The author's own PDF reader | C3 |
| Expectations supplied as execution input | Refused as an unknown key; nothing runs | `boundary-child.ts`, B6 | Free text in cases (§ 5) | B6 (AVC-I04), C2a |
| Real patient data imported by hand | **Not detectable.** Declaration required; nothing stored or logged | People and procedure | Real data on one local machine and in downloads. Real risk, accepted by training only | D1, facilitator in D2/D3 |
| Execution against live patient records | Impossible by construction: no client, address or credential; cases come only from the file | Child environment, P4 | Other dashboard pages, if P4 is ignored | C2a (AVC-X09), D3 checklist |
| Resource exhaustion | Child killed; "stopped: time or memory limit"; no partial results; next run works | `boundary.ts` | Off-heap memory | C2a (AVC-X08) |
| Compiler or evaluator defect | "Execution failed", never a mismatch and never patient uncertainty; run ID shown | Child exit class 70; B6, B7 | A wrong answer without a crash. That is what E2 tests | C2a, C4 (AVC-X02) |
| Partial submission (missing predictions, binding or declaration) | Refused, or "incomplete"; never passed | B9, step 0 | None known | B9 (AVC-C15, C16), C3 |
| Inputs or results persisted unexpectedly | Files, caches and logs contain no content after a run | No write permission in the child; no store; S-17 | Browser downloads and history; process crash dumps | C2a, C5: search the machine for a marker string after a run |
| Browser closed mid-run | Child ends at its limit; the lock is released; nothing kept | `boundary.ts` | Up to 30 s of work | C2a |
| Tampered report file | The report's fingerprints no longer match a re-run | Reviewer re-runs one revision with the CLI (AV-D3) | A report is not signed | D3 |

## 9. Decision proposals

Both are **proposed**. Silence is not approval.

### 9.1 D-AV-04 — Execution boundary

> **Proposal.** The testing page runs PPL through server actions in the existing admin dashboard. They use a version-pinned package of `libs/pathway-language`, built from one recorded prism-graphql commit, and execute every program in a separate short-lived process that receives only the program, the synthetic cases and the execution configuration. pathway-service, the gateway and the database are not involved.

- **Reasons, alternatives and tradeoffs:** §§ 3.2, 4.5. **Reused and required work:** § 4.3. **What would change it:** § 4.6.
- **Effects on existing systems:** one new route and one dependency in the dashboard. No existing route, service, schema or global setting changes. Merging to `master` is not needed for the trial.
- **Accepted gap:** no hard network block for the executor and an incomplete memory limit (§ 7.4), acceptable for one author on one local machine running our own interpreter.
- **Also approved with it:** the files in § 4.3 and the limits in § 7.3 as starting values.

**Owner's answer needed:** approve; approve with changes (say which option, or which limit); or reject.

### 9.2 D-AV-05 — Access posture

> **Proposal.** For the initial author trial the page is available only on one prepared, non-live machine, bound to that machine's loopback address, with the feature switched on only there, and only while conditions P1–P7 (§ 6.2) hold. No deployed environment has it on. Any wider access is a new owner decision that first meets the conditions for broader deployment in § 6.2.

- **Who can take part, what is unavailable, later conditions:** § 6.2. **Alternatives:** § 6.1.
- It holds whichever D-AV-04 option is chosen.

**Owner's answer needed:** approve; choose B (then name the host, the access layer and who verifies it); or choose C (then the UI part of the trial waits for authentication, and the CLI can be used meanwhile).

### 9.3 Related owner inputs, not decided here

1. **EXT-ADMIN:** authorization to change `prism-admin-dashboard`, needed for AV-C2b.
2. **The trial machine:** whose it is, and that it is not the live host.
3. **Merging:** whether dashboard work may merge to `master` before the trial. Recommendation: no.
4. **D-AV-06:** retention, through AV-A5b. This design assumes download only.

## 10. Unverified assumptions

| # | Assumption | Who verifies |
|---|---|---|
| U1 | What is deployed now, with which package versions, settings, ports and network controls. Not inspected | Whoever proposes any deployment |
| U2 | A trial machine can run the dashboard with no gateway. Expected, because the layout only creates an Apollo client (D `layout.tsx:26-33`); not run | C2b |
| U3 | Next bundling leaves the child's entry file at a findable path in the installed package | C2b, first task |
| U4 | Building the dashboard needs internet access once, for `next/font/google` (D `layout.tsx:2`) and `npm install` | Operator, before the session |
| U5 | The trial machine's operating system. Observations here are Linux only | D1, C5 |
| U6 | AV-B9 can be split into prepare and finish (§ 4.3) | AV-A4, AV-B9 |
| U7 | AV-A3's formats fit the size limits, and accept a source fingerprint computed in the browser. SPEC § 6.7 allows a fingerprint in place of the source | AV-A3, C3 |
| U8 | Memory and time figures hold for native parsing, which does not exist yet | C2a |
| U9 | Unread `@apollo/gateway` versions in `^2.10.0` behave like 2.11.2 and 2.13.0 | Anyone who relies on § 1.2 for another version |

## 11. Later implementation acceptance checks

Not run. Each needs a failing counterpart (CASES preamble).

| # | Check | Failing counterpart | Slice |
|---|---|---|---|
| A1 | Two runs with different predictions, binding and source fingerprint give byte-identical child input and output | Variant that forwards predictions | B6, C2a |
| A2 | Child refuses `predictions`, `binding`, `source`, `policy` or any unknown key | Variant that ignores unknown keys | C2a |
| A3 | Every limit in § 7.3 refuses at limit + 1 and accepts at the limit | Limit raised to infinity | C2a (AVC-X08) |
| A4 | Endless, heap-filling, deeply nested and oversized-output programs each end as "execution failed" or a refusal, and the next run succeeds | Child without limits | C2a |
| A5 | Child environment is empty; a file read outside the package is refused | Inherited environment | C2a |
| A6 | Packed files import only the allowed modules | A seeded `node:net` import is caught | C2a (AVC-X09) |
| A7 | Page output equals CLI output for the same inputs and package | Different package build | C2a |
| A8 | Flag absent, empty or misspelled: page not found **and** each action refuses when posted directly | Inverted check; page-only check | C2b (AVC-X07) |
| A9 | Flag changed after build takes effect without rebuilding | Pre-rendered page | C2b |
| A10 | Wrong host refused; second device cannot connect | `npm start` in place of the trial command | C2b, C5, D3 checklist |
| A11 | Missing synthetic declaration refused on the server | Page-only check | C2b |
| A12 | A marker string in every input is absent from logs, temporary folders and browser storage after success, failure and timeout | A seeded log line is caught | C5 |
| A13 | The page loads nothing from another host | CDN loader | C3 |
| A14 | Existing dashboard routes, and pathway-service and gateway files, are unchanged | — | C2a, C2b diffs |

## 12. Consequences for other slices

I changed none of these files.

| If approved | Then |
|---|---|
| D-AV-04 | [ROADMAP § Shared files](../ROADMAP.md#shared-files-and-concurrency) needs a planning correction: AV-C2a becomes a writer of `libs/pathway-language/src/testing/boundary*`, `package.json` and `index.ts`, and `apps/pathway-service/**` has no writer. SPEC § 7's *Integration boundary* paragraph is labelled proposed and is superseded by the approval |
| D-AV-04 | [AV-C2a](../prompts/AV-C2a.md)'s regression on "the service's existing test suite" becomes the library suite. Its operations become § 4.2's; the library keeps the plain executor for CLI and tests |
| D-AV-04 | AV-A5b reconciles [AV-C4](../prompts/AV-C4.md)'s "execute then compare as separate operations" with one `submit` that reports separate stages |
| Either | AV-A4 states the two-halves requirement (§ 4.3) |

## Claims by evidence class

This is a specification. It provides no evidence of class E1–E7 about the language, evaluator or author.

| Claim | Evidence class (SPEC § 5) | Label | Evidence |
|---|---|---|---|
| Current architecture, V1–V19 | none (source reading) | [code] | § 1.1 |
| The Node gateway does not forward caller headers | none (locked-source reading, not run) | [code] | § 1.2 |
| Node permission and heap limits behave as stated | none (documentation plus scratch observation on Node 20) | [code] | § 7.3 |
| Boundary, posture, safeguards, limits | none | [proposed] | §§ 4, 6, 7, 9 |
| Live deployment state | none | [unknown] | U1 |

## Acceptance accounting

| Case / requirement | Expected | Evidence | Status |
|---|---|---|---|
| AVC-P05 | At least three options against every SPEC § 7 safeguard, and what each exposes given AD-1 | Four options: § 7.2 (SPEC rows in bold), § 3.3 | pass (claimed) |
| Prompt: positive control | Path and line for every claim about the current system | § 1, evidence kinds stated | pass (claimed) |
| Prompt: negative control | Three ways the recommended option could expose execution, and their safeguards | § 8.1, five ways | pass (claimed) |
| Prompt: required work 1–5 | Options, per-option detail, postures, safeguards, recommendation | §§ 3, 6, 7, 9 | pass (claimed) |
| AV-A0 X2 | Header forwarding addressed | § 1.2 | resolved for the repository's Node gateway; deployed version unverified |
| R-UI-3, R-PROD-5 | Safeguards and isolation specified | §§ 4, 6, 7 | specified, not implemented |

## Controls and faults

Fault injection does not apply to a specification slice (prompt). The negative controls are § 8. The scratch observations in § 7.3 include three limits that did *not* hold (off-heap memory, network, nesting), and the design reports them as gaps.

## Verification

Tools: Node v20.20.0, npm, Python 3, git. CI's Node 22 and 24 are not installed here.

| Command | Result |
|---|---|
| `git ls-remote origin master` in the dashboard repository | `bc6ba48779ae711cd423eeeecc24d8f807f0d58c` |
| `check-pack.py`, `check-pack.py --next` before the claim | PASS; EXECUTE AV-A1, AV-A3, AV-A5a |
| SHA-512 of `@apollo/gateway` 2.11.2 and 2.13.0, `@apollo/server` 4.12.2 and 4.12.0, `next` 16.1.6 and `@monaco-editor/loader` 1.7.0 tarballs against the tracked lockfiles | All match |
| Measurement script below, on a scratch copy built with `npm ci --ignore-scripts` and `npm run build` | § 7.3 |
| `npm pack --dry-run` on that copy | 244 files, 650 kB |
| `check-pack.py`, `check-pack.py --base ea30a9c…`, `git diff --check`, link check, after the final edit | In the submission commit description |

**Not run:** the full library suite, any dashboard build or lint, any service, any probe of a deployed system, any Node 22 or 24 check. None is required for this slice, and live checks are out of scope.

### Measurement script

Extract the block below to a file and run `node <file> <built copy of libs/pathway-language>`. It uses no fixed paths and contacts only a listener it opens itself. Timings vary by machine.

```js
// AV-A5a sizing observations. Usage: node a5a-measure.cjs <built pathway-language dir>
const { spawnSync } = require('node:child_process'), fs = require('node:fs'), path = require('node:path');
const dir = path.resolve(process.argv[2]), role = process.argv[3];
if (role) { // child roles used only by the containment observations
  if (role === 'loop') for (;;);
  if (role === 'heap') { const a = []; for (;;) a.push({ x: [a.length] }); }
  if (role === 'offheap') { const a = []; for (let i = 0; i < 8; i++) a.push(Buffer.alloc(64 << 20, 1)); console.log(`${a.length * 64} MiB off-heap allocated`); }
  if (role === 'read') try { fs.readFileSync('/etc/hostname'); console.log('read allowed'); } catch (e) { console.log(e.code); }
  if (role === 'net') { const n = require('node:net'), srv = n.createServer((c) => c.end()).listen(0, '127.0.0.1', () => n.connect(srv.address().port, '127.0.0.1').on('connect', () => { console.log('network allowed (connected to its own listener)'); process.exit(0); })); }
  if (role === 'env') console.log(`${Object.keys(process.env).length} environment variables`);
} else {
  const L = require(path.join(dir, 'dist/index.js')), { scenarioInput } = require(path.join(dir, 'dist/try/try-ppl.js'));
  const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, 'try', f), 'utf8'));
  const P = read('programs/schematic.ppl.json'), S = read('scenarios/established.json');
  const ms = (f) => { const t = process.hrtime.bigint(), r = f(); return [Math.round(Number(process.hrtime.bigint() - t) / 1e6), r]; };
  const run = (p, s) => L.experimentalExecuteFromRawRecords(L.experimentalCompile(p).package, scenarioInput(s).input);
  run(P, S); // warm up
  for (const n of [1, 50, 1000]) {
    const s = structuredClone(S);
    s.records = Array.from({ length: n }, (_, i) => ({ ...structuredClone(S.records[0]), key: { source: 's1', localId: `r${i}` }, provenance: { acquisition: 'a0', sourceRecordRef: `s1:r${i}:1` } }));
    const [t, o] = ms(() => run(P, s));
    console.log(`records=${n} caseBytes=${JSON.stringify(s).length} compile+execute=${t}ms resultBytes=${JSON.stringify(o).length}`);
  }
  for (const n of [1, 20, 100]) {
    const p = { ...P, nodes: Array.from({ length: n }, (_, i) => JSON.parse(JSON.stringify(P.nodes).replace(/"([qpf])\.demo/g, `"$1.demo${i}`))).flat() };
    const [t, o] = ms(() => run(p, S));
    console.log(`nodes=${p.nodes.length} programBytes=${JSON.stringify(p).length} compile+execute=${t}ms resultBytes=${JSON.stringify(o).length}`);
  }
  for (const n of [1000, 20000]) {
    let expr = { all: [] };
    for (let i = 0; i < n; i++) expr = { all: [expr] };
    let r;
    try { r = L.experimentalCompile({ ...P, applicability: { ...P.applicability, expr } }).outcome; } catch (e) { r = `throws ${e.constructor.name}`; }
    console.log(`nested all() depth=${n}: ${r}`);
  }
  const flag = process.allowedNodeEnvironmentFlags.has('--permission') ? '--permission' : '--experimental-permission';
  for (const c of ['loop', 'heap', 'offheap', 'read', 'net', 'env']) {
    const [t, r] = ms(() => spawnSync(process.execPath, [flag, `--allow-fs-read=${__filename}`, '--max-old-space-size=128', __filename, dir, c], { timeout: 15000, killSignal: 'SIGKILL', env: {}, maxBuffer: 1 << 20 }));
    console.log(`child ${c}: status=${r.status} signal=${r.signal} error=${r.error?.code ?? 'none'} ${t}ms ${String(r.stdout).trim()}`);
  }
}
```

## Judgments for the reviewer to challenge

1. **B over C.** Is "no network code, plus tests" enough for one local author, or should the hard block of option C be required from the start?
2. **The attachment never leaves the browser.** It removes a class of risk and keeps requests small, but its fingerprint is then computed by the page. A reviewer can recompute it from the downloaded file.
3. **One `submit` action**, with no separate execute or compare (§ 4.2), against the wording of AV-C2a and AV-C4.
4. **Local only** excludes a remote author. Is a prepared machine realistic for the cofounder?
5. **X2 by reading source**, not by running the gateway.
6. **The limits** in § 7.3 rest on generated inputs and JSON programs.
7. **The dependency on AV-B9** (§ 4.3): is it consistent with that prompt?

## Remaining work and handoff

- Open: D-AV-04 and D-AV-05, for the owner. They gate AV-C2a, AV-C2b and AV-C5, not this review.
- Next action: independent review of AV-A5a under [REVIEW.md](../REVIEW.md).
- No human observation was sought or received. No clinical claim is made.
