# AV-A0 admin dashboard / service-boundary inventory (read-only)

Sources and pins:
- Dashboard: `prism-admin-dashboard` commit `bc6ba48779ae711cd423eeeecc24d8f807f0d58c` (2026-09-25, "Merge pull request #19 from Prism-Clinical/feat/evaluation-pipeline"). All dashboard line numbers come from `git -C /home/claude/workspace/prism-admin-dashboard show bc6ba48…:<path> | cat -n`. The working tree was not read.
- prism-graphql: worktree `/home/claude/workspace/features/feat-ppl-authoring-validation-workstream/prism-graphql`, HEAD `14ebe59cb0b2cc0e03a51ee36e7aefc56dff102e` (`git merge-base --is-ancestor 6a7be52 HEAD` → true). Line numbers come from `cat -n` on the worktree files.
- Paths prefixed `D:` are dashboard paths at bc6ba48. Paths prefixed `G:` are prism-graphql worktree paths.

## 1. Dashboard app structure

### Routes under src/app (from `git ls-tree -r --name-only bc6ba48`)
| Route | File | Notes | Tag |
|---|---|---|---|
| `/` | D:src/app/page.tsx:1,12 | `'use client'`; `DashboardPage`; pathway list (GET_PATHWAYS) + UploadPathwayButton (line 6, 33) | [code] |
| `/pathways/new` | D:src/app/pathways/new/page.tsx:1 | `'use client'`; JsonEditor (line 11, 150–154), UploadPathwayButton (13, 180–191) | [code] |
| `/pathways/[id]` | D:src/app/pathways/[id]/page.tsx:1 | `'use client'`; editor modes graph/drilldown/careplan/JSON (572–625) | [code] |
| `/pathways/[id]/history` | D:src/app/pathways/[id]/history/page.tsx:1–3 | server component (no 'use client') | [code] |
| `/pathways/[id]/preview` | D:src/app/pathways/[id]/preview/page.tsx:1 + layout.tsx:26–31 (fonts only) + encounter.css | `'use client'` | [code] |
| `/encounter` | D:src/app/encounter/page.tsx:1 | `'use client'`; multi-pathway resolution simulator | [code] |
| `/admin/medications/queue` | D:src/app/admin/medications/queue/page.tsx:1 | `'use client'` | [code] |
| root layout | D:src/app/layout.tsx:18–37 | Providers (Apollo) + Sidebar, no auth wrapper | [code] |
| providers | D:src/app/providers.tsx:5–10 | ApolloProvider only | [code] |
| server actions | D:src/app/pathways/actions.ts:1 | `'use server'` | [code] |
| route handlers (`route.ts`) | none | `ls-tree … \| grep -iE 'middleware\|proxy\.ts\|route\.ts'` → no output | [code] |

Sidebar nav: `/` (D:src/components/layout/Sidebar.tsx:25), `/pathways/new` (:32), `/encounter` (:39), `/admin/medications/queue` (:46).

### package.json (D:package.json)
| Item | Version | Line |
|---|---|---|
| next | 16.1.6 | 20 |
| react / react-dom | 19.2.3 | 21–22 |
| @apollo/client | 4.1.4 | 12 |
| graphql | 16.12.0 | 19 |
| @monaco-editor/react | ^4.7.0 | 14 |
| @xyflow/react | ^12.10.2 | 16 |
| dagre | ^0.8.5 | 18 |
| clsx | 2.1.1 | 17 |
| @heroicons/react | 2.2.0 | 13 |
| dev: typescript ^5, eslint ^9, eslint-config-next 16.1.6, tailwindcss ^4 | — | 24–33 |
| scripts: dev `next dev -p 3001`, build, start `next start -p 3001`, lint `eslint` | — | 5–10 |

There is no `test` script (D:package.json:5–10). `zod` is imported at D:src/lib/pathway-json/validator.ts:1 but is not a direct dependency in package.json. It is present only transitively in package-lock.json:7053 (`node_modules/zod`). [code]

### next.config.ts
- `rewrites()`: `/graphql` → `process.env.NEXT_PUBLIC_GRAPHQL_URL || 'http://localhost:4000/graphql'` (D:next.config.ts:7–14). `devIndicators: false` (:6). There is no other proxy or headers config. [code]

