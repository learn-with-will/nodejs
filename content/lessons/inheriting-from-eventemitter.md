---
slug: inheriting-from-eventemitter
title: "Subclassing EventEmitter"
topic: events-eventemitter
kind: pattern
summary: "Extend EventEmitter in modern ES6 classes to build domain models and service components with event-driven notifications."
tags: [events, classes, inheritance, oop]
related: [eventemitter-fundamentals, emitting-custom-events, async-iteration-with-events-on]
---
> **In one line:** Extend EventEmitter with class MyService extends EventEmitter to build reactive, event-driven domain components.

## The idea

The standard way to build event-driven business components in Node is by subclassing `EventEmitter`. Rather than passing callbacks into constructors, your class inherits `on`, `emit`, `once`, and `off` directly:

```tree
EventEmitter Hierarchy
  EventEmitter (node:events base)
    FileDownloader (custom domain class)
      emit('started') @blue
      emit('progress') @blue
      emit('completed') @green
```

Common examples across Node's ecosystem include:
- A `DatabaseConnection` class emitting `'connected'`, `'disconnect'`, and `'reconnecting'`.
- A `FileDownloader` class emitting `'progress'` and `'completed'`.
- A `JobQueue` class emitting `'jobSuccess'` and `'jobFailure'`.

## See it

Building a download progress tracker by extending `EventEmitter`:

```javascript
// downloader.js
import { EventEmitter } from 'node:events';

class FileDownloader extends EventEmitter {
  constructor(url) {
    super(); // MUST call super() to initialize EventEmitter internals
    this.url = url;
  }

  async start() {
    this.emit('started', this.url);
    for (const p of [25, 50, 75, 100]) {
      this.emit('progress', p);
    }
    this.emit('completed', this.url);
  }
}

const dl = new FileDownloader('https://example.com/archive.zip');
dl.on('progress', (pct) => console.log(`Progress: ${pct}%`));
dl.on('completed', (url) => console.log('Done:', url));
await dl.start();
```

Executing this component produces clean, decoupled progress notifications:

```text
Download started: https://example.com/archive.zip
Progress: 25%
Progress: 50%
Progress: 75%
Progress: 100%
Done downloading: https://example.com/archive.zip
```

## Go deeper

Always remember to call **`super()`** in your constructor. If you omit `super()`, the internal `_events` map that stores listener arrays is not initialized, causing runtime errors when calling `this.on()` or `this.emit()`.

Subclassing EventEmitter allows you to encapsulate private state and complex internal workflows while presenting an intuitive, observable public API. When extending EventEmitter in ES6 classes, calling super() in the constructor initializes the internal _events map. Emitting events from within asynchronous class methods allows external callers to react to intermediate milestones (such as download progress or batch processing stages) without coupling the service to specific UI or logging logic.

## Watch out

- Forgetting to call `super()` in the child class constructor throws `ReferenceError: Must call super constructor`.
- Remember to emit an `'error'` event on failure so consumers can handle unexpected issues.

## Remember

- Extend `EventEmitter` using standard ES6 `class MyClass extends EventEmitter`.
- Always call `super()` inside the constructor to initialize internal listener maps.
- Use custom event classes to build reactive, observable services throughout your architecture.
