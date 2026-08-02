---
id: lesson-10
slug: events-eventemitter
title: Events & the EventEmitter
level: intermediate
order: 10
duration: 30
tags:
  - events
  - eventemitter
  - patterns
  - observer
---

# Learning Objectives

By the end of this lesson you will be able to:

- Explain Node's **event-driven** architecture and the role of **`EventEmitter`**.
- Emit and listen for events with `on`, `once`, `emit`, and `off`.
- Handle the special **`error`** event and avoid crashing the process.
- Recognize and fix **listener leaks**.
- Build your own class on top of `EventEmitter`.

# Why This Concept Exists

Much of Node is **event-driven**: an HTTP server emits a `request` event, a readable
stream emits `data` and `end`, the process emits `exit`. This pattern — one object
announces that something happened, and any number of listeners react — is implemented by a
single core class, **`EventEmitter`**. Learn it once and you understand how servers,
streams, sockets, and processes all communicate.

# Concept Explanation

## The basic pattern

`EventEmitter` lets an object **emit** named events and lets others **subscribe** to them:

```javascript
import { EventEmitter } from 'node:events';

const bus = new EventEmitter();

// listen
bus.on('order', (item, qty) => {
  console.log(`Received order: ${qty} x ${item}`);
});

// emit — listeners run synchronously, in registration order
bus.emit('order', 'coffee', 2); // "Received order: 2 x coffee"
```

Key methods:

| Method | Purpose |
| --- | --- |
| `on(event, listener)` | Add a listener (alias: `addListener`). |
| `once(event, listener)` | Add a listener that runs **at most once**. |
| `emit(event, ...args)` | Fire an event, passing arguments to listeners. |
| `off(event, listener)` | Remove a listener (alias: `removeListener`). |
| `removeAllListeners([event])` | Remove all listeners (for an event, or all). |
| `listenerCount(event)` | How many listeners are attached. |

Two facts that surprise people:

- **Listeners are called synchronously**, in the order they were registered — not on a
  later tick.
- `emit` returns `true` if the event had listeners, `false` otherwise.

## The special `error` event

By convention, emitters signal failure with an **`error`** event. It has a critical rule:
**if an `error` event is emitted and there is no listener for it, `EventEmitter` throws**,
which typically crashes your process.

```javascript
const bus = new EventEmitter();

// Without this listener, the emit below would throw and crash the app:
bus.on('error', (err) => console.error('Handled:', err.message));

bus.emit('error', new Error('something broke'));
```

Always attach an `error` listener to emitters (and streams) that can fail.

## Listener leaks

If you keep adding listeners without removing them, memory grows and Node warns you. By
default, once an event has **more than 10** listeners, Node prints a
`MaxListenersExceededWarning` — usually a sign of a bug (e.g. adding a listener inside a
loop). Fix the leak, or, if many listeners are truly intended, raise the limit with
`emitter.setMaxListeners(n)`.

Use **`once`** for one-shot reactions so listeners clean themselves up, and remove
listeners you no longer need with `off`.

## Promise- and iterator-based consumption

The `events` module offers modern helpers:

- **`events.once(emitter, name)`** returns a Promise that resolves the next time the event
  fires — great with `await`.
- **`events.on(emitter, name)`** returns an **async iterator** you can loop over with
  `for await`.

```javascript
import { once } from 'node:events';

// Wait for the server to be listening before continuing:
server.listen(3000);
await once(server, 'listening');
console.log('Server is up');
```

## Building your own emitter

Extend `EventEmitter` to give your own classes an event API:

```javascript
import { EventEmitter } from 'node:events';

class Job extends EventEmitter {
  run() {
    this.emit('start');
    // ...do work...
    this.emit('progress', 50);
    this.emit('done', { ok: true });
  }
}

const job = new Job();
job.on('progress', (pct) => console.log(`${pct}%`));
job.once('done', (result) => console.log('Finished', result));
job.run();
```

# Key Terminology

| Term | Meaning |
| --- | --- |
| **`EventEmitter`** | The core class implementing the emit/listen pattern. |
| **event** | A named signal an emitter fires (e.g. `'data'`, `'error'`). |
| **listener** | A callback registered to react to an event. |
| **`once`** | Registers a listener that fires at most one time. |
| **`error` event** | Emitting it with no listener throws and can crash the process. |
| **MaxListenersExceededWarning** | Warning after >10 listeners on one event — a likely leak. |

# Common Mistakes

- **Not handling the `error` event**, so a failure throws and crashes the app.
- **Emitting before listeners are attached.** Emits are synchronous and not buffered — a
  listener added *after* `emit` misses it.
- **Adding listeners in a loop or per-request** without removing them, leaking memory.
- **Assuming listeners run asynchronously.** They run immediately and in order.
- **Silencing the max-listeners warning** by raising the limit instead of fixing the leak.

# Best Practices

- **Always attach an `error` listener** to emitters and streams.
- **Prefer `once`** for one-time reactions so listeners clean up automatically.
- **Remove listeners** you no longer need with `off`, especially in long-lived apps.
- **Use `events.once`/`events.on`** to bridge events into `async`/`await` code.
- **Keep listeners small and fast** — they run synchronously and block the emit.

# Summary

- Node is **event-driven**; `EventEmitter` powers the pattern across the platform.
- Use `on`/`once`/`emit`/`off`; listeners run **synchronously in registration order**.
- The **`error`** event throws if unhandled — always listen for it.
- More than **10** listeners on an event triggers a leak warning; fix the cause.
- `events.once`/`events.on` bridge events to Promises and `for await` loops.

# Flash Cards

- **Q:** In what order and when do EventEmitter listeners run? **A:** Synchronously, in the order they were registered.
- **Q:** What happens if an `error` event is emitted with no listener? **A:** EventEmitter throws the error, which typically crashes the process — always attach an `error` listener.
- **Q:** How do you register a listener that fires only once? **A:** Use `emitter.once(event, listener)`.
- **Q:** What does a MaxListenersExceededWarning indicate? **A:** More than 10 listeners on one event — usually a listener leak to fix (or intentionally raise via setMaxListeners).
- **Q:** How do you `await` the next occurrence of an event? **A:** `await once(emitter, eventName)` from `node:events`.

# Exercises

1. **Easy.** Create an `EventEmitter`, register a `greeting` listener, and emit it with a
   name argument. Then emit again after removing the listener with `off` and confirm
   nothing happens.
2. **Medium.** Emit an `error` event with and without an `error` listener attached, and
   observe the difference (crash vs handled). Explain the rule in a comment.
3. **Challenging.** Build a `Timer` class extending `EventEmitter` that emits `tick` every
   second and `done` after N ticks. Consume `done` with `await once(timer, 'done')` and log
   when it resolves.

# Further Reading

- Node.js API — Events (`EventEmitter`): https://nodejs.org/api/events.html
- Node.js API — `events.once`: https://nodejs.org/api/events.html#eventsonceemitter-name-options
- Node.js Learn — The Node.js event emitter: https://nodejs.org/en/learn/asynchronous-work/the-nodejs-event-emitter
