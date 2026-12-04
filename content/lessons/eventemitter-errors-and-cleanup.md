---
slug: eventemitter-errors-and-cleanup
title: "Error events, cleanup and async iteration"
topic: events
kind: task
summary: "Prevent crashes from unhandled error events, remove stale listeners to stop memory leaks, and iterate events with events.on()."
goal: "Attach error handlers to EventEmitters, clean up listeners with off(), manage maxListeners warnings, and iterate events via events.on()."
requires: [eventemitter-basics]
aliases: [handling-the-error-event, removing-listeners-and-cleanup, preventing-memory-leaks-maxlisteners, async-iteration-with-events-on]
api: ["on('error')", "off()", "events.on()"]
tags: [events, error-handling, memory-leaks, async-iterator]
related: [eventemitter-basics, readable-writable-backpressure]
---
## Why you need it

> **Key idea:** An **`EventEmitter`** with no `"error"` listener **crashes Node.js**, and unremoved listeners cause slow memory leaks.

If a Corner Café receipt printer disconnects and emits `"error"` when nobody is listening, Node.js throws that error as an uncaught exception and exits immediately. Meanwhile, attaching a new `.on()` listener on every HTTP request without cleaning up eventually leaks memory and triggers `MaxListenersExceededWarning`.

## Always handle the `"error"` event

> **Key idea:** Every `EventEmitter` that can fail **must** have an `.on("error", handler)` listener attached.

```javascript
// safe-error.js
import { EventEmitter } from "node:events";

const printer = new EventEmitter();
printer.on("error", (err) => {
  console.error("Printer fault handled:", err.message);
});

printer.emit("error", new Error("Paper jam"));
```

Without that `.on("error")` listener, `printer.emit("error", new Error(...))` immediately crashes the entire process!

> **You might think:** Wrapping `emitter.on("order", ...)` in a `try / catch` also catches `"error"` events emitted later.
>
> **Actually:** `"error"` is a special event name in `EventEmitter`—if no `"error"` listener is registered when `emit("error", err)` runs, Node.js throws `err` uncaught right at the `emit()` site.

## Cleaning up listeners and `MaxListenersExceededWarning`

> **Key idea:** Store a named function reference so you can detach it with **`off()`**, and treat `MaxListenersExceededWarning` as a leak signal first.

| Helper | Purpose |
|---|---|
| `emitter.off(event, fn)` | Removes a specific listener function (alias for `removeListener`) |
| `emitter.removeAllListeners(event)` | Clears all listeners for an event during teardown |
| `emitter.setMaxListeners(n)` | Raises the warning threshold above default `10` when >10 listeners are intentional |

Remember: passing an inline arrow function like `emitter.on("order", () => ...)` cannot be removed later with `.off()` because you lost the function reference.

## Async iteration with `events.on()`

Modern Node.js lets you consume events in an `async` loop using `on()` from `node:events` and cancel cleanly with an `AbortController`:

```javascript
// events-on.js
import { EventEmitter, on } from "node:events";

const bus = new EventEmitter();
const ac = new AbortController();

setTimeout(() => {
  bus.emit("order", "Mocha");
  bus.emit("order", "Cold Brew");
  ac.abort();
}, 20);

try {
  for await (const [drink] of on(bus, "order", { signal: ac.signal })) {
    console.log("Async stream received:", drink);
  }
} catch (err) {
  if (err.name !== "AbortError") throw err;
}
```

When `ac.abort()` runs, `on()` automatically removes its internal listener—no manual `.off()` cleanup required.

## Try it

Run `events-on.js` above, then remove `printer.on("error", ...)` in a separate test to verify an unhandled `"error"` emission crashes Node.js:

```bash
node events-on.js
```

## Common mistakes

- **Omitting an `"error"` listener on emitters or streams:** one transient network hiccup takes down the entire server.
- **Calling `off(event, () => ...)` with a new arrow function:** a fresh arrow function is a different object reference, so the original listener stays attached forever.
- **Silencing `MaxListenersExceededWarning` blindly:** setting `setMaxListeners(100)` hides a real leak unless you intentionally register more than 10 listeners.

## Recap

- Attach `.on("error", fn)` to every `EventEmitter` that can emit errors so Node.js does not crash.
- Keep a named reference to listeners and remove them with `emitter.off(event, fn)` when a request or component finishes.
- Use `on(emitter, event, { signal })` from `node:events` to consume events with `for await...of` and automatic cleanup on abort.

**You have finished chapter 8.** Next, chapter 9 explores binary data in Node.js with `Buffer` and `Uint8Array`.
