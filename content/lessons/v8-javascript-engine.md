---
slug: v8-javascript-engine
title: "The V8 JavaScript Engine"
topic: runtime-architecture
kind: concept
summary: "Google V8 compiles JavaScript directly to native machine code using JIT compilation and handles memory management."
tags: [v8, compiler, jit, memory]
related: [what-is-nodejs, single-threaded-architecture, node-core-architecture]
---
> **In one line:** V8 is Google's high-performance C++ engine that compiles JavaScript source code directly into optimized native machine code.

## The idea

Computers and CPUs cannot directly understand human-readable JavaScript text. Traditional scripting languages relied on an interpreter that slowly analyzed and evaluated code line by line.

**V8**, originally designed by Google for the Chrome browser, revolutionizes JavaScript execution through **Just-In-Time (JIT) compilation**. Instead of interpreting code or compiling it ahead of time into a static binary, V8 compiles JavaScript code on the fly while the program is actively running.

V8 contains multiple specialized execution tiers:

1. **Ignition (Interpreter)**: Quickly parses source code into bytecode, enabling instantaneous program startup.
2. **Sparkplug (Fast baseline compiler)**: Compiles bytecode directly to native machine code without performing time-consuming optimizations.
3. **Maglev (Mid-tier compiler)**: Analyzes runtime types and generates performant native code for frequently invoked routines.
4. **TurboFan (Optimizing compiler)**: Takes heavily used ("hot") functions and applies aggressive optimizations like function inlining and loop unrolling based on collected type feedback.

> **Note:** If your JavaScript function consistently receives the same object shapes (monomorphic types), TurboFan produces code that rivals handwritten C++ in performance.

Behind the scenes, V8 optimizes object property access through hidden classes (also known as shapes). When JavaScript objects share the same property names in the identical creation order, V8 assigns them the same hidden class, enabling inline caches to bypass hash map lookups and access memory offsets directly. When properties are dynamically added, deleted, or assigned in inconsistent orders, V8 creates transitions between shapes, degrading optimization.

## See it

V8 handles memory allocation for all JavaScript objects and runs an automatic garbage collector to reclaim unused memory:

```javascript
// Inspecting V8 heap memory usage
const memoryUsage = process.memoryUsage();

console.log({
  heapTotalMB: (memoryUsage.heapTotal / 1024 / 1024).toFixed(2),
  heapUsedMB: (memoryUsage.heapUsed / 1024 / 1024).toFixed(2),
  rssMB: (memoryUsage.rss / 1024 / 1024).toFixed(2),
});
```

The Resident Set Size (`rss`) represents total process memory allocated by the OS, while `heapTotal` and `heapUsed` reflect memory managed by V8.

## Go deeper

V8 divides memory into an "Old Space" and a "New Space" (nursery). Short-lived allocations (like temporary variables in a function) are collected rapidly by the Scavenger algorithm in the nursery. Objects that survive multiple collection cycles are promoted to Old Space, which is cleaned incrementally by the Mark-Sweep-Compact collector to prevent long pauses.

Generational garbage collection divides the V8 heap into spaces: New Space (nursery and intermediate semi-spaces), Old Pointer Space, Old Data Space, Large Object Space, and Code Space. During minor GC cycles (Scavenger), live objects are evacuated between semi-spaces using Cheney's copying algorithm. Major GC cycles (Mark-Sweep-Compact) run concurrently with JavaScript execution using write barriers to minimize latency.

## Watch out

- Avoid polymorphic function calls where parameter object shapes constantly vary; this causes V8 to "deoptimize" functions back to interpreted bytecode.
- Holding references to unused objects in global arrays or closures prevents V8's garbage collector from freeing that memory, causing memory leaks.

## Remember

- V8 compiles JavaScript into native machine code using multi-tiered JIT compilation.
- TurboFan generates heavily optimized machine code for hot functions based on stable type feedback.
- V8 manages the heap and automatically reclaims memory using generational garbage collection.
