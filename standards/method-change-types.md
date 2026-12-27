# Change types (annex of the method)

Part of the working method, installed with the global rules and read when they say so ("Change types"). Points and sections named here are those of the global rules.

A type is declared by its name in English or in Spanish (`app web`, `infraestructura y configuración`, `biblioteca compartida`, `metodología o contenido`, `análisis o decisión`, `trámite`).

| Type | Gate (point 2) | Tested where (point 4) | OpenSpec (point 5) |
|---|---|---|---|
| Web app (default) | `npm run check` | running app: main flow, permissions, mobile view, isolated database | full |
| Infrastructure and configuration | the project's validations (config lint, plan or dry-run) | DEV, with who and where marked | full; short `design.md` |
| Shared library | `npm run check` and contract tests | one consuming app | full |
| Method or content | `npm run check` (anchor tests) | `pauta-dev setup` and `doctor` in a throwaway home | full |
| Analysis or decision | none: the deliverable is the document | none; the review (point 3) is skipped only if the deliverable does not touch rules, skills, standards or agent permissions and the diff meets none of the security-review conditions of point 3, otherwise point 3 applies unchanged | light: `proposal.md` and `tasks.md`, `skip_specs: true` |
| Procedure (paperwork) | none | evidence in the issue | none |

- **Points that do not apply**: for analysis or decision and for procedure, point 1 (automated tests) does not apply. Points 6 and 7 apply if the project has a repository and a PR; otherwise the change closes with its evidence in the issue. Every other point applies as written.
- **Who and where**: a verification task that is not "the agent, locally" ends with `· verifies: <who> in <where>`, where who is `agent` or `owner` and where is `DEV`, or it is `pending PROD` or `pending pilot`. The agent's local verification carries no mark.
- **What does not hold in DEV**: when a change is finished, the agent records in `docs/verificacion.md`, section "Pendiente fuera de DEV", each check that could not be done in DEV: the change, what is missing and where it holds. A row is never deleted: when verified it is closed with its date and evidence. The archived `tasks.md` points to the row.
- **Verification round** (infrastructure and configuration): the agent gathers the owner's test requests of several changes in one list in the section "Ronda de verificación" of `docs/verificacion.md`, instead of asking change by change, and proposes one full regression per group of changes.
- **Blocked** (⏸ in `docs/REQUIREMENTS.md`): a requirement that cannot move until the owner or a third party acts. Its notes start with the cause and who unblocks it; it returns to 🔨 when unblocked. It does not count as pending implementation.
