---
id: lesson-08
slug: async-callbacks-promises-async-await
title: Asynchronous JavaScript in Node
level: intermediate
order: 8
duration: 40
tags:
  - async
  - promises
  - async-await
  - callbacks
  - concurrency
---

# Learning Objectives

By the end of this lesson you will be able to:

- Explain the **error-first callback** convention and why it led to "callback hell".
- Work with **Promises**: `then`/`catch`/`finally` and their three states.
- Write clean asynchronous code with **`async`/`await`** and `try`/`catch`.
- Convert callback APIs to promises with **`util.promisify`**.
- Run work **in parallel** with `Promise.all`, `allSettled`, `race`, and `any`.

# Why This Concept Exists

Node's whole design is asynchronous: it starts slow I/O and continues instead of waiting.
But *your* code still needs a way to say "do this **after** the file has loaded." Over the
years JavaScript evolved three answers — **callbacks**, then **Promises**, then
**`async`/`await`** — each fixing pain points of the last. You'll encounter all three, so
you need to read and write each and know how they relate.

# Concept Explanation

## Callbacks and the error-first convention

The original pattern: you pass a function that Node calls when the work is done. Node's
convention is **error-first** — the callback's first parameter is an error (or `null`):

```javascript
const fs = require('node:fs');

fs.readFile('data.txt', 'utf8', (err, text) => {
  if (err) {
    console.error('Failed:', err);
    return;
  }
  console.log(text);
});
```

Nesting several callbacks produces the infamous **"pyramid of doom"** — code that drifts
rightward and is hard to read and error-handle:

```javascript
readFile('a', (err, a) => {
  readFile('b', (err, b) => {
    readFile('c', (err, c) => {
      // ...three levels deep, error handling repeated
    });
  });
});
```

## Promises

A **Promise** represents a value that will exist later. It is in one of three states:
**pending**, **fulfilled** (resolved with a value), or **rejected** (with an error). You
attach handlers with `.then()`, `.catch()`, and `.finally()`:

```javascript
import { readFile } from 'node:fs/promises';

readFile('data.txt', 'utf8')
  .then((text) => console.log(text))
  .catch((err) => console.error(err))
  .finally(() => console.log('done'));
```

Promises **chain**: returning a value (or another promise) from `.then` feeds the next
`.then`, and a single `.catch` handles errors from the whole chain — flat, not nested.

## async / await

`async`/`await` is syntax built on Promises that lets asynchronous code read like
synchronous code. Inside an `async` function, `await` pauses until a promise settles and
gives you its value; errors become normal exceptions you catch with `try`/`catch`:

```javascript
import { readFile } from 'node:fs/promises';

async function load() {
  try {
    const text = await readFile('data.txt', 'utf8');
    console.log(text);
  } catch (err) {
    console.error('Failed:', err);
  } finally {
    console.log('done');
  }
}
```

Two facts to internalize:

- An **`async` function always returns a Promise**. `return 42` resolves the promise with
  `42`; a thrown error rejects it.
- **`await` only works inside `async` functions** (and at the top level of an ES Module).

## Converting callbacks to promises

Older APIs still use callbacks. Wrap them with **`util.promisify`**:

```javascript
import { promisify } from 'node:util';
import { readFile } from 'node:fs';

const readFileAsync = promisify(readFile);
const text = await readFileAsync('data.txt', 'utf8');
```

(Many core modules already ship promise versions — e.g. `node:fs/promises` — so reach for
those first.)

## Doing work in parallel

`await` in sequence waits for each step before starting the next. When operations are
**independent**, run them together:

```javascript
// Sequential — total time = a + b + c
const a = await fetchUser();
const b = await fetchPosts();

// Parallel — total time = the slowest one
const [user, posts] = await Promise.all([fetchUser(), fetchPosts()]);
```

The Promise combinators:

