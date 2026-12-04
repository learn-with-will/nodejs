---
slug: debugging-with-node-inspector
title: "Debugging with the Node Inspector"
topic: diagnostics-and-debugging
kind: troubleshoot
summary: "Attach Chrome DevTools or VS Code to Node.js using --inspect and --inspect-brk to step through bugs and memory leaks."
goal: "Diagnose runtime bugs and inspect live variables in Node.js using --inspect, --inspect-brk, and DevTools."
requires: [perf-hooks-and-async-context]
aliases: []
api: ["node --inspect", "node --inspect-brk", "debugger"]
tags: [debugging, inspector, devtools, troubleshooting]
related: [perf-hooks-and-async-context, fixing-blocked-event-loop]
---
## What you see

> **Key idea:** When `console.log()` is not enough, **`--inspect`** lets you pause live Node.js code, inspect every closure variable, and capture CPU/memory profiles.

A Corner Café order endpoint miscalculates discounts intermittently, or memory climbs steadily over hours until the process crashes with `JavaScript heap out of memory`.

Adding `console.log()` everywhere forces restarts and still misses hidden closure state or retained object references.

## Why it happens

1. **Silent logic bugs:** unexpected `undefined` values, wrong operator precedence, or stale closures mutate state without throwing an error.
2. **Startup race conditions:** short-lived CLI scripts finish before a debugger even attaches unless paused at line 1.
3. **Retained references (memory leaks):** global caches, unremoved `EventEmitter` listeners, or open closures keep objects reachable so V8's garbage collector cannot free them.

## How to fix it

**Step 1. Launch Node.js with `--inspect` or `--inspect-brk`.**

| Flag | Behavior | Best for |
|---|---|---|
| `node --inspect app.js` | Starts the V8 Inspector WebSocket on `127.0.0.1:9229` while running immediately | Long-running HTTP servers |
| `node --inspect-brk app.js` | Pauses execution on **line 1** until a debugger attaches | CLI scripts or startup bugs |

```bash
node --inspect-brk app.js
# Debugger listening on ws://127.0.0.1:9229/...
```

**Step 2. Attach your debugger client.**
- In **Chrome / Edge**, open `chrome://inspect` and click **Inspect** under Remote Target.
- In **VS Code**, open the Run and Debug view (`Ctrl+Shift+D`) and pick **JavaScript Debug Terminal** or **Attach to Node Process**.

**Step 3. Step through code and check memory.** Drop a `debugger;` statement right before a suspicious branch (or click a line gutter breakpoint), inspect local/closure variables, and step over (`F10`) or into (`F11`) calls. For growing RAM, take two **Heap Snapshots** in the Memory tab a few minutes apart and sort by **Retained Size** to spot growing arrays or listener maps.

Never expose `--inspect=0.0.0.0:9229` on a public server—anyone who can reach port `9229` gains full remote code execution inside your Node.js process! Keep it bound to `127.0.0.1` or tunnel privately over SSH.

## Recap

- Start servers with `node --inspect` (or `--inspect-brk` to pause on line 1 for short scripts).
- Attach Chrome DevTools (`chrome://inspect`) or VS Code to inspect live variables, set breakpoints, and compare heap snapshots.
- Keep `--inspect` bound to `127.0.0.1` only; never expose the inspector port on a public network interface.

**You have finished chapter 17.** Next, chapter 18 closes the course with security hardening, the Node.js Permission Model, Docker, and the final Corner Café production service.