## 2. Editor: JsonEditor.tsx (D:src/components/editor/JsonEditor.tsx)
- `'use client'` (2). Uses `@monaco-editor/react` default `Editor` (5, 75–100), `language="json"` (76), `theme="vs-light"` (77). [code]
- Props: `value: string`, `onChange(value: string)`, `errors?: JsonEditorError[]`, `readOnly?: boolean` (8–17). `JsonEditorError = { message; line?; column? }` (19–25). [code]
- Diagnostic markers: yes. A `useEffect` on `errors` maps them to `IMarkerData` with `MarkerSeverity.Error` and calls `monaco.editor.setModelMarkers(model, 'pathway-validation', markers)` (52–71). A missing line defaults to 1. A missing column marks the whole line (64–67). [code]
- Monaco's built-in JSON diagnostics are on: `jsonDefaults.setDiagnosticsOptions({validate:true, allowComments:false, trailingCommas:'error'})` (35–40). [code]
- The only language is JSON. There is no custom language, tokenizer, completion or hover provider in this file. [code]
- Callers: D:src/app/pathways/[id]/page.tsx:618–623 and D:src/app/pathways/new/page.tsx:150–154 both pass `errors={sync.jsonErrors}`. [code]
- Limitation: `useJsonGraphSync` builds the errors without line or column, using only `{ message: err.message }` (D:src/lib/hooks/useJsonGraphSync.ts:187–189, 254–256; parse error at :176). In practice every validation marker therefore lands on line 1. The marker mechanism supports positions, but no current caller supplies them. [code]
- Errors come from the client-side validator `validatePathwayJson` (D:src/lib/pathway-json/validator.ts:93), which does Zod structural validation (96–100; schema at :68). [code]

## 3. Upload/import mechanisms
| Mechanism | Evidence | Behaviour | Tag |
|---|---|---|---|
| UploadPathwayButton (dashboard + /pathways/new) | D:src/components/dashboard/UploadPathwayButton.tsx:110–121 (`<input type="file" accept=".json,application/json">`), drag-drop 69–104 (only `.json`, line 96), form `action={formAction}` via `useActionState(uploadPathwayAction)` 40–43, 109 | Submits the file to the server action `uploadPathwayAction` | [code] |
| UploadHandler (editor /pathways/[id]) | D:src/components/editor/UploadHandler.tsx:112–118 (`type="file" accept=".json"`), FileReader 23–36, drop 72–84 | Reads the file client-side and calls `onFileLoaded(text)`. The caller is `sync.loadJson` (D:src/app/pathways/[id]/page.tsx:574) | [code] |
| Client-side importPathway mutation (save/publish) | D:src/app/pathways/[id]/page.tsx:198, 231, 281, 446; D:src/lib/hooks/usePathwaySave.ts:25–72 | Sends pathway JSON text through Apollo | [code] |

Search used: `git grep -niE 'type="file"|FileReader|onDrop|importPathway|dataTransfer' bc6ba48 -- src`. The other hits (NodePalette.tsx:17–18, PathwayCanvas.tsx:255–261,472) are React Flow node-palette drag, not file import. Every import path handles pathway JSON only. Nothing accepts any other format.

## 4. Server actions and GraphQL operations
- D:src/app/pathways/actions.ts:1 `'use server'`. It exports one action, `uploadPathwayAction` (91–242). [code]
- Backend call: plain `fetch(endpoint, {method:'POST', headers:{'Content-Type':'application/json'}, body:{query, variables}, cache:'no-store'})` (34–42). The only header sent is Content-Type. [code]
- Endpoint: `process.env.GRAPHQL_INTERNAL_URL || process.env.NEXT_PUBLIC_GRAPHQL_URL || 'http://localhost:4000/graphql'` (119–122). A relative URL is expanded with x-forwarded-proto/host from `headers()` (124–134). [code]
- Operation: `ImportPathway` mutation (19–27), called with modes NEW_PATHWAY (139), then DRAFT_UPDATE (160) on "already exists", then up to 5 NEW_VERSION retries with an auto-bumped version (183–208). Afterwards it redirects to `/pathways/{id}` (237–241). [code]
- Browser-side Apollo client: `uri: '/graphql'` in the browser, `NEXT_PUBLIC_GRAPHQL_URL || localhost:4000` on the server (D:src/lib/apollo-client.ts:6–10). Link chain is `removeTypenameFromVariables → errorLink → httpLink` (37). There is no auth link. [code]

