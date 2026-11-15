---
slug: emitting-custom-events
title: "Emitting Events and Passing Payloads"
topic: events-eventemitter
kind: technique
summary: "Trigger named events synchronously using emitter.emit(), passing arbitrary arguments to all subscribed listener functions."
tags: [events, emit, payloads, architecture]
related: [eventemitter-fundamentals, listening-with-on-and-once, handling-the-error-event]
---
> **In one line:** emitter.emit() synchronously invokes all listeners attached to an event name, passing arbitrary payload arguments.

## The idea

When building service layers, event emission decouples business logic from secondary side-effects. For example, when a new user registers:
- The core service creates the database record.
- The service emits a `'userRegistered'` event.
- Independent listener components handle secondary tasks (sending welcome emails, creating Stripe billing accounts, logging analytics) without bloating the registration function.

```tree
Decoupled Architecture with emit()
  User Service registers account
    emitter.emit('userRegistered', user)
      [Listener 1] Send welcome email @blue
      [Listener 2] Provision billing account @blue
      [Listener 3] Update audit metrics @green
```

The return value of **`emitter.emit(eventName, ...args)`** is a boolean:
- **`true`**: If at least one listener was registered and invoked.
- **`false`**: If zero listeners were registered for this event.

## See it

Emitting custom events with structured payload objects:

```javascript
// service-demo.js
import { EventEmitter } from 'node:events';

class UserService extends EventEmitter {
  async register(username, email) {
    console.log(`Registering user ${username} in database...`);
    const newUser = { id: Date.now(), username, email };

    // Emit event with payload
    const hadListeners = this.emit('userRegistered', newUser);
    console.log(`Event dispatched (Had listeners: ${hadListeners})`);
    return newUser;
  }
}

const service = new UserService();

// Attach decoupled subscriber
service.on('userRegistered', (user) => {
  console.log(`[Email Service] Dispatched welcome email to ${user.email}`);
});

await service.register('will', 'will@example.com');
```

## Go deeper

Because listeners execute in registration order, you can insert high-priority listeners at the front of the queue using **`emitter.prependListener()`** or **`emitter.prependOnceListener()`**:

```javascript
// Runs BEFORE standard listeners, even if registered later!
emitter.prependListener('userRegistered', (user) => {
  console.log('[Security Audit] Verified registration credentials.');
});
```

When emitting events, you can pass any number of arguments to listener callbacks. It is common practice to pass a single payload object containing relevant context: emitter.emit('user:created', { userId, timestamp, metadata }). This payload pattern makes it easy to add new properties in future versions without breaking existing listener signatures that destructure only the specific fields they require.

## Watch out

- Mutating payload objects inside an event listener affects all subsequent listeners in the execution chain.
- If zero listeners are registered, `emit()` silently returns `false` (except for the special `'error'` event).

## Remember

- `emitter.emit(event, ...args)` passes arbitrary arguments to all registered listeners.
- `emit()` returns `true` if listeners were invoked, and `false` if none were registered.
- Use `prependListener()` to position critical handlers at the front of the listener queue.
