---
id: lesson-02
slug: modules-commonjs-esm
title: "Modules: CommonJS & ES Modules"
level: beginner
order: 2
duration: 35
tags:
  - modules
  - commonjs
  - esm
  - require
  - import
---

# Learning Objectives

By the end of this lesson you will be able to:

- Explain why Node splits code into **modules** and how each file is its own scope.
- Export and import with **CommonJS** (`require` / `module.exports`).
- Export and import with **ES Modules** (`import` / `export`).
- Choose the module system for a project with the `"type"` field and `.mjs` / `.cjs`
  extensions.
- Understand interop between the two systems and the `node:` core-module prefix.

# Why This Concept Exists

A real program is too big for one file. You need to split it into pieces — a database
helper here, a validation function there — and combine them. A **module system** is the
mechanism for that: it lets one file expose values and another file pull them in, while
keeping everything else private.

Node has **two** module systems for historical reasons. **CommonJS (CJS)** came first,
in 2009, before JavaScript had any official module syntax. Years later the ECMAScript
standard added **ES Modules (ESM)** — `import`/`export` — which now work in browsers and
Node alike. Modern Node supports both, and you will meet both in the wild, so you need to
read and write each.

# Concept Explanation

**Every file in Node is a module.** Variables and functions you declare are private to
that file unless you explicitly export them. Nothing leaks into a global namespace.

## CommonJS (CJS)

CommonJS is Node's original system. You export by assigning to `module.exports` and
import with the `require()` function.

```javascript
// math.js  (CommonJS)
function add(a, b) {
  return a + b;
}
const PI = 3.14159;

module.exports = { add, PI };
```

```javascript
// app.js  (CommonJS)
const { add, PI } = require('./math');

console.log(add(2, 3)); // 5
console.log(PI);        // 3.14159
```

Key CommonJS facts:

- `require()` is **synchronous** — the module is loaded and run right then.
- Modules are **cached**: requiring the same path twice returns the same object.
- Each CJS module gets `module`, `exports`, `require`, `__dirname`, and `__filename` for
  free.
- `exports` is a shortcut that initially points at `module.exports`. You can attach
  properties to it (`exports.add = add`), but **reassigning** `exports = …` breaks the
  link — assign to `module.exports` instead.

## ES Modules (ESM)

ESM is the standard JavaScript module syntax. You use `export` and `import` keywords.

```javascript
// math.mjs  (ES Module)
export function add(a, b) {
  return a + b;
}
export const PI = 3.14159;

// a "default" export is the module's main value
export default function multiply(a, b) {
  return a * b;
}
```

```javascript
// app.mjs  (ES Module)
import multiply, { add, PI } from './math.mjs';

console.log(add(2, 3));      // 5
console.log(multiply(2, 3)); // 6
```

Key ESM facts:

- `import` is **static**: imports are resolved before the module runs, so they must sit
  at the top level (not inside an `if`). For conditional/lazy loading, use the async
  `import()` **function**, which returns a Promise.
- **Top-level `await`** is allowed in ESM.
- There is **no `__dirname` or `__filename`**. Use `import.meta.url` and convert it:
  `import { fileURLToPath } from 'node:url'; const __dirname = path.dirname(fileURLToPath(import.meta.url));`
- Relative imports need the **file extension** (`./math.mjs`, not `./math`).

## Choosing the system

Node decides how to treat a `.js` file from the nearest **`package.json`**:

| Setup | `.js` treated as | Notes |
| --- | --- | --- |
| No `"type"` field | **CommonJS** | The historical default. |
| `"type": "commonjs"` | **CommonJS** | Explicit. |
| `"type": "module"` | **ES Module** | `.js` files use `import`/`export`. |

You can always be explicit with the file extension regardless of `"type"`:

- **`.cjs`** → always CommonJS
- **`.mjs`** → always an ES Module

## Interop and the `node:` prefix

- ESM can import CommonJS packages: `import express from 'express'` gives you the CJS
  `module.exports` as the default import.