GraphQL operations, by name and file (grep `^\s*(query|mutation|subscription) [A-Za-z]+` over src):
- src/lib/graphql/mutations/pathways.ts: ImportPathway(4), ActivatePathway(46), ArchivePathway(62), ReactivatePathway(75), AddAdminEvidence(88), RemoveAdminEvidence(107), SetSignalWeight(113), SetResolutionThresholds(128)
- src/lib/graphql/mutations/resolution.ts: StartMultiPathwayResolution(225), ResolveConflict(243), GenerateMergedCarePlan(255), DeletePreviewSession(278)
- src/lib/graphql/mutations/scenarios.ts: SaveSimulatorScenario(19), DeleteSimulatorScenario(27)
- src/lib/graphql/mutations/medications.ts: ManuallyResolveMedicationNormalization(10)
- src/lib/graphql/queries/pathways.ts: GetPathways(4), GetPathway(23), GetPathwayConfidence(42), GetSignalDefinitions(78), GetEffectiveWeights(92), GetEffectiveThresholds(105), GetAdminEvidence(115), SearchCodes(135), LoincPanelConstituents(148), GetPathwayGraph(158)
- src/lib/graphql/queries/resolution.ts: GetMultiPathwayResolutionSession(4), GetLlmGateEvaluations(236)
- src/lib/graphql/queries/scenarios.ts: ListSimulatorScenarios(19), GetSimulatorScenario(27)
- src/lib/graphql/queries/attributes.ts: ListAttributeVocabulary(4)
- src/lib/graphql/queries/medications.ts: UnnormalizedMedications(11)
- Inline outside lib/graphql: AnswerPendingDecision (src/components/encounter-simulator/PendingGatesPanel.tsx:46; src/components/pathway-preview/PreviewResolutionPanel.tsx:59), ImportPathway (src/app/pathways/actions.ts:20)

Totals: 34 named operation definitions in src/lib/graphql (15 mutations + 19 queries), plus 3 inline definitions (2× AnswerPendingDecision, 1× ImportPathway duplicate). That is 31 distinct operation names. [code]

## 5. Authentication and authorization in the dashboard
- There is no `middleware.ts` or proxy or route handler (ls-tree grep for `middleware|proxy\.ts|route\.ts` → empty). [code]
- `git grep -niE 'login|logout|localStorage|bearer|x-user|authorization|getToken|accessToken|jwt|cookies\(|middleware|useAuth|AuthContext|signIn' bc6ba48 -- src next.config.ts` returned no matches (exit 1). [code]
- Headers sent: the server action sends only `Content-Type` (actions.ts:36). The Apollo client has no auth or header link (apollo-client.ts:37). No `x-user-id` or `x-user-role` is sent anywhere. [code]
- Root layout wraps only Apollo and Sidebar (layout.tsx:26–33; providers.tsx:7). [code]
- Search boundary: all files at bc6ba48 under `src/` plus next.config.ts. Not checked: the nginx config and Cloudflare (outside this repo).

## 6. Env vars referenced (`git grep -n 'process\.env\.' bc6ba48`, whole repo)
| Var | Where | Tag |
|---|---|---|
| NEXT_PUBLIC_GRAPHQL_URL | D:next.config.ts:11; D:src/app/pathways/actions.ts:121; D:src/lib/apollo-client.ts:9 | [code] |
| GRAPHQL_INTERNAL_URL | D:src/app/pathways/actions.ts:120 | [code] |
No other `process.env` references.

## 7. Tests
- No `*.test.*`, `*.spec.*`, jest, vitest or playwright config in ls-tree (grep `test|spec|jest|vitest|playwright|\.check\.` matched only a docs spec filename, LabTestNode.tsx and the file below). [code]
- One standalone self-check, D:src/lib/run-refresher.check.ts:1–8, uses `node:assert` and is run manually via `npx tsc … && node …` (lines 4–5). It is not wired into any script. [code]
- package.json has no test script (5–10). [code]

