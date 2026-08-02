---
id: lesson-13
slug: error-handling-and-debugging
title: Error Handling & Debugging
level: intermediate
order: 13
duration: 35
tags:
  - errors
  - debugging
  - exceptions
  - inspector
---

# Learning Objectives

By the end of this lesson you will be able to:

- Throw and inspect **`Error`** objects, including `message`, `stack`, and `cause`.
- Handle errors correctly across **callbacks, promises, and `async`/`await`**.
- Distinguish **operational** from **programmer** errors.
- Use `uncaughtException` and `unhandledRejection` as **last resorts**.
- Debug with the built-in **inspector** (`--inspect`) and `node --watch`.

# Why This Concept Exists

Things fail: files go missing, networks drop, inputs are malformed. Robust programs don't
pretend otherwise — they **detect**, **handle**, and **report** failures clearly. Node
spreads errors across several mechanisms (thrown exceptions, rejected promises, error-first
callbacks, `error` events), so you need one coherent mental model to handle them all —
plus the tools to find the bug when something slips through.

# Concept Explanation

## The `Error` object

Always throw **`Error`** instances (or subclasses), never strings — errors carry a
`message`, a `name`, and a **`stack`** trace that tells you where they came from:

```javascript
const err = new Error('File not found');
err.name;    // 'Error'
err.message; // 'File not found'
err.stack;   // 'Error: File not found\n    at ...'
```

Create **custom error types** to distinguish categories, and attach a **`cause`** to keep
the original error when you wrap it:

```javascript
class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

try {
  JSON.parse('{bad');
} catch (original) {
  throw new Error('Could not load config', { cause: original });
}
```

## Handling by style

- **Synchronous / `async`-`await`** — wrap in `try`/`catch`:

  ```javascript
  try {
    const data = await readFile('config.json', 'utf8');
  } catch (err) {
    console.error('Load failed:', err.message);
  }
  ```

- **Promises** — attach `.catch`:

  ```javascript
  readFile('config.json', 'utf8').catch((err) => console.error(err));
  ```

- **Error-first callbacks** — check the first argument:

  ```javascript
  fs.readFile('config.json', 'utf8', (err, data) => {
    if (err) return console.error(err);
  });
  ```

- **EventEmitters / streams** — listen for the **`error`** event (unhandled ones throw).

## Operational vs programmer errors

A useful distinction:

- **Operational errors** are expected runtime conditions — a missing file, a timeout, bad
  user input. **Handle** them gracefully (retry, respond 400, use a default).
- **Programmer errors** are bugs — calling a method on `undefined`, passing the wrong type.
  Don't try to "recover"; **fix the code**. In a server, the safest response to an unknown
  programmer error is often to log it and let the process restart cleanly.

## Last-resort process handlers

Node emits process-level events when an error escapes everything:

```javascript
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
  process.exitCode = 1;
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
  process.exit(1); // state may be corrupt — exit and let a supervisor restart
});
```

These are **safety nets for logging**, not a way to keep running as if nothing happened.
After an uncaught exception the process is in an unknown state; log and exit.

## Debugging tools

- **The inspector.** Start Node with `--inspect` (or `--inspect-brk` to break on the first
  line) and connect Chrome DevTools (via `chrome://inspect`) or VS Code's debugger for
  breakpoints, stepping, and variable inspection:

  ```bash
  node --inspect app.js
  node --inspect-brk app.js   # pause before any code runs
  ```

- **`node --watch`** restarts your program automatically when files change — great for a
  fast edit/run loop:

  ```bash
  node --watch server.js
  ```

- **`console` methods** beyond `log`: `console.error` (to stderr), `console.table`,
  `console.dir`, and `console.time`/`timeEnd` for quick measurements.
- **The `debugger` statement** pauses execution when a debugger is attached.

# Key Terminology

| Term | Meaning |
| --- | --- |
| **`Error`** | The object representing a failure; has `message`, `name`, `stack`. |
| **`cause`** | An option/property linking an error to the one that triggered it. |
| **operational error** | An expected runtime failure to handle gracefully. |
| **programmer error** | A bug to fix, not to recover from. |
| **`unhandledRejection`** | Process event for a rejected promise with no handler. |
| **`--inspect`** | Flag that enables the debugging inspector. |

# Common Mistakes

- **Throwing strings** (`throw 'oops'`) — no stack trace, no `message`. Throw `Error`s.
- **Swallowing errors** with an empty `catch {}`, hiding real failures.
- **Forgetting `error` handlers** on streams/emitters, crashing the app.
- **Using `uncaughtException` to keep running** in a corrupt state — log and exit instead.
- **Only using `console.log`** when the inspector would find the bug far faster.

# Best Practices

- **Throw and propagate `Error` objects**; add custom types and `cause` for context.
- **Handle each async style's errors** (`try`/`catch`, `.catch`, error-first, `error`
  event).
- **Separate operational from programmer errors** and treat them differently.
- **Log centrally**, include stack traces, and **exit** on unknown fatal errors so a
  process manager can restart.
- **Learn the inspector and `--watch`** — they beat sprinkling `console.log`.

# Summary

- Throw **`Error`** instances (with `message`, `stack`, and optionally `cause`), never
  strings.
- Handle errors per style: `try`/`catch` for `await`, `.catch` for promises, the first
  argument for callbacks, and the **`error`** event for emitters/streams.
- Treat **operational** errors gracefully and **programmer** errors as bugs to fix.
- Use `unhandledRejection`/`uncaughtException` only to **log and exit**.
- Debug with **`--inspect`**, **`--watch`**, and richer `console` methods.

# Flash Cards

- **Q:** Why throw `Error` objects instead of strings? **A:** Errors carry a message, name, and stack trace; strings don't, making failures hard to diagnose.
- **Q:** How do you attach the original error when wrapping one? **A:** Pass `{ cause: original }` to the new `Error` constructor.
- **Q:** How should you handle errors from an awaited async call? **A:** Wrap the `await` in a `try`/`catch` block.
- **Q:** What's the right response to an `uncaughtException`? **A:** Log it and exit — the process may be in a corrupt state; let a supervisor restart it.
- **Q:** Which flag lets you set breakpoints with Chrome DevTools or VS Code? **A:** `--inspect` (or `--inspect-brk` to pause on the first line).

# Exercises

1. **Easy.** Write a function that `JSON.parse`s a string inside `try`/`catch` and, on
   failure, throws a new `Error` with a helpful message and `{ cause }` set to the original.
2. **Medium.** Create a `ValidationError` subclass with a `field` property. Throw it from a
   validator, catch it, and branch your handling based on `err instanceof ValidationError`.
3. **Challenging.** Add `unhandledRejection` and `uncaughtException` handlers that log and
   set a non-zero exit code. Trigger each deliberately and confirm the handlers run. Then
   run the script under `node --inspect-brk` and step through it in a debugger.

# Further Reading

- Node.js API — Errors: https://nodejs.org/api/errors.html
- Node.js Learn — Error handling in Node.js: https://nodejs.org/en/learn/asynchronous-work/error-handling
- Node.js — Debugging guide: https://nodejs.org/en/learn/getting-started/debugging
- Node.js API — `process` events (`uncaughtException`, `unhandledRejection`): https://nodejs.org/api/process.html#event-uncaughtexception
