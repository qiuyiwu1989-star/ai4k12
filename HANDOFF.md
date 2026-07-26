# Handoff

## Last Session
- Repository cloned to `/home/asus/work/qiuyiwu/G12MbC4gEIk-uAxWg7l4Hn4Q/ai4k12`.
- Branch `dev-updates` was created locally, pushed to GitHub, and configured to track `origin/dev-updates`.
- The project was identified as static HTML/CSS/JS with no build step or dependency install.
- Validation command `node scripts/verify-lessons.js` passed for 67 lesson pages with 0 warnings.

## Current State
- Worktree should be on `dev-updates`.
- Management files were added so future Codex/Claude/Cursor sessions can resume from repository state instead of chat history.
- No source page behavior has been changed by the management setup.

## Next Step
- Read `AGENTS.md` first, then `TASKS.md`.
- If the user asks for a feature or content change, add/update a focused spec in `specs/` unless it is a one-file trivial fix.
- Validate with `node scripts/verify-lessons.js` before saying work is complete.

## Reminders
- Never commit GitHub tokens, Tencent Cloud passwords, COS secrets, API keys, or `.env` values.
- This project is pure static by default. Do not start a dev server on zaocode unless a real backend is added later.

