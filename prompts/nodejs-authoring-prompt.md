# Node.js Guided Course — Authoring Contract

Target runtime: **Node.js 24 LTS** (verified locally on Node `v24.22.1`, npm `11.19.1`), with brief callouts for Node 22 LTS where relevant.
Running example: **Corner Café** (drinks, integer-cent prices like `300` = `$3.00`, orders, receipts, JSONL sales ledger, HTTP order API, Express 5 + SQLite backend, HMAC webhooks, CLI tool, containerized production service).
Primary sources: `nodejs.org/docs/latest-v24.x/api/`, `expressjs.com`, `docs.npmjs.com`, and `docs.docker.com`.

## 1. Non-negotiable verification rules
1. **Run every code snippet** on the local Node 24 LTS runtime before writing it into a lesson. Never guess stdout, REPL output, or error messages.
2. **Run every Common Mistake / Fix-it snippet** to copy verbatim error names, `err.code` values, and messages.
3. **Never pad prose.** Target ~350–650 prose words (~3–6 min) for `concept`/`task` lessons and ~450–800 prose words (~4–8 min) for `build` projects (validator max: 3,000 words / 16 code blocks of ≤ 25 lines; `build`: 3,500 / 20).
4. **Track 1 readability:** average sentence ≤ 18 words, zero sentences > 30 words (`course-shell/scripts/writing-notes.mjs`). Define every new term on first use with `> **Term:** ...` and register it in `content/glossary.json` at its earliest-use lesson.
5. **No forward references:** never assume a concept taught in a later lesson.

## 2. Guided lesson structure
Front-matter fields: `slug`, `title` (concise noun, ≤ 60 chars, no backticks), `topic`, `kind` (`concept` | `task` | `build` | `troubleshoot`), `summary` (≤ 160 chars, ends with punctuation), `goal` (≤ 160 chars, capital letter, ends with `.`), `requires` (0–4 earlier slugs), `aliases` (absorbed old bite slugs), `api` (optional, 0–3 items, each ≤ 40 chars, avoid commas in inline arrays), `tags` (1–6), `related` (0–4).

Section frames:
- `concept`: `## Why you need it` → noun sections → `## Common mistakes` (1–5 bullets) → `## Recap` (3–6 bullets) → closing bridge.
- `task`: `## Why you need it` → noun sections → `## Try it` → `## Common mistakes` → `## Recap` → closing bridge.
- `build`: `## What you'll build` → `## Steps` (≥ 2 numbered steps) → `## Check your work` → `## Solution` → `## Recap`.
- `troubleshoot`: `## What you see` → `## Why it happens` → `## How to fix it` → `## Recap`.

Shell visual features:
- `> **Key idea:** ... **bold** ...` at the top of major sections.
- `> **You might think:** ...` + `> **Actually:** ...` misconception cards.
- File tabs: start code blocks with `// path/to/file.js` (or `# Dockerfile`, without `file:`). Adjacent file-named blocks merge into clickable tabs.
- Diagrams: `flow`, `sequence` (with `@steps` + `= caption` where helpful), and `tree` — only when the structure genuinely benefits.

## 3. High-risk Node.js 24 facts checklist
- **Always use the `node:` prefix** for built-in modules (`node:fs/promises`, `node:http`, `node:path`). Modules like `node:test` and `node:sqlite` **require** the `node:` prefix and fail without it.
- **`require(esm)`:** Synchronous ES modules can be loaded with `require()` by default in Node 22.12+ / Node 24. Only ES modules using top-level `await` throw `ERR_REQUIRE_ASYNC_MODULE`.
- **Native TypeScript:** Node 22.18+ / Node 24 runs `.ts` files directly by stripping erasable type annotations. Non-erasable syntax (`enum`, `namespace`, parameter properties) throws unless `--experimental-transform-types` is passed.
- **Permission Model:** `--permission` is **stable** in Node 24 (no `--experimental-permission`). `process.permission` is `undefined` unless `--permission` is enabled.
- **`import.meta.dirname` and `import.meta.filename`:** Built-in on ES modules since Node 20.11+ (no `fileURLToPath(import.meta.url)` needed).
- **Environment files & watch mode:** `--env-file=.env` (Node 20.6+) and `process.loadEnvFile()` (Node 20.12+) load `.env` files natively; `--watch` restarts on file changes natively without `nodemon`.
- **Built-in `fetch()`:** Global `fetch`, `Request`, `Response`, `Headers`, and `AbortSignal.timeout()` are stable in Node 24.
- **`node:sqlite`:** Built-in (`DatabaseSync`) with an active-development / experimental runtime warning when first imported in Node 24.
- **`node:test` and `node:assert/strict`:** Stable built-in test runner and assertions; `t.mock.timers` is stable in Node 24.
- **Express 5:** Current default (`npm install express` installs Express 5). Rejected promises returned from `async` route handlers and middleware automatically forward to error-handling middleware `(err, req, res, next)`.
- **Buffers:** `Buffer.alloc(size)` zero-fills; `Buffer.allocUnsafe(size)` may expose old memory. `buf.subarray()` shares backing memory; use `Buffer.from(buf)` to copy.
- **Event loop ordering:** `process.nextTick()` callbacks drain before Promise microtasks (`queueMicrotask`). `setTimeout(fn, 0)` vs `setImmediate(fn)` order is non-deterministic at top level, deterministic (`setImmediate` first) inside an I/O callback.
- **Exit codes & paths:** Prefer `process.exitCode = 1` over `process.exit(1)` so buffered output flushes cleanly. Never hardcode `/` separators when joining file paths—use `node:path`.

## 4. Quiz hygiene
- ≥ 8 questions per chapter (target 9–10), covering every lesson.
- Use current lesson slugs (never aliases).
- Zero raw Markdown backticks in `prompt`, `options`, `items`, `pairs`, or `explanation`.
- Balance `single-choice` answers evenly across `a`, `b`, `c`, `d` (~25% each) and vary `multiple-choice` answer sets.
