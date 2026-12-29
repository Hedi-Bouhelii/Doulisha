# Doulisha — Claude Code kit

Put these files at the root of the Doulisha repository (keep the folders):

```
CLAUDE.md                        <- Claude Code reads it automatically
docs/cahier-des-charges.md       <- the specification v2.2 (text of the PDF)
docs/cahier-v2.1-details.md      <- fix list, journeys J1–J7, image rules and tests
docs/decisions.md                <- defaults for the open questions (edit if you disagree)
docs/START-PROMPT.md             <- the first prompt to paste into Claude Code
```

Then:

1. Read `docs/decisions.md` and change any default you disagree with (it overrides the cahier).
2. Create a `develop` branch if the repo does not have one, and make sure Vercel builds previews for it.
3. Commit these files.
4. Open Claude Code in VS Code at the repo root and paste the prompt from `docs/START-PROMPT.md`.

Claude Code then audits the code, writes the plan and works task by task on `develop`. It never merges into `main`: you review `develop` on its Vercel preview and merge into `main` when you are happy. Check `docs/progress.md` for status and `docs/founder-actions.md` for what only you can do (accounts, keys, approvals).