## 8. prism-graphql
### pathway-service schema (G:apps/pathway-service/schema.graphql, 1856 lines)
- `type Query` at 1470–1562: **24 fields**. These are pathwayServiceHealth, pathways, pathway, pathwayGraph, pathwayConfidence, signalDefinitions, effectiveWeights, effectiveThresholds, adminEvidenceEntries, searchCodes, loincPanelConstituents, matchedPathways, relatedPathways, resolutionSession, pendingQuestions, redFlags, llmGateEvaluations, patientResolutionSessions, multiPathwayResolutionSession, patientMultiPathwayResolutionSessions, unnormalizedMedications, simulatorScenarios, simulatorScenario, attributeVocabulary. [code]
- `type Mutation` at 1584–1782: **29 fields**. These are importPathway(1596), activatePathway, archivePathway, reactivatePathway, create/update/deleteSignalDefinition, setSignalWeight, removeSignalWeight, setNodeWeight, removeNodeWeight, setResolutionThresholds, removeResolutionThresholds, addAdminEvidence, removeAdminEvidence, startResolution(1623), startMultiPathwayResolution(1660), resolveConflict, generateMergedCarePlan, abandonMultiPathwaySession, deletePreviewSession, manuallyResolveMedicationNormalization, overrideNode, answerPendingDecision, addPatientContext, generateCarePlanFromResolution, abandonSession, saveSimulatorScenario(1778), deleteSimulatorScenario(1781). [code]
- No Subscription type. No PPL, program or `pathway-language` operation in the schema. `importPathway(pathwayJson: String!, importMode: ImportMode!)` takes pathway JSON (1596). [code]
- The `includeDraftPathways` doc (1663–1674) states "NOT ACCESS-CONTROLLED … reads `x-user-role` straight off the request". [code]
- SimulatorScenario type (1792–1816) is a stored synthetic-patient shape: conditionCodes, medications, allergies, labResults, vitals JSON, narrative JSON, includeDraftPathways. [code]

### pathway-service context (G:apps/pathway-service/src/index.ts)
- `startStandaloneServer` context (59–73). `userId = req.headers['x-user-id'] || DEV_PROVIDER_ID` (62). `userRole = req.headers['x-user-role'] || 'PROVIDER'` (63). `DEV_PROVIDER_ID = '00000000-0000-4000-a000-000000000002'` (57). Port `process.env.PORT || "4016"` (15). [code]
- TEMPORAL_POLICY_VERSION is read at boot from env, deliberately not from request (18–31, 70). [code]
- The ApolloServer at 53–55 sets no `introspection` option, so the Apollo Server 4 default applies (introspection is on unless NODE_ENV=production). This is an inference from the library default and was not verified at runtime.

### Gateway (G:gateway/index.js, 87 lines)
- `introspection: true` (46). [code]
- No auth middleware. The middleware chain on `/graphql` is `cors(...)`, `express.json({ limit: '10mb' })`, `expressMiddleware(server)` (53–73). An `auth` subgraph is in the service list (13), but it is a federated subgraph, not request authentication. [code]
- Body size limit: `express.json({ limit: '10mb' })` at line 71. [code]
- CORS (51–70): localhost/127.0.0.1 :3000 and :3001, docker hostnames, plus `CORS_ORIGINS` env (52, 67). `credentials: true` (69). [code]
- No `buildService`, `RemoteGraphQLDataSource` or `willSendRequest` (grep exit 1). [code] Inference, not verified at runtime: with the default ApolloGateway data source, incoming client headers are not forwarded to subgraphs. Through the gateway, pathway-service therefore receives no x-user-* headers and falls back to the defaults (DEV_PROVIDER_ID / PROVIDER). A caller who reaches :4016 directly can assert them.
- Service list: pathway at `PATHWAY_URL` default `http://pathway-service:4016/graphql` (24). Any service can be skipped with `<VAR>_DISABLED=true` (30). [code]

