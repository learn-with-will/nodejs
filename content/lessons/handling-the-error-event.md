---
slug: handling-the-error-event
title: "The Special 'error' Event"
topic: events-eventemitter
kind: pitfall
summary: "Always attach an 'error' event listener; unhandled error events throw uncatchable exceptions that crash Node processes."
tags: [events, error, exceptions, pitfalls]
related: [eventemitter-fundamentals, listening-with-on-and-once, preventing-memory-leaks-maxlisteners]
---
> **In one line:** In Node.js EventEmitter, emitting an 'error' event with no listener attached throws an unhandled exception that crashes the process.

## The idea

In EventEmitter, the event name **`'error'`** is treated with special, non-standard semantics.

For any normal event name (like `'data'` or `'userLogin'`), if you emit the event with zero listeners attached, Node simply ignores it and returns `false`.

However, if you emit an **`'error'`** event and there are **zero listeners registered**:
1. Node treats the error as an uncaught exception.
2. It prints the full error stack trace to `process.stderr`.
3. The entire Node.js process terminates immediately with **exit code 1**.

| Event Name | Listeners Attached? | What happens on `emit()` |
|---|---|---|
| `'data'` | No | Silently ignored; returns `false` |
| `'custom'` | No | Silently ignored; returns `false` |
| `'error'` | **No** | **Process crashes immediately with uncaught exception!** |
| `'error'` | **Yes** | Your listener function receives the Error object cleanly |

## See it

Compare what happens when an error event is unhandled versus properly caught:

```javascript
// error-event-demo.js
import { EventEmitter } from 'node:events';

const worker = new EventEmitter();

// CRITICAL: Always attach an error listener!
worker.on('error', (err) => {
  console.error('[Worker Error Handler] Caught internal error:', err.message);
});

// Emitting error safely:
worker.emit('error', new Error('Failed to connect to background queue'));

console.log('Application survived the error event successfully.');
```

If the `worker.on('error', ...)` listener were commented out, the script would immediately abort:

```text
node:events:496
      throw er; // Unhandled 'error' event
      ^
Error: Failed to connect to background queue
```

## Go deeper

In Node 12.6+, `EventEmitter` introduced a special symbol: **`events.errorMonitor`**. It allows monitoring tools to inspect emitted errors without consuming them or altering the error handling lifecycle:
```javascript
import { errorMonitor } from 'node:events';

emitter.on(errorMonitor, (err) => {
  metricsService.increment('errors.total');
});
```

Node enforces a strict safety rule for EventEmitter instances: if an 'error' event is emitted and no listener is registered for 'error', Node treats it as an uncaught exception, prints a stack trace to stderr, and crashes the process. To prevent catastrophic crashes, always attach an error listener to every event emitter instance, or use the events.captureRejections option to automatically forward async errors from listener functions to the error handler.

## Watch out

- Never emit an `'error'` event without ensuring that callers or consumers have registered a listener.
- Every stream in Node (like HTTP requests or file streams) is an EventEmitter; always attach `.on('error')` or use `stream.pipeline`.

## Remember

- The `'error'` event is special; unhandled error events crash the Node process.
- Always attach an `on('error', cb)` listener to any EventEmitter that can encounter failures.
- Use `events.errorMonitor` to observe errors for logging without intercepting normal handling.