- CommonJS historically could **not** `require()` an ES Module — you used dynamic
  `import()` instead. (Recent Node versions added support for `require()`-ing ESM graphs
  that have no top-level `await`; dynamic `import()` still works everywhere.)
- Always load **core modules** with the `node:` prefix — `require('node:fs')` or
  `import { readFile } from 'node:fs/promises'`. It signals intent and can never be
  shadowed by an npm package named `fs`.

# Key Terminology

| Term | Meaning |
| --- | --- |
| **Module** | A single file with its own private scope. |
| **CommonJS (CJS)** | Node's original module system: `require` / `module.exports`. |
| **ES Modules (ESM)** | Standard JavaScript modules: `import` / `export`. |
| **Named export** | An export attached to a name (`export const x`, `exports.x`). |
| **Default export** | A module's single primary export (`export default …`). |
| **`import.meta.url`** | The current module's URL — the ESM replacement for `__filename`. |
| **Dynamic `import()`** | A function that loads a module asynchronously, returning a Promise. |

# Common Mistakes

- **Reassigning `exports`.** `exports = { add }` breaks the reference. Use
  `module.exports = { add }`.
- **Mixing `require` and `import` in one file.** Pick the system that matches the file's
  type; don't combine `require` and `import` statements.
- **Forgetting the extension in ESM.** `import './math'` fails; write `import './math.mjs'`.
- **Reaching for `__dirname` in ESM.** It doesn't exist — derive it from
  `import.meta.url`.
- **Expecting `require()` to load an ESM-only package** in older Node. Use dynamic
  `import()`.

# Best Practices

- **Prefer ES Modules for new projects** — set `"type": "module"` and use `import`/`export`.
  It's the standard the whole ecosystem is moving toward.
- **Use the `node:` prefix** for every core module import.
- **Keep one public surface per module** — a clear set of named exports (and at most one
  default) makes a module easy to consume.
- **Use dynamic `import()`** for optional or conditionally-loaded code.

# Summary

- Every Node file is a **module** with private scope; you share values via exports.
- **CommonJS**: `module.exports` + synchronous `require()`; provides `__dirname`.
- **ES Modules**: `export`/`import`, static and asynchronous, allow top-level `await`, and
  use `import.meta.url` instead of `__dirname`.
- The nearest `package.json` `"type"` decides how `.js` is treated; `.cjs`/`.mjs` are
  always explicit.
- Import **core modules** with the `node:` prefix, and prefer ESM for new code.

# Flash Cards

- **Q:** How do you export multiple values in CommonJS? **A:** Assign an object to `module.exports`, e.g. `module.exports = { add, PI }`.
- **Q:** What does `"type": "module"` in package.json do? **A:** It makes Node treat `.js` files in that package as ES Modules (`import`/`export`).
- **Q:** What replaces `__dirname` in an ES Module? **A:** Derive it from `import.meta.url` using `fileURLToPath` and `path.dirname`.
- **Q:** How do you load a module lazily/conditionally in ESM? **A:** Use the async `import()` function, which returns a Promise.
- **Q:** Why prefix core modules with `node:`? **A:** It unambiguously targets the built-in module and can't be shadowed by an npm package of the same name.

# Exercises

1. **Easy.** Create `greet.js` exporting a `greet(name)` function via `module.exports`,
   and `main.js` that requires and calls it. Run with `node main.js`.
2. **Medium.** Add `"type": "module"` to a `package.json`, then rewrite the two files to
   use `export`/`import`. Add a default export and import it alongside a named one.
3. **Challenging.** In an ES Module, reconstruct `__dirname` from `import.meta.url` and
   log it. Then use dynamic `import()` inside an `async` function to load a module only
   when a condition is true, and explain why static `import` couldn't do that.

# Further Reading

- Node.js — Modules: CommonJS: https://nodejs.org/api/modules.html
- Node.js — Modules: ECMAScript modules: https://nodejs.org/api/esm.html
- Node.js — Packages (`type`, `exports`, `main`): https://nodejs.org/api/packages.html
- Node.js Learn — Differences between Node.js and the browser: https://nodejs.org/en/learn/getting-started/differences-between-nodejs-and-the-browser
