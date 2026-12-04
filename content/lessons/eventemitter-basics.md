---
slug: eventemitter-basics
title: "EventEmitter fundamentals and custom emitters"
topic: events
kind: task
summary: "Publish and subscribe to domain events with EventEmitter, run one-time listeners with once(), and extend EventEmitter in classes."
goal: "Create custom EventEmitter classes, register listeners with on() and once(), and emit domain events safely."
requires: [fixing-blocked-event-loop]
aliases: [eventemitter-fundamentals, listening-with-on-and-once, emitting-custom-events, inheriting-from-eventemitter]
api: ["EventEmitter", "on / once", "emit"]
tags: [events, eventemitter, patterns, node-events]
related: [eventemitter-errors-and-cleanup, readable-writable-backpressure]
---
## Why you need it

> **Key idea:** **`EventEmitter`** powers Node.js's publish-subscribe model—streams, HTTP servers, and child processes are all built on top of it.

When Corner Café receives an order, the kitchen display wants to show it, the inventory service wants to deduct milk, and analytics wants to count sales. Hardcoding all three inside `placeOrder()` couples everything together.

Instead, an `EventEmitter` lets `placeOrder()` emit `"order"` once while independent listeners react on their own.

> **EventEmitter:** Node.js's built-in publish-subscribe class from `node:events` where objects emit named events and registered listener functions run synchronously in order.

## Registering listeners with `on()` and `once()`

> **Key idea:** **`on()`** fires every time an event happens, **`once()`** automatically unregisters after the first event, and **`emit()`** calls listeners **synchronously**.

```javascript
// order-queue.js
import { EventEmitter } from "node:events";

class OrderQueue extends EventEmitter {
  place(drink) {
    this.emit("order", { drink, at: Date.now() });
  }
}

const queue = new OrderQueue();
queue.once("order", (o) => console.log("First order bonus for:", o.drink));
queue.on("order", (o) => console.log("Barista making:", o.drink));

queue.place("Espresso");
queue.place("Latte");
```

**Result:**

```text
First order bonus for: Espresso
Barista making: Espresso
Barista making: Latte
```

Notice two crucial details:
1. Listeners run in the exact order they were registered.
2. `emit()` executes listeners **synchronously** right away—it is not deferred to a future event loop tick unless a listener schedules async work itself.

> **You might think:** `emitter.emit("order")` schedules listeners asynchronously on the event loop like `setTimeout`.
>
> **Actually:** `emit()` invokes every registered listener synchronously in registration order before returning `true` (or `false` if no listeners existed).

## Extending `EventEmitter` in your own classes

Subclassing `EventEmitter` (`class OrderQueue extends EventEmitter`) is standard Node.js practice. You inherit `.on()`, `.once()`, `.off()`, and `.emit()` while keeping domain methods like `.place(drink)` focused and clean.

## Try it

Run `order-queue.js` and add a third listener that logs `"Receipt queued for: " + o.drink`:

```bash
node order-queue.js
```

Confirm `"First order bonus"` runs only for `"Espresso"`, while the other listeners run for both `"Espresso"` and `"Latte"`.

## Common mistakes

- **Assuming `emit()` is async:** slow synchronous loops inside any listener still block `emit()` and delay the next listener.
- **Using `on()` for one-time startup hooks:** listening with `once("listening", ...)` avoids leaking handlers that only matter once.
- **Calling `super()` incorrectly when subclassing:** if you add a `constructor()` to an `EventEmitter` subclass, call `super()` before touching `this`.

## Recap

- Import `EventEmitter` from `node:events` to build decoupled publish-subscribe workflows.
- `on(event, fn)` runs on every emission; `once(event, fn)` removes itself after firing once.
- `emit(event, ...args)` invokes listeners **synchronously** in registration order.

**Next:** handle `"error"` events safely, prevent listener memory leaks, and consume events with `for await...of`.
