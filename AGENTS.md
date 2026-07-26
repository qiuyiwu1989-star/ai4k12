# AI4K12 Development Guide

## Project Charter
- For: K12 learners, teachers, parents, and public-interest AI literacy educators.
- Problem: provide an offline-first, free AI literacy course site that helps learners understand AI principles, judge AI outputs, and use AI responsibly.
- Success criteria: the static site opens locally without a build step, lesson entry points remain reachable, and `node scripts/verify-lessons.js` passes before delivery.
- Stop condition: pause feature work when requested changes would require private user data, paid keys in client-side code, or content claims that cannot be traced to public sources.

## Current Gear
G2 product. The project has many real pages, existing public usage, specs, and repeat updates. New multi-step work should be captured in `specs/` or `TASKS.md` before code changes.

## Technical Stack
- Static HTML/CSS/JavaScript. No framework, no build step, no package install required.
- Course and design source material lives under `design/`.
- Validation command: `node scripts/verify-lessons.js`.
- Local static preview can be any static server, but on zaocode the workspace static preview is preferred and no dev server is needed.

## Repository Rules
- Work on branch `dev-updates` for ongoing updates.
- Keep changes narrow and content-aware. Do not rewrite unrelated lesson pages, navigation, branding, or visual language as part of a small fix.
- For new feature work, write or update a short spec in `specs/` with acceptance checks. Existing historical specs are not retroactively rewritten unless directly touched.
- Static assets must stay in the project tree if they are part of the site. Do not put deployable assets only in `share/`.
- Sensitive values such as GitHub tokens, server passwords, COS keys, API keys, and `.env` contents must never be written into source, docs, management files, or client-side code.

## Content Rules
- Do not invent real people, institutions, research claims, course provenance, or image sources. Use public sources or mark content as placeholder/example.
- Preserve the project stance from `README.md`: AI literacy over programming instruction; do not mystify or demonize AI.
- Lesson page changes should respect `design/course-page-sop.md`, `design/lesson-interaction-standard.md`, and the existing `lesson-*-v2.html` contracts.

## Completion Definition
- For ordinary static/content changes: target files reviewed after edit, then run `node scripts/verify-lessons.js`.
- For visual/layout changes: also use an available real browser/screenshot check when the environment provides one.
- Do not claim completion if validation was not run or if known failures remain.

