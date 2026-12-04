# Node.js Course: Revamp Plan

Goal: rebuild the Node.js course in the **guided** format modeled on `python/`—an ordered path of tracks and chapters, noun-based chapter and lesson titles, complete topic lessons written in plain English, one cohesive running example (**Corner Café**), evenly balanced quizzes across all 5 question types, and every code snippet, output, and error message verified locally on **Node.js v24.22.1 (Node 24 LTS)** + npm 11.19.1 (plus Express 5 in an isolated scratch harness).

## Summary of Decisions
- **Scope:** 3 tracks, 18 chapters, 50 lessons (33 `task`, 10 `concept`, 5 `build`, 2 `troubleshoot`), absorbing all 105 existing Node.js bite slugs (8 kept primary + 97 aliases) with zero alias/legacy collisions, plus 5 progressive Corner Café projects and 2 `Fix it` troubleshooting lessons.
- **Running example:** **Corner Café** (drinks, integer-cent prices like `300` = `$3.00`, orders, receipts, JSONL sales ledger, HTTP order API, Express 5 + SQLite backend, HMAC webhooks, CLI tool, containerized production service).
- **Node.js target:** **Node.js 24 LTS** (covering native TypeScript type stripping, synchronous `require(esm)`, `--watch`, `--env-file` / `process.loadEnvFile()`, built-in `fetch()`, `node:sqlite`, `node:crypto`, Express 5, `node:test`, `AsyncLocalStorage`, and stable `--permission`).
- **Worktree:** Sibling worktree `nodejs-revamp` on branch `revamp/topics` from `main` (`bd71ab6`), keeping `nodejs/` on `main` untouched until publish approval.

## Execution Gates
- **Step 1:** Worktree `nodejs-revamp` + isolated scratch verification harness.
- **Step 2:** `revamp/DIAGNOSIS.md`, `revamp/PLAN.md`, `revamp/OUTLINE.md`, `prompts/nodejs-authoring-prompt.md`, `course.json`, `content/topics.json`, `content/legacy.json`, empty `content/glossary.json` and `quiz/questions.json`.
- **Step 3:** Track 1 (Chapters 1–6, 21 lessons including 3 Corner Café projects), Track 2 (Chapters 7–14, 20 lessons including Express 5 + SQLite project), Track 3 (Chapters 15–18, 9 lessons including production service project), committed one chapter at a time.
- **Step 4:** Finalize `README.md`, pass `validate --strict` + full self-audit + `course-shell` production build (`--base-href /nodejs/`), clean up scratch harness.
