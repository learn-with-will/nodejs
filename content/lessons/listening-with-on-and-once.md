---
slug: listening-with-on-and-once
title: "Listening with on() and once()"
topic: events-eventemitter
kind: api
summary: "Register persistent listeners with emitter.on() and one-time triggers with emitter.once() for discrete state transitions."
tags: [events, on, once, listeners]
related: [eventemitter-fundamentals, emitting-custom-events, removing-listeners-and-cleanup]
---
> **In one line:** Use on() to listen for recurring events and once() for one-time milestone transitions like connections or completion.

## The idea

Applications encounter two fundamental categories of events:
1. **Recurring events**: Events that occur repeatedly throughout an application's lifecycle (e.g. incoming `'data'` chunks, user keystrokes, heartbeat pings). These require persistent listeners registered with **`emitter.on()`**.
2. **One-time milestones**: State transitions that occur exactly once during a component's lifecycle (e.g. `'ready'`, `'close'`, `'authenticated'`). These are best handled with **`emitter.once()`**, which automatically unsubscribes after the first execution.

| Listener Type | Registration Method | How many times it fires | Cleanup Needed? |
|---|---|---|---|
| **Persistent** | `emitter.on(event, fn)` | Every time `emit()` is called | **Yes** (must call `off` when done) |
| **One-Time** | `emitter.once(event, fn)` | Exactly once | **No** (unsubscribes automatically) |

```tree
Event Handling Decision Tree
  Will this event happen repeatedly?
    [Yes: Multiple times] Use emitter.on() | stream chunks, user clicks @blue
    [No: Exactly once] Use emitter.once() | ready, close, connected @green
```

## See it

Comparing `on()` and `once()` on a connection state emitter:

```javascript
// once-demo.js
import { EventEmitter } from 'node:events';

const connection = new EventEmitter();

// One-time listener for server readiness
connection.once('connect', () => {
  console.log('[ONCE] Handshake established with server.');
});

// Persistent listener for incoming heartbeat pings
connection.on('ping', (seq) => {
  console.log(`[ON] Received ping #${seq}`);
});

// Simulate events
connection.emit('connect');
connection.emit('connect'); // Ignored! The listener already unregistered.

connection.emit('ping', 1);
connection.emit('ping', 2);
```

The output confirms that the `connect` listener fired only once:

```text
[ONCE] Handshake established with server.
[ON] Received ping #1
[ON] Received ping #2
```

## Go deeper

Node also provides **`events.once(emitter, eventName)`**, a static promise-based helper. It returns a native Promise that resolves the next time the specified event fires:

```javascript
import { once } from 'node:events';

// Wait for a server or stream to finish initializing using await!
await once(server, 'listening');
console.log('Server is actively accepting traffic.');
```

## Watch out

- Using `emitter.on()` for one-time initialization events creates memory leaks if the emitter outlives the listener.
- If the event passed to `events.once()` also emits an `'error'` event, the returned Promise rejects automatically.

## Remember

- Use `emitter.on()` for recurring stream or socket events.
- Use `emitter.once()` for one-off lifecycle transitions to prevent memory retention.
- Use `await events.once(emitter, event)` to await events cleanly as Promises.