| Combinator | Resolves when… | On failure |
| --- | --- | --- |
| `Promise.all` | **all** succeed → array of values | rejects on the **first** failure |
| `Promise.allSettled` | **all** settle → array of `{status, value/reason}` | never rejects |
| `Promise.race` | the **first** to settle (win or lose) | mirrors that first result |
| `Promise.any` | the **first** to **succeed** | rejects only if **all** fail |

# Key Terminology

| Term | Meaning |
| --- | --- |
| **error-first callback** | A callback whose first argument is an error (or `null`). |
| **Promise** | An object representing a future value; pending → fulfilled/rejected. |
| **`async` function** | A function that returns a Promise and can use `await`. |
| **`await`** | Pauses an async function until a promise settles. |
| **`util.promisify`** | Wraps an error-first callback API as a promise-returning one. |
| **`Promise.all`** | Runs promises in parallel; fails fast on the first rejection. |

# Common Mistakes

- **Forgetting `await`.** You get the Promise object instead of the value, and errors go
  unhandled.
- **`await` in a loop for independent work.** That serializes it; use `Promise.all` /
  `map` for parallelism.
- **Unhandled promise rejections.** A rejected promise with no `.catch` (or no `try` around
  `await`) triggers `unhandledRejection`. Always handle errors.
- **Mixing callbacks and promises** for the same operation, causing double execution.
- **Assuming `Promise.all` returns partial results** — it rejects entirely on the first
  failure. Use `allSettled` when you want every outcome.

# Best Practices

- **Prefer `async`/`await`** for new code; it's the most readable.
- **Reach for promise-based core APIs** (`node:fs/promises`, `node:timers/promises`).
- **Parallelize independent awaits** with `Promise.all`.
- **Always handle rejections** — wrap `await` in `try`/`catch` or attach `.catch`.
- **Use `Promise.allSettled`** when you need results from every task even if some fail.

# Summary

- Async evolved **callbacks → Promises → `async`/`await`**; you'll meet all three.
- Callbacks use the **error-first** convention and nest badly.
- **Promises** flatten async flow with `then`/`catch`/`finally` and chaining.
- **`async`/`await`** makes async read like sync; an async function returns a Promise, and
  `try`/`catch` handles errors.
- Run independent work in **parallel** with `Promise.all` (fail-fast) or `allSettled`.

# Flash Cards

- **Q:** What is the error-first callback convention? **A:** The callback's first argument is an error (or `null` if none); the result follows.
- **Q:** What are the three states of a Promise? **A:** Pending, fulfilled (resolved with a value), and rejected (with an error).
- **Q:** What does an `async` function always return? **A:** A Promise — `return x` resolves it with `x`; a thrown error rejects it.
- **Q:** How do you run independent async tasks in parallel and get all results? **A:** `await Promise.all([...])` (or `Promise.allSettled` if some may fail).
- **Q:** Difference between `Promise.all` and `Promise.allSettled`? **A:** `all` rejects on the first failure; `allSettled` waits for every promise and never rejects, returning each outcome.

# Exercises

1. **Easy.** Rewrite an error-first `fs.readFile` callback example using
   `node:fs/promises` with `async`/`await` and `try`/`catch`.
2. **Medium.** Given three independent async functions, first `await` them sequentially and
   time it, then run them with `Promise.all` and compare. Explain the difference.
3. **Challenging.** Fetch several URLs where some may fail. Use `Promise.allSettled` to
   report, per URL, whether it succeeded (with its status) or failed (with its reason),
   without letting one failure abort the rest.

# Further Reading

- Node.js Learn — Asynchronous flow control: https://nodejs.org/en/learn/asynchronous-work/asynchronous-flow-control
- Node.js Learn — Discover Promises in Node.js: https://nodejs.org/en/learn/asynchronous-work/discover-promises-in-nodejs
- MDN — Using promises: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises
- MDN — `async`/`await`: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function
- Node.js API — `util.promisify`: https://nodejs.org/api/util.html#utilpromisifyoriginal
