# Decisions

Append-only. Do not delete old decisions; mark them superseded when needed.

- 2026-07-26: Use `dev-updates` as the ongoing development branch. Reason: keeps future updates separate from `main` and gives GitHub a stable branch for pull requests. Alternatives: keep working on `main` directly, rejected because it makes review and rollback harder. Confidence: high.
- 2026-07-26: Treat this repository as a G2 product project for AI-assisted development. Reason: it is a real static site with many course pages, public content, existing specs, and expected future updates. Alternatives: G1 prototype management, rejected because it would not preserve enough context across sessions. Confidence: high.
- 2026-07-26: Keep secrets out of repository management files and client-side code. Reason: the project is static and public; leaked tokens/passwords/COS keys would be exposed to all users. Alternatives: store credentials in docs for convenience, rejected as unsafe. Confidence: high.

