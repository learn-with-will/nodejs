---
slug: eventemitter-fundamentals
title: "EventEmitter Core Architecture"
topic: events-eventemitter
kind: api
summary: "The EventEmitter class from node:events forms the reactive backbone of Node streams, servers, and sockets."
tags: [events, eventemitter, architecture, observer]
related: [listening-with-on-and-once, emitting-custom-events, handling-the-error-event]
---
> **In one line:** The EventEmitter implements the publish-subscribe pattern, allowing objects to notify listeners when state changes occur.

## The idea

Node's architecture is heavily event-driven. Rather than polling for updates, core abstractions like HTTP servers, TCP sockets, and streams notify your application when interesting things happen:
- An HTTP server emits `'request'` when a client connects.
- A readable stream emits `'data'` when new bytes arrive from disk.
- A process emits `'exit'` when terminating.

All of these capabilities inherit from the **`EventEmitter`** class in the built-in **`node:events`** module.

| Key Method | What it does |
|---|---|
| `emitter.on(event, listener)` | Registers a callback function to be invoked whenever `event` is emitted |
| `emitter.once(event, listener)` | Registers a callback that fires once and removes itself immediately |
| `emitter.emit(event, ...args)` | Synchronously invokes all registered listeners for `event` with arguments |
| `emitter.off(event, listener)` | Unregisters a specific listener function |

> **Note:** By default, when an event is emitted, `EventEmitter` executes all registered listeners **synchronously** in the order they were registered.

## See it

Creating an instance of `EventEmitter` and subscribing to custom events:

```javascript
// events-demo.js
import { EventEmitter } from 'node:events';

const orderEmitter = new EventEmitter();

// 1. Register listener for 'orderPlaced'
orderEmitter.on('orderPlaced', (orderId, amount) => {
  console.log(`[Billing] Charged $${amount} for order #${orderId}`);
});

orderEmitter.on('orderPlaced', (orderId) => {
  console.log(`[Warehouse] Preparing packing slip for order #${orderId}`);
});

// 2. Emit the event with arguments
console.log('Emitting orderPlaced event...');
orderEmitter.emit('orderPlaced', 1042, 89.95);
console.log('All event listeners completed synchronously.');
```

Executing this script reveals the synchronous execution flow:

```text
Emitting orderPlaced event...
[Billing] Charged $89.95 for order #1042
[Warehouse] Preparing packing slip for order #1042
All event listeners completed synchronously.
```

## Go deeper

Because listeners execute synchronously, a slow or blocking operation inside an event listener blocks the `emit()` call and all subsequent listeners! If a listener needs to perform asynchronous work, it can return a Promise or initiate async I/O, but `emit()` does not await it.

The EventEmitter class is the foundational building block for reactive architecture in Node. Core components like HTTP servers, TCP sockets, and streams all inherit from EventEmitter. When emit() is called, listeners are invoked synchronously in the exact order they were registered. This synchronous invocation ensures deterministic execution and prevents subtle race conditions between event publication and listener execution.

## Watch out

- Remember that `emit()` does not await asynchronous listeners; errors thrown in async listeners become unhandled rejections unless caught inside the listener.
- Event names are case-sensitive strings or symbols (e.g. `'data'` is distinct from `'Data'`).

## Remember

- `EventEmitter` from `node:events` powers Node's event-driven architecture.
- Listeners execute synchronously in the order they were attached.
- Register listeners with `.on()` and trigger them with `.emit()`.
