---
slug: commonjs-modules
title: "CommonJS: require and module.exports"
topic: modules-packages
kind: pattern
summary: "CommonJS is Node's original module system using synchronous require() calls and module.exports objects."
tags: [commonjs, require, modules, exports]
related: [es-modules-in-node, package-json-type-module, commonjs-esm-interop]
---
> **In one line:** CommonJS organizes Node.js code into discrete files using require() for importing and module.exports for publishing APIs.

## The idea

Before official module standards were added to JavaScript in 2015, Node created **CommonJS (CJS)**. Under CommonJS, every JavaScript file is treated as its own private module with an isolated scope. Variables, functions, and classes defined inside a file remain completely private unless explicitly attached to `module.exports`.

CommonJS is built around two key primitives:
1. **`require(modulePath)`**: A synchronous function that loads, evaluates, and caches another module, returning its exported value.
2. **`module.exports`**: An object representing the public interface of the module.

| Export Style | Syntax | When to use |
|---|---|---|
| **Named exports** | `exports.add = (a, b) => a + b;` | Exporting multiple utility functions |
| **Default object** | `module.exports = { add, subtract };` | Grouping related helpers into a single namespace |
| **Single entity** | `module.exports = class Calculator {}` | Exporting a single class, function, or singleton |

> **Note:** `exports` is initially a convenience reference pointing to `module.exports`. If you reassign `exports = function() {}`, you break that link; always assign directly to `module.exports` when replacing the entire export.

## See it

Here is how you export functions from a math utility and consume them in another file:

```javascript
// math.js - Defining CommonJS exports
function add(a, b) {
  return a + b;
}

function multiply(a, b) {
  return a * b;
}

module.exports = {
  add,
  multiply,
};
```

Consumer file importing the utilities:

```javascript
// app.js - Consuming CommonJS exports
const { add, multiply } = require('./math.js');

console.log('Addition:', add(10, 5)); // 15
console.log('Multiplication:', multiply(4, 3)); // 12
```

## Go deeper

When `require()` executes, Node wraps your file contents in a hidden function wrapper before evaluation:
```javascript
(function (exports, require, module, __filename, __dirname) {
  // Your code lives here!
});
```
This wrapper is why variables like `__dirname` and `__filename` exist as local variables in every CommonJS file without being true globals. Furthermore, `require()` caches modules after the first load; subsequent calls to `require('./math.js')` return the cached instance immediately without re-evaluating the script.

## Watch out

- `require()` is strictly synchronous; never attempt to use `require()` inside asynchronous callbacks expecting lazy loading.
- Circular dependencies in CommonJS can return incomplete or partially evaluated export objects.

## Remember

- Every CommonJS file executes inside an isolated scope wrapper.
- Export public values using `module.exports`, and import them synchronously with `require()`.
- Modules are evaluated once and cached in `require.cache` for subsequent imports.
