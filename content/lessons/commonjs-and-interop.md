---
slug: commonjs-and-interop
title: "CommonJS and module interoperability"
topic: modules-and-packages
kind: concept
summary: "Understand CommonJS require and module.exports, how Node.js 24 loads ESM from CommonJS, and when dynamic import() is required."
goal: "Read legacy CommonJS modules, import them from ES Modules, and choose between require() and dynamic import()."
requires: [es-modules-in-node]
aliases: [commonjs-modules, commonjs-esm-interop]
api: ["require()", "module.exports", "import()"]
tags: [commonjs, esm, interop, modules]
related: [es-modules-in-node, package-json-and-npm]
---
## Why you need it

> **Key idea:** Millions of existing packages and legacy apps still use **CommonJS**, so you need to read `require()` and share code across formats.

Your new Corner Café services use ES Modules. Then you open an older supplier library or legacy script and see `require()` and `module.exports` everywhere instead of `import` and `export`.

Understanding **CommonJS** and module interoperability lets you maintain older codebases and mix packages safely without loader crashes.

> **CommonJS (CJS):** Node.js's original module format that loads files synchronously with `require()` and exports values via `module.exports`.

## How CommonJS works

> **Key idea:** CommonJS wraps each file in a function and exposes `require`, `module`, and `exports`.

```javascript
// legacy-tax.cjs
function addTax(cents) {
  return Math.round(cents * 1.08);
}

module.exports = { addTax };
```

```javascript
// legacy-app.cjs
const { addTax } = require("./legacy-tax.cjs");

console.log(addTax(500)); // 540
```

Notice two differences from ES Modules: `require()` runs **synchronously** at runtime (even inside an `if` block), and you can omit the `.cjs` or `.js` extension in `require("./legacy-tax")`. CommonJS files also receive built-in `__dirname` and `__filename` variables automatically.

## Mixing ES Modules and CommonJS

> **Key idea:** ES Modules can `import` CommonJS packages, and Node.js 24 lets CommonJS `require()` synchronous ES Modules too.

```tree
Loading across module formats
  From an ES Module
    Import CommonJS | default import receives module.exports @green
    Import ESM | standard static or dynamic import() @green
  From CommonJS
    Require CommonJS | synchronous require() @green
    Require sync ESM | works in Node 22.12+ and Node 24 @blue
    Require async ESM (top-level await) | throws ERR_REQUIRE_ASYNC_MODULE; use import() @amber
```

> **You might think:** CommonJS `require()` can never load an ES Module and always crashes with `ERR_REQUIRE_ESM`.
>
> **Actually:** Since Node 22.12 and in Node 24 LTS, `require()` **can** load ES Modules as long as the ESM graph has no top-level `await`.

If the ES Module uses top-level `await`, `require()` fails with `ERR_REQUIRE_ASYNC_MODULE`:

```javascript
// sync-esm.mjs
export function addTax(cents) {
  return Math.round(cents * 1.08);
}
```

```javascript
// tla-esm.mjs
await Promise.resolve();
export const ready = true;
```

```javascript
// interop-check.cjs
const { addTax } = require("./sync-esm.mjs");
console.log("sync:", addTax(500)); // sync: 540

try {
  require("./tla-esm.mjs");
} catch (err) {
  console.log(err.code); // ERR_REQUIRE_ASYNC_MODULE
}
```

When you need to load an async ES Module from CommonJS, use a dynamic `import()` expression inside an `async` function:

```javascript
// async-loader.cjs
async function loadModule() {
  const mod = await import("./tla-esm.mjs");
  console.log("ready:", mod.ready);
}

loadModule();
```

Going the other way—importing a CommonJS package from an ES Module—works directly. Node.js inspects `module.exports` so named imports often work, though dynamically built exports are safest via the default import (`import pkg from "cjs-pkg"`).

## Common mistakes

- **Calling `require()` on an ESM file with top-level `await`:** this throws `ERR_REQUIRE_ASYNC_MODULE`; switch to `await import(...)`.
- **Reassigning `exports = fn` instead of `module.exports = fn`:** overwriting `exports` breaks the reference and exports an empty `{}` object.
- **Using `__dirname` or `require` in an ES Module:** those globals belong to CommonJS only and throw `ReferenceError` in ESM.

## Recap

- **CommonJS** uses `require()` and `module.exports` and remains common across older Node.js codebases.
- ES Modules can `import` CommonJS modules directly, with `module.exports` exposed as the default export.
- Node.js 24 allows `require()` on synchronous ES Modules, while top-level `await` modules require dynamic `await import()`.

**Next:** let's create a real `package.json` file and install third-party packages with `npm`.
