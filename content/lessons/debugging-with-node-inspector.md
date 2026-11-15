---
slug: debugging-with-node-inspector
title: "Debugging with the Node Inspector"
topic: testing-tooling-production
kind: tool
summary: "Step through execution, set breakpoints, and inspect live memory using node --inspect and Chrome DevTools."
tags: [debugging, inspector, devtools, breakpoints]
related: [measuring-performance-with-perf-hooks, testing-with-node-test-runner, assertions-with-node-assert]
---
> **In one line:** The --inspect flag opens a WebSocket debugging interface for Chrome DevTools and IDEs to step through code.

## The idea

Relying solely on `console.log()` to debug complex backend issues is slow and limited: you cannot pause execution, inspect nested variable closures interactively, or profile CPU bottlenecks on the fly.

Node has a built-in debugging client based on the **V8 Inspector Protocol**:
- Running `node --inspect app.js` opens a WebSocket listener (default: port `9229`).
- Any compatible debugging tool (Chrome DevTools, VS Code, WebStorm) can connect to this port.
- You can set visual **breakpoints**, step through code line by line, inspect the call stack, and evaluate expressions in the live runtime context.

| CLI Debug Flag | Behavior | Recommended For |
|---|---|---|
| `node --inspect app.js` | Starts app immediately; debugger can connect anytime | Web servers and long-running services |
| `node --inspect-brk app.js` | Pauses on line 1 until debugger connects | Startup bugs and short-lived CLI scripts |
| `debugger;` | JavaScript keyword that pauses execution if inspector is attached | Pinpointing specific breakpoints |

## See it

Launching a script with the inspector and connecting Chrome DevTools:

```bash
node --inspect-brk server.js
# Output:
# Debugger listening on ws://127.0.0.1:9229/a1b2c3d4-e5f6...
# For help, see: https://nodejs.org/en/docs/inspector
```

Connecting Chrome DevTools:
1. Open Google Chrome and navigate to `chrome://inspect`.
2. Under **Remote Target**, your Node.js script appears automatically.
3. Click **"inspect"** to open standard Chrome DevTools!

```javascript
// In your code:
function processOrder(order) {
  // Hardcoded breakpoint: pauses execution here when debugger is attached!
  debugger;

  const total = order.price * order.quantity;
  return total;
}
```

## Go deeper

In **Visual Studio Code**, you can debug Node scripts with zero terminal setup:
1. Press `F5` or open the **Run & Debug** panel.
2. Select **"Node.js"**.
3. Set breakpoints directly by clicking in the editor margin next to line numbers. VS Code attaches to the Node process automatically via the inspector protocol.

The built-in Node Inspector allows developers to attach Chrome DevTools, VS Code, or IDE debuggers to live Node processes. Passing --inspect starts the inspector server on port 9229, while --inspect-brk pauses execution at the first line of code. This enables interactive breakpoints, call stack inspection, memory heap snapshot profiling, and live CPU performance analysis.

## Watch out

- Never expose the `--inspect` port (`9229`) to the public internet on production servers; anyone who can connect to the inspector protocol can execute arbitrary code on your server!
- `--inspect-brk` halts process execution until a client connects; do not use it in automated CI scripts.

## Remember

- Start debugging sessions with `node --inspect app.js`.
- Use `--inspect-brk` to pause execution on the first line for early breakpoint inspection.
- Insert the `debugger;` statement anywhere in code to trigger interactive pauses.
