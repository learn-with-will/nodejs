---
slug: commonjs-esm-interop
title: "CommonJS and ESM Interoperability"
topic: modules-packages
kind: pitfall
summary: "Learn the rules and hazards of importing CommonJS from ESM and dynamic importing of ESM from CommonJS."
tags: [interop, commonjs, esm, import, pitfalls]
related: [commonjs-modules, es-modules-in-node, package-json-type-module]
---
> **In one line:** ES Modules can import CommonJS files as default exports, but CommonJS can only load ES Modules asynchronously via dynamic import().

## The idea

The transition from CommonJS to ES Modules created a mixed ecosystem where some npm libraries are pure ESM while others remain CommonJS. Understanding interoperability rules prevents runtime loader crashes.

The fundamental tension between the two systems stems from their execution models:
- **CommonJS is synchronous**: `require()` blocks and returns values immediately.
- **ES Modules are asynchronous**: ESM supports top-level await and asynchronous dependency graph parsing.

Because CommonJS is synchronous, a synchronous `require()` call **cannot** load an ES module that might contain top-level asynchronous code. However, an ES module *can* load CommonJS synchronously, because CommonJS is already fully synchronous.

> **Watch out:** Calling `require('pure-esm-package')` throws `ERR_REQUIRE_ESM`. You must use dynamic `import('pure-esm-package')` instead.

## See it

Here is how you safely load CommonJS modules from an ES module:

```javascript
// In an ES Module (with "type": "module")
// 1. Importing CommonJS: default import receives module.exports
import lodash from 'lodash';

// 2. Loading built-in Node modules with node: prefix
import fs from 'node:fs';
```

Here is how a CommonJS module loads a pure ES Module asynchronously:

```javascript
// In a legacy CommonJS module
async function loadEsmTool() {
  // Use dynamic import() expression
  const { default: chalk } = await import('chalk');
  console.log(chalk.green('Loaded pure ESM package into CommonJS!'));
}

loadEsmTool();
```

## Go deeper

When importing a CommonJS file from an ES module, Node attempts a heuristic static analysis (using the `cjs-module-lexer` C++ library) to detect named exports like `module.exports.add = ...`. While this works for simple objects, dynamic assignments (`module.exports = dynamicObj`) cannot be analyzed statically. To be safe, always import the default export from CommonJS and destructure what you need.

When importing CommonJS modules from an ES Module, Node uses static analysis heuristic scanners (cjs-module-lexer) to detect named exports on module.exports. While simple object assignments like module.exports = { a, b } are detected cleanly, dynamically assigned properties or properties added through loops cannot be scanned statically. In those cases, only default import syntax works reliably: import pkg from 'cjs-package'; const { dynamicProp } = pkg. When authoring hybrid npm packages intended for both worlds, modern libraries provide dual package exports via the "exports" field in package.json.

## Watch out

- Never use `require()` to load a package published as pure ESM; it will throw `ERR_REQUIRE_ESM`.
- Named exports from complex CommonJS packages may be undefined; use default import instead: `import pkg from 'pkg'; const { item } = pkg;`.

## Remember

- ES Modules can import CommonJS modules directly; the default import receives `module.exports`.
- CommonJS code must use asynchronous `import()` expressions to load pure ES Modules.
- Use the `node:` prefix (e.g. `node:fs`) when importing built-in Node standard library modules.
