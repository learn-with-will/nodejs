---
slug: node-vs-browser-runtimes
title: "Node.js vs Browser Runtimes"
topic: runtime-architecture
kind: concept
summary: "While both run JavaScript, Node provides access to files, processes, and network sockets without browser DOM or Window APIs."
tags: [comparison, browser, runtime, globals]
related: [what-is-nodejs, lts-vs-current-releases, node-core-architecture]
---
> **In one line:** Node and browsers execute the same ECMAScript language, but expose completely different host environments and global capabilities.

## The idea

Both Google Chrome and Node.js use the V8 engine to parse and execute JavaScript according to the ECMAScript specification. Standard features like arrays, promises, arrow functions, and classes behave identically in both environments.

However, the **host environment** — the APIs injected by the runtime into the global scope — differs completely:

| Capability | Browser (Chrome, Safari, Firefox) | Node.js |
|---|---|---|
| **Primary focus** | Interacting with users and web pages | Backend servers, background jobs, tools |
| **Global object** | `window`, `document` | `globalThis`, `process` |
| **DOM manipulation** | Native (`document.querySelector`) | None (requires libraries like JSDOM) |
| **Local file system** | Sandboxed; strictly restricted | Full read/write via `node:fs` |
| **Network listening** | Cannot bind server TCP/HTTP ports | Can bind and listen on any open network port |
| **Process control** | No access to OS processes or argv | Full control via `process.argv`, `process.exit` |

> **Tip:** Modern JavaScript standards introduced `globalThis`, which provides a standardized universal identifier for the global object across both browsers and Node.

While a browser's security sandbox prevents web pages from reading arbitrary files or inspecting active processes on the user's computer, Node is designed from the ground up for server-side system programming, giving your code direct access to the operating system kernel, network interfaces, and low-level system hardware.

## See it

Code written for Node fails in the browser if it relies on backend modules, and browser code fails in Node if it touches DOM nodes:

```javascript
// environment-check.js
const isNode = typeof process !== 'undefined' && process.versions?.node != null;
const isBrowser = typeof window !== 'undefined' && typeof window.document !== 'undefined';

console.log({ isNode, isBrowser });

if (isNode) {
  console.log('Host operating system:', process.platform);
} else if (isBrowser) {
  console.log('Screen width:', window.innerWidth);
}
```

When executed in Node, this prints `{ isNode: true, isBrowser: false }`.

## Go deeper

Recent years have seen convergence between the environments. Node now includes standard web APIs like `fetch()`, `AbortController`, `EventTarget`, `FormData`, `URL`, and `Web Streams`. This makes it easier than ever to write isomorphic JavaScript libraries that run seamlessly in both client browsers and server backends.

When writing isomorphic code intended to run in both browsers and Node (such as utility packages, validation libraries, or state managers), rely on ECMAScript standard primitives and universal Web APIs. Avoid direct references to `window` or `process` without checking their existence first. Many modern testing frameworks and edge runtimes also implement standard Web APIs, making isomorphic code portable across the modern JavaScript ecosystem.

## Watch out

- Attempting to access `window` or `document` in Node throws a runtime `ReferenceError: window is not defined`.
- Attempting to import `node:fs` or `node:child_process` inside a standard browser bundle causes bundler errors unless polyfilled.

## Remember

- Node and browsers share the ECMAScript language core but provide different host APIs.
- Node provides direct access to the filesystem, network sockets, and operating system processes.
- Modern Node includes standard Web APIs like `fetch`, `URL`, and `AbortController` for cross-environment compatibility.
