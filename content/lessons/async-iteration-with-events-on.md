---
slug: async-iteration-with-events-on
title: "Async Iteration with events.on()"
topic: events-eventemitter
kind: api
summary: "Consume streams of events using for await...of loops with the static events.on() helper and AbortSignal cancellation."
tags: [events, async-iteration, for-await-of, abortsignal]
related: [eventemitter-fundamentals, listening-with-on-and-once, inheriting-from-eventemitter]
---
> **In one line:** events.on() converts any EventEmitter into an async iterable consumed with standard for await...of loops.

## The idea

Traditionally, consuming events required attaching callback functions (`emitter.on('item', cb)`). In modern asynchronous JavaScript, asynchronous iteration with **`for await...of`** is often cleaner and easier to reason about because it keeps control flow linear.

The built-in **`events.on(emitter, eventName, options)`** static helper returns an **AsyncIterableIterator** that yields arrays of arguments emitted by the specified event.

| Parameter | Type | Purpose |
|---|---|---|
| `emitter` | `EventEmitter` | The event emitter instance to monitor |
| `eventName` | `string` | The name of the event to listen for |
| `options.signal` | `AbortSignal` | An optional AbortSignal used to stop listening and close the loop |

## See it

Consuming a stream of events with `for await...of` and stopping via an `AbortController`:

```javascript
// async-iter-demo.js
import { EventEmitter, on } from 'node:events';

const ticker = new EventEmitter();
const ac = new AbortController();

const timer = setInterval(() => {
  ticker.emit('price', 'TECH', 105.5);
}, 50);

setTimeout(() => ac.abort(), 120);

try {
  for await (const [sym, price] of on(ticker, 'price', { signal: ac.signal })) {
    console.log(`Update: ${sym} = $${price}`);
  }
} catch (err) {
  if (err.name === 'AbortError') console.log('Consumer stopped cleanly.');
} finally {
  clearInterval(timer);
}
```

## Go deeper

When the `AbortSignal` triggers, the async iterator automatically unsubscribes the underlying listener from the `EventEmitter` and releases internal queue references, guaranteeing zero memory leaks.

The events.on() helper converts any EventEmitter into an asynchronous iterable, enabling linear control flow with for await...of loops. Each iteration yields an array containing the arguments passed to emit(). Passing an AbortSignal in options ensures that when the signal triggers, the iterator cleanly unregisters its internal listener, breaks the loop, and prevents dangling subscriptions from leaking memory.

The async iterable returned by events.on() also supports standard Promise concurrency utilities. For example, you can process incoming event iterations concurrently using p-map or batch them into chunks for bulk database insertions, combining reactive event streams with modern async/await flow control seamlessly.

## Watch out

- The `for await...of` loop will run indefinitely unless terminated with a `break` statement or an `AbortSignal`.
- Because events are queued if the async consumer is slow, high-frequency events can accumulate in memory if not drained fast enough.

## Remember

- `events.on(emitter, eventName)` creates an AsyncIterable from an EventEmitter.
- Consume events linearly using standard `for await (const [args] of on(...))`.
- Pass an `AbortSignal` in options to cleanly break out of the loop and detach listeners.
