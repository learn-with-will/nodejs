---
slug: removing-listeners-and-cleanup
title: "Removing Listeners and Cleanup"
topic: events-eventemitter
kind: technique
summary: "Unsubscribe handlers using off() or removeListener() with named function references to prevent memory retention."
tags: [events, cleanup, listeners, off, memory]
related: [listening-with-on-and-once, preventing-memory-leaks-maxlisteners, inheriting-from-eventemitter]
---
> **In one line:** Remove event listeners with emitter.off() using a reference to the exact same function that was registered.

## The idea

Whenever you register an event listener (`emitter.on('data', handler)`), the emitter stores a reference to that callback function inside an internal listener array.

If the emitter has a long lifespan (such as an application-wide message bus or an active database connection) and you attach listeners from short-lived objects (such as HTTP request handlers), those short-lived objects are retained in memory by the emitter. This is one of the most common causes of **memory leaks** in Node.js.

To detach listeners, use **`emitter.off(event, listener)`** (or its alias `emitter.removeListener()`).

| Removal Method | Behavior |
|---|---|
| `emitter.off(event, fn)` | Removes a specific named listener function from `event` |
| `emitter.removeAllListeners(event)` | Removes ALL listeners registered for `event` |
| `emitter.removeAllListeners()` | Removes every listener for every event on the emitter |

## See it

Correctly unsubscribing a named listener function:

```javascript
// cleanup-demo.js
import { EventEmitter } from 'node:events';

const bus = new EventEmitter();

function onMessage(payload) {
  console.log('Received message:', payload);
}

// 1. Subscribe with named function reference
bus.on('message', onMessage);
console.log('Listeners count:', bus.listenerCount('message')); // 1

bus.emit('message', 'Hello World');

// 2. Unsubscribe cleanly
bus.off('message', onMessage);
console.log('Listeners count after off():', bus.listenerCount('message')); // 0

// This emit produces no output because the listener was removed
bus.emit('message', 'This will not be logged');
```

## Go deeper

A common mistake is attempting to unsubscribe using an anonymous inline arrow function:
```javascript
// BROKEN: These two arrow functions have different memory references!
bus.on('data', (d) => console.log(d));
bus.off('data', (d) => console.log(d)); // Does NOTHING!
```
Because the arrow function passed to `off()` is a newly created function with a different memory identity, `EventEmitter` cannot find it, and the original listener remains active forever.

Managing event listener lifecycles is essential for long-running services. When a short-lived component (such as an incoming HTTP request or temporary socket) registers listeners on a long-lived singleton (such as a database client or application event bus), those listeners remain in memory even after the request finishes. Always call emitter.off() or use an AbortSignal to unregister callbacks and allow garbage collection to reclaim memory.

## Watch out

- Always store named function references when you intend to unsubscribe later.
- Be careful with `removeAllListeners()`; it strips listeners attached by other parts of your application or libraries.

## Remember

- Use `emitter.off()` or `emitter.removeListener()` to unregister callbacks.
- You must supply the exact same function reference that was passed to `on()`.
- Inspect active listener counts at any time using `emitter.listenerCount(event)`.
