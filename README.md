# Node.js Learn

The content of the Node.js course at <https://learn-with-will.github.io/nodejs/>: **50 guided lessons** across **3 tracks** and **18 chapters**, plus a balanced bank of quiz questions and a glossary. Every code snippet, output, and error message is verified on **Node.js 24 LTS** (`v24.22.1`, `npm 11.19.1`, Express 5).

## Course path

- **Track 1 — Foundations** (Chapters 1–6, 21 lessons): Node.js setup, LTS & REPL, native TypeScript type stripping, ES Modules & CommonJS interop, `npm` & `package.json`, `globalThis`/`process`/`node:os`, `node:path` & `node:fs/promises`, Promises & `async/await`, `node:http` & built-in `fetch()`, plus 3 Corner Café projects.
- **Track 2 — Building real backends** (Chapters 7–14, 20 lessons): Event loop phases & libuv thread pool, microtasks & timers, troubleshooting blocked event loops, `EventEmitter`, `Buffer` & `Uint8Array`, `Readable`/`Writable`/backpressure/`pipeline()`/`Transform`, Express 5 routing & async errors, `node:sqlite`, `node:crypto`, CLI tools with `util.parseArgs` & `bin`, `node:test` & mocks, plus the Express 5 + SQLite Corner Café API project.
- **Track 3 — Production Node.js** (Chapters 15–18, 9 lessons): `node:worker_threads`, `SharedArrayBuffer` & `Atomics`, `node:child_process` (`spawn`, `execFile`, `fork` IPC), `perf_hooks` & `AsyncLocalStorage`, Node Inspector debugging, ReDoS/prototype hardening & stable `--permission` sandbox, graceful shutdown & Docker, plus the Corner Café production service capstone.

This repository holds **content only**. The site itself (lesson reader, quizzes, progress, optional sign-in) is the shared [course shell](https://github.com/learn-with-will/course-shell).

```text
course.json              name, brand colours, tracks, kinds, home copy, code languages
content/topics.json      the 18 chapters in learning order
content/lessons/*.md     one guided lesson per file (50 lessons)
content/glossary.json    plain-English definitions mapped to first-use lessons
content/legacy.json      old URL redirects → guided lessons
quiz/questions.json      balanced question bank (all 5 question types)
revamp/                  diagnosis, outline, and revamp plan
prompts/                 guided authoring contract & Node.js 24 checklist
```

## Working on the course

Clone `course-shell` next to this folder, then run its commands (Node 22.18+ required):

```bash
git clone --depth 1 https://github.com/learn-with-will/course-shell.git ../course-shell
cd ../course-shell
npm ci
npm run dev -- ../nodejs                 # live preview at http://localhost:4200
npm run validate -- ../nodejs --strict   # the release gate run by CI
```

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which calls `course-shell`'s reusable workflow to validate in strict mode, build, and deploy to GitHub Pages.