### AUTHORIZATION_DEBT.md (G:docs/AUTHORIZATION_DEBT.md)
- AD-1 heading at line 12: "`x-user-role` is caller-asserted and nothing derives it from a token". Status open, blocks AD-2 (14). [code]
- Statement (16–25): the context reads two headers with permissive defaults, and "Any caller can send `x-user-role: ADMIN`. Nothing verifies it, and nothing derives it from a bearer token." [code]
- Table (29–32): the admin dashboard sends no auth header at all (consistent with §5 above). [code]
- AD-2 (51–60): `includeDraftPathways` / `syntheticPatient` are unenforced QA flags, blocked on AD-1. [code]
- Lines 44–47: `assertSyntheticAuthorized` is "defence in depth, not access control". [code]

## 9. pathway-language references
- `cd <prism-graphql worktree>; grep -rn "pathway-language" apps gateway shared --include=*.ts --include=*.js --include=*.json -l --exclude-dir=node_modules` → no output, exit 1. [code]
- `git -C /home/claude/workspace/prism-admin-dashboard grep -n pathway-language bc6ba48779ae711cd423eeeecc24d8f807f0d58c` → no output, exit 1. [code]
- Conclusion: no production service, the gateway, shared libs or the dashboard import or reference `pathway-language` / `@prism/pathway-language` at these pins. The scan did not cover libs/ or the root package.json.

## 10. Planning-claim checks
| Claim | Status | Evidence |
|---|---|---|
| (a) Admin UI is a separate repo, Next 16 | **confirmed** | Separate git repo `prism-admin-dashboard`. next 16.1.6 (D:package.json:20) |
| (b) No authentication anywhere | **confirmed, with scope** | Dashboard has no middleware, auth context or headers (§5). Gateway has no auth middleware (G:gateway/index.js:53–73). pathway-service trusts headers with defaults (G:…/src/index.ts:62–63). Caveat: an `auth` subgraph is federated (gateway/index.js:13), and per AD-1 table the provider front end sends a bearer token that pathway-service never reads. Not verified: network-layer controls (nginx/Cloudflare/ufw) |
| (c) Monaco editor with diagnostic markers exists (JsonEditor.tsx) | **confirmed, with caveat** | setModelMarkers at D:src/components/editor/JsonEditor.tsx:70 driven by `errors` prop (14, 52–71). It is JSON-only, and current callers supply no line/column, so markers land on line 1 (D:src/lib/hooks/useJsonGraphSync.ts:187–189, 254–256) |
| (d) Server actions call the gateway via GRAPHQL_INTERNAL_URL | **confirmed, narrow** | Only one server action exists (uploadPathwayAction). It prefers GRAPHQL_INTERNAL_URL, falls back to NEXT_PUBLIC_GRAPHQL_URL and then localhost:4000 (D:src/app/pathways/actions.ts:119–122). All other backend traffic is browser Apollo via `/graphql` rewrite (apollo-client.ts:7–9; next.config.ts:9–12). The live value of GRAPHQL_INTERNAL_URL was not checked |
| (e) pathway-service trusts caller-asserted x-user-id/x-user-role (AD-1) | **confirmed** | G:apps/pathway-service/src/index.ts:62–63. G:docs/AUTHORIZATION_DEBT.md:12–25. Nuance (inference): through the gateway the headers are probably not forwarded (no buildService), so gateway traffic gets the defaults |
| (f) Gateway: introspection on, no auth, 10 MB JSON limit | **confirmed** | introspection: true (G:gateway/index.js:46). No auth middleware (53–73). `express.json({ limit: '10mb' })` (71) |

## Possible integration points (possible, not verified)
- A PPL editor could reuse the JsonEditor marker pipeline (`errors` prop → setModelMarkers). This would need a non-JSON Monaco language registration and positioned diagnostics. Possible, not verified.
- A new route under `src/app/` (e.g. a testing page) plus a Sidebar entry (Sidebar.tsx:25–46 pattern). Possible, not verified.
- UploadHandler (client FileReader → callback) is a candidate for loading program or scenario files without a server round-trip. Possible, not verified.
- A server action using the GRAPHQL_INTERNAL_URL pattern (actions.ts:119–134) to call a separate, non-production evaluation endpoint. Possible, not verified. Any such endpoint would inherit AD-1 (no auth).
- SimulatorScenario (schema 1792–1816) as a reference shape for synthetic patient inputs. It is not PPL-shaped. Possible, not verified.
