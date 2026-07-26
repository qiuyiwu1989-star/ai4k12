# Tasks

## Now
- None.

## Next
- [ ] Confirm the intended deployment path: GitHub Pages/current domain, Tencent Cloud server, zaodeploy, or another static hosting target.
- [ ] Decide whether COS will be used only for large public assets or also for generated/uploaded files.
- [ ] For the next requested feature or fix, create/update a focused spec in `specs/` before editing code.

## Backlog
- [ ] Add a documented deployment runbook after the hosting target is chosen.
- [ ] Add a visual smoke-check workflow if the environment provides browser screenshot tooling.

## Done
- 2026-07-26: Initialized G2 project management files: `AGENTS.md`, `CLAUDE.md`, `TASKS.md`, `DECISIONS.md`, `HANDOFF.md`, and `journal/`.
- 2026-07-26: Cloned `qiuyiwu1989-star/ai4k12`, created and pushed `dev-updates`, and verified 67 lesson pages with `node scripts/verify-lessons.js`. Commit base: `9e63146`.

## Blocked
- Deployment target and credential-injection approach are not yet chosen. Do not deploy or write credentials until this is explicit.
