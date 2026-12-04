---
slug: async-and-promises
title: "Promises, async/await and callbacks"
topic: async-fundamentals
kind: concept
summary: "Write readable async/await code with try/catch, understand Node's error-first callback convention, and convert callbacks with util.promisify."
goal: "Read and write async/await code, recognize Node's error-first callback convention, and wrap callback APIs with util.promisify."
requires: [project-cafe-ledger]
aliases: [error-first-callbacks, promises-and-async-await, util-promisify-bridge]
api: ["async / await", "util.promisify", "node:timers/promises"]
tags: [async, promises, callbacks, promisify]
related: [reading-and-writing-files, concurrent-promises-and-errors]
---
## Why you need it

> **Key idea:** **`async` and `await`** let you write non-blocking file and network steps cleanly from top to bottom without deeply nested callbacks.

Before Promises, Node.js libraries passed a callback function into every I/O operation. Chaining three Corner Café steps—read the menu, fetch stock, save a receipt—created nested triangles of indentation called **callback hell**.

Modern Node.js uses Promises and `async/await` everywhere, while `util.promisify()` bridges older callback libraries into the same clean style.

## Error-first callbacks (legacy convention)

> **Key idea:** Classic Node.js callbacks always take **`(err, result)`**, putting the error in the first slot.

> **Error-first callback:** a Node.js convention where callbacks receive an `Error` (or `null` on success) as their first parameter and the result second.

```javascript
// legacy-callback.js
function lookupStockCallback(drink, cb) {
  if (!drink) return cb(new Error("Drink name required"));
  setTimeout(() => cb(null, { drink, cupsLeft: 12 }), 10);
}

lookupStockCallback("Espresso", (err, stock) => {
  if (err) return console.error(err.message);
  console.log(stock); // { drink: 'Espresso', cupsLeft: 12 }
});
```

Checking `if (err) return ...` first guarantees you never accidentally process an `undefined` result after a failure.

## `Promise` and `async` / `await`

> **Key idea:** A **`Promise`** represents a future result, and **`await`** pauses only the current `async` function until it settles.

> **Promise:** an object representing an asynchronous operation that is pending, fulfilled with a value, or rejected with an error.

```javascript
// async-order.js
import { readFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

async function loadMenu() {
  try {
    await delay(10);
    const raw = await readFile("menu.json", "utf8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Failed to load menu:", err.message);
    return {};
  }
}

await loadMenu();
```

Notice `node:timers/promises` gives you an awaitable `setTimeout` without writing manual `new Promise(...)` wrappers. Also remember that top-level `await` works directly inside ES Modules.

> **You might think:** Using `await` freezes the entire Node.js server the same way `readFileSync` does.
>
> **Actually:** `await` suspends **only that `async` function** while libuv runs the I/O in the background, leaving the main thread free for other requests.

## Bridging callbacks with `util.promisify`

When a legacy library only exposes an `(err, value)` callback, wrap it once with `promisify` from `node:util`:

```javascript
// promisify-demo.js
import { promisify } from "node:util";

function lookupStockCallback(drink, cb) {
  if (!drink) return cb(new Error("Drink name required"));
  setTimeout(() => cb(null, { drink, cupsLeft: 12 }), 10);
}

const lookupStock = promisify(lookupStockCallback);
const stock = await lookupStock("Espresso");
console.log("promisified:", stock);
```

## Common mistakes

- **Forgetting `return` after `if (err)` in a callback:** execution falls through and crashes trying to read `result`.
- **Leaving out `await` before an `async` call:** you get a `Promise { <pending> }` object instead of the data, and `try / catch` will not catch rejections.
- **Wrapping `util.promisify()` around non-standard callbacks:** functions that pass `(result)` instead of `(err, result)` will treat the result as an error!

## Recap

- Classic Node.js APIs pass `(err, result)` to callbacks, checking `err` first.
- **`async` / `await`** lets you handle **Promises** with normal `try / catch` without blocking the event loop.
- Use `node:timers/promises` for awaitable delays and `util.promisify()` to convert legacy error-first functions.

**Next:** let's run multiple async operations concurrently and catch rejected promises safely.
