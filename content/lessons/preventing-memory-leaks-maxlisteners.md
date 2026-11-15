---
slug: preventing-memory-leaks-maxlisteners
title: "MaxListenersExceededWarning & Leaks"
topic: events-eventemitter
kind: pitfall
summary: "Diagnose MaxListenersExceededWarning, understand the default limit of 10, and identify forgotten event listener leaks."
tags: [events, memory-leaks, maxlisteners, debugging]
related: [handling-the-error-event, removing-listeners-and-cleanup, inheriting-from-eventemitter]
---
> **In one line:** Node warns when an EventEmitter exceeds 10 listeners to help developers detect forgotten listener memory leaks early.

## The idea

By default, any instance of `EventEmitter` will print a warning to `process.stderr` if you attach more than **10 listeners** to a single event:

```text
(node:12345) MaxListenersExceededWarning: Possible EventEmitter memory leak detected.
11 data listeners added to [EventEmitter]. Use emitter.setMaxListeners() to increase limit
```

This warning does **not** crash your application, but it is an invaluable safeguard. In 95% of cases, exceeding 10 listeners is an accident caused by registering an event listener inside a recurring function or HTTP request loop without unsubscribing:

```tree
How Listener Leaks Happen
  HTTP Request arrives
    server.on('request', (req, res) => {
      database.on('connect', ...) // BUG: Adds 1 listener per HTTP request!
    })
    Result: 1,000 requests = 1,000 listeners retaining memory @red
```

## See it

Triggering the warning and properly configuring the threshold when legitimate:

```javascript
// maxlisteners-demo.js
import { EventEmitter } from 'node:events';

const hub = new EventEmitter();

// If you legitimately need 20 listeners, raise the limit explicitly:
hub.setMaxListeners(25);

for (let i = 1; i <= 20; i++) {
  hub.on('ping', () => {});
}

console.log('Registered 20 listeners cleanly without warnings.');
console.log('Current max listeners limit:', hub.getMaxListeners()); // 25
```

## Go deeper

What should you do when you see `MaxListenersExceededWarning` in your server logs?
1. **Never blindly increase the limit**: Calling `emitter.setMaxListeners(0)` (unlimited) hides the symptom while allowing memory consumption to grow until an Out-Of-Memory (OOM) crash occurs.
2. **Inspect listener functions**: Use `emitter.rawListeners(eventName)` to view the list of registered callback functions and identify where they originated.
3. **Check component lifecycles**: Ensure components call `emitter.off()` when destroyed.

The default limit of 10 listeners per event is an early warning system against accidental memory leaks. When building event hubs where dozens of clients legitimately subscribe to a broadcast channel, explicitly call emitter.setMaxListeners(50) to reflect the expected subscriber capacity. Never pass 0 to disable the limit entirely, as that removes your protection against accidental listener registration inside recurring loops.

To track down stubborn listener leaks in production, Node provides the events.defaultMaxListeners property and process.on('warning', (warning) => { ... }) event. Capturing warning.name === 'MaxListenersExceededWarning' allows monitoring agents like Datadog or Sentry to log full stack traces, pointing engineers directly to the line of code where the uncollected listener was registered.

## Watch out

- Setting `setMaxListeners(0)` disables the safety warning entirely, masking genuine memory leaks.
- In socket and streaming applications, ensure that closing a socket removes all associated data listeners.

## Remember

- The default limit for listeners per event on an EventEmitter is 10.
- The warning is designed to alert you to forgotten listener registrations that leak memory.
- Use `setMaxListeners(N)` only when you have verified that having more than 10 listeners is intentional.
