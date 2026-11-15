---
slug: the-globalthis-scope
title: "The globalThis Scope in Node"
topic: globals-process-os
kind: concept
summary: "globalThis provides a standardized global namespace across JavaScript environments, replacing global in Node and window in browsers."
tags: [globals, globalthis, runtime, scope]
related: [reading-environment-variables, command-line-arguments-argv, standard-io-streams]
---
> **In one line:** globalThis is the standardized global object accessible everywhere in your code without requiring imports.

## The idea

Every JavaScript runtime provides a top-level global object where universal utilities live. Historically, runtimes used conflicting property names:
- Web browsers used `window` or `self`.
- Node.js used `global`.
- Web Workers used `self`.

To unify all JavaScript platforms under ECMAScript standards, **`globalThis`** was introduced. In Node, `globalThis` and `global` point to the exact same object.

Standard globals available on `globalThis` include:

| Global Entity | What it provides |
|---|---|
| `process` | Information and control over the current Node process |
| `Buffer` | Raw binary memory allocation and manipulation |
| `console` | Standard logging, timing, and error reporting |
| `setTimeout` / `setInterval` | Timers for scheduling delayed or recurring execution |
| `fetch`, `URL`, `AbortController` | Web standard networking and signal primitives |

> **Note:** Variables declared with `const` or `let` in a file module are scoped locally to that file and are NOT attached to `globalThis`.

## See it

You can inspect global properties and observe that `globalThis` equals Node's traditional `global`:

```javascript
// globals-demo.js
console.log('Is globalThis identical to global?', globalThis === global); // true

// Attaching a custom property (discouraged in production)
globalThis.__APP_START_TIME__ = Date.now();

function checkUptime() {
  const elapsed = Date.now() - globalThis.__APP_START_TIME__;
  console.log(`App running for ${elapsed}ms`);
}

checkUptime();
```

## Go deeper

Because `globalThis` is shared across every module in your application process, mutating it to share application state or dependencies is an anti-pattern. Global state creates hidden couplings between modules, introduces race conditions during testing, and hinders code reusability. Instead, encapsulate shared state within explicit ES modules and export them cleanly.

In addition to built-in JavaScript objects like Array, Map, and Promise, Node injects runtime-specific primitives onto globalThis, including Buffer, process, console, queueMicrotask, and timer utilities (setTimeout, setInterval). In modern Node, standard Web Platform APIs like structuredClone(), fetch(), Response, Request, Headers, and Web Streams (ReadableStream, WritableStream) are also mounted globally. This allows web-standard libraries to run unchanged without requiring third-party polyfills or environment detection wrappers.

Before the introduction of globalThis, checking the global scope across different execution environments required fragile boilerplate (checking window, self, global, or this). The standardization of globalThis guarantees that modern cross-platform libraries can attach or detect universal runtime features without throwing ReferenceError exceptions across browsers, Node processes, and edge workers.

## Watch out

- Never rely on browser-only globals like `window`, `document`, or `navigator` in Node code.
- Avoid attaching database connections or user session data to `globalThis`; use dependency injection or module singletons.

## Remember

- `globalThis` is the standard ECMAScript global object across Node and browsers.
- Core utilities like `process`, `Buffer`, `console`, and `fetch` are available globally without imports.
- Avoid polluting the global scope with custom application state.
