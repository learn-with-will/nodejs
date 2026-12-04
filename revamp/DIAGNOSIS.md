# Diagnosis: Node.js Course (Pre-Revamp Audit)

Audited on 2026-12-04 against `nodejs/` (`main` at commit `bd71ab6`).

## Quantitative Snapshot
- **Format:** `bites` on `course-shell` (12 flat topics, A–Z ordering inside each topic, 0 tracks, 0 projects, 0 `troubleshoot` lessons, 0 glossary).
- **Lessons:** 105 bites, 36,824 prose words (avg 351 words, min 224, max 500).
- **Kinds:** 34 `api`, 24 `technique`, 15 `concept`, 12 `pitfall`, 11 `pattern`, 9 `tool`.
- **Visuals:** 32 diagrams, 79 tables, 69 table-only lessons (65.7% have a table without a diagram).
- **Quiz bank:** 105 questions across 12 topics (81 `single-choice`, 12 `fill-blank`, 7 `match-pair`, 4 `multiple-choice`, 1 `ordering`), covering all 105 bites with 0 raw backticks.
- **Legacy map:** 21 entries (`lesson-01`..`lesson-21`) covering all 105 bite slugs.

## Key Problems Found
1. **Severe quiz answer-position bias:** `63 / 81` (`77.8%`) of `single-choice` answers are `"b"`, `13` are `"a"`, `5` are `"c"`, and `0 / 81` (`0%`) are `"d"`. All `4 / 4` (`100%`) `multiple-choice` answers are `["a", "b", "d"]`.
2. **Paraphrased duplicate filler paragraphs in `## Go deeper`:** Multiple lessons (`commonjs-esm-interop.md`, `node-permission-model.md`, `express-async-error-handling.md`, and others) end `## Go deeper` with a second paragraph repeating the paragraph immediately above it.
3. **A–Z topic ordering & standalone pitfalls:** Inside Topic 1 (*Runtime & Architecture*), *What is Node.js?* appears last alphabetically after *The Node REPL* and *V8 JavaScript Engine*. Twelve standalone `pitfall` bites separate mistakes from the lessons that teach the correct technique.
4. **Outdated claims for Node.js 24 LTS:**
   - `commonjs-esm-interop.md` claims `require()` on an ES module always throws `ERR_REQUIRE_ESM` (in Node 22.12+ / Node 24, synchronous `require(esm)` is enabled by default and only top-level `await` ESM throws `ERR_REQUIRE_ASYNC_MODULE`).
   - `node-permission-model.md` calls `--permission` experimental (graduated to stable in Node 24).
   - `express-async-error-handling.md` treats Express 4 as the default rather than Express 5 (which natively catches rejected promises in async handlers).
5. **Major curriculum & modern Node.js 24 gaps:**
   - Zero hands-on `build` projects and zero `troubleshoot` lessons.
   - Missing built-in `fetch()` client, native TypeScript type stripping (`node script.ts`), `--watch`, `--env-file` / `process.loadEnvFile()`, `node:sqlite`, `node:crypto`, `AsyncLocalStorage`, and `util.styleText()`.
6. **Stale metadata & `legacy.json` slug hazard:** `course.json` still advertises `"five-minute bites"`, and `what-is-nodejs` is both a `legacy.json` slug (`lesson-01`) and a bite slug—so `what-is-nodejs` must remain a primary lesson slug (never an alias) to satisfy `validate-course.mjs`.
