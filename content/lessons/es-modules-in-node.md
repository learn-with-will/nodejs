---
slug: es-modules-in-node
title: "ES Modules in Modern Node"
topic: modules-packages
kind: pattern
summary: "ECMAScript Modules (ESM) bring standard static import and export declarations along with top-level await to Node."
tags: [esm, modules, import, export]
related: [commonjs-modules, package-json-type-module, commonjs-esm-interop]
---
> **In one line:** ECMAScript Modules (ESM) are the official JavaScript standard for modular code, using static import and export syntax.

## The idea

While CommonJS served Node well for years, ECMAScript 2015 (ES6) introduced a formal module standard for the entire JavaScript language: **ES Modules (ESM)**. ESM is natively supported by modern browsers, Node.js, and other JavaScript runtimes like Deno and Bun.

ESM brings several major architectural advantages over CommonJS:

```tree
Why ES Modules?
  Static Structure
    [A1] Tree-Shaking | bundlers remove dead code @green
    [A2] Early Verification | syntax errors caught before run @blue
  Modern Features
    [B1] Top-Level Await | await promises at root scope @primary
    [B2] Standard Syntax | identical code in browsers and Node @blue
```

- **Static analysis**: `import` and `export` statements must appear at the top level. The engine analyzes the module dependency tree before any code executes.
- **Top-level `await`**: You can await asynchronous Promises directly at the root level of an ES module without wrapping them in an `async` function.
- **Strict mode by default**: All code in an ES module is automatically executed in JavaScript `"use strict"` mode.

## See it

In an ES module, you declare named and default exports using standard ECMAScript syntax:

```javascript
// utils.js - ES Module exports
export const API_VERSION = 'v2';

export function formatCurrency(amount) {
  return `$${amount.toFixed(2)}`;
}

export default function log(message) {
  console.log(`[${new Date().toISOString()}] ${message}`);
}
```

Importing into another module with top-level await:

```javascript
// main.js - ES Module imports
import log, { API_VERSION, formatCurrency } from './utils.js';

log(`Initialized with API ${API_VERSION}`);
console.log(formatCurrency(49.99));
```

## Go deeper

Unlike CommonJS which resolves file extensions automatically, standard ES Modules in Node require explicit file extensions (e.g., `import { add } from './math.js'`). Omitting the `.js` extension causes Node's module loader to throw an `ERR_MODULE_NOT_FOUND` error, aligning Node directly with browser URL resolution behavior.

Under the hood, V8 loads ES Modules through a distinct three-phase lifecycle: Construction (parsing files and building the Module Record graph), Instantiation (allocating memory locations for exported bindings), and Evaluation (running runtime code and populating allocated bindings). Because instantiation happens before evaluation, circular imports in ESM reference live memory bindings rather than static copied values as in CommonJS. This structural model also enables build tools and bundlers (like esbuild, Rollup, and webpack) to perform reliable tree-shaking, stripping unused functions from client bundles.

## Watch out

- `__dirname` and `__filename` do not exist in ES modules; use `import.meta.url` with `node:url` instead.
- You cannot use dynamic CommonJS syntax like conditional `require()` statements inside static ESM files.

## Remember

- ES Modules are the official standard for modular JavaScript across Node and browsers.
- Use `import` and `export` statements with mandatory file extensions.
- Top-level `await` and strict mode are enabled natively in all ES modules.
