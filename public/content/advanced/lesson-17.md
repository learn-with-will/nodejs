---
id: lesson-17
slug: child-processes
title: Child Processes
level: advanced
order: 17
duration: 40
tags:
  - child-process
  - spawn
  - exec
  - fork
  - processes
---

# Learning Objectives

By the end of this lesson you will be able to:

- Run external programs from Node with **`spawn`**, **`exec`**, **`execFile`**, and **`fork`**.
- Choose the right one based on **output size**, **shell** needs, and **security**.
- Stream a child's **stdout/stderr** and handle its **exit code**.
- Communicate with a forked Node process over an **IPC** channel.
- Avoid **command-injection** vulnerabilities.

# Why This Concept Exists

Sometimes the tool you need already exists as another program — `git`, `ffmpeg`, a Python
script, a shell command. The **`child_process`** module lets your Node program launch and
control other processes: feed them input, capture their output, and react to their exit.
It's also how you run additional Node processes for isolation or to use multiple CPU cores.

# Concept Explanation

## Four ways to start a process

| Function | Shell? | Output | Best for |
| --- | --- | --- | --- |
| **`spawn`** | no (by default) | **streamed** | Long-running processes or large output |
| **`exec`** | **yes** | **buffered** into a string | Short commands whose output is small |
| **`execFile`** | no | buffered | Running a specific binary safely |
| **`fork`** | no | IPC channel | Spawning a **Node** module with messaging |

## `spawn` — stream the output

`spawn` starts a program and gives you its stdio as **streams**, so memory stays flat even
for large output:

```javascript
import { spawn } from 'node:child_process';

const child = spawn('git', ['log', '--oneline', '-n', '5']);

child.stdout.on('data', (chunk) => process.stdout.write(chunk));
child.stderr.on('data', (chunk) => process.stderr.write(chunk));
child.on('close', (code) => console.log(`git exited with ${code}`));
```

Arguments are passed as an **array**, and no shell is involved by default — which is both
safer and means shell features (`|`, `>`, `*`) aren't interpreted.

## `exec` — buffer the output (convenient, but careful)

`exec` runs a command **through a shell** and hands you the collected stdout/stderr once it
finishes. Convenient for quick commands, but it **buffers everything in memory** (with a
`maxBuffer` limit) and — because it uses a shell — is vulnerable to **injection** if you
interpolate untrusted input:

```javascript
import { exec } from 'node:child_process';

exec('node --version', (err, stdout, stderr) => {
  if (err) return console.error(err);
  console.log(stdout.trim()); // e.g. v24.4.0
});
```

Prefer the promise form for `async`/`await`:

```javascript
import { promisify } from 'node:util';
import { exec } from 'node:child_process';
const execAsync = promisify(exec);

const { stdout } = await execAsync('npm --version');
```

## `execFile` — a safer alternative

`execFile` runs a specific executable **without a shell**, taking arguments as an array —
so there's no shell string to inject into. Prefer it (or `spawn`) over `exec` whenever the
command involves any external input.

## `fork` — talk to a child Node process

`fork` is a specialization of `spawn` for running **another Node module**, with a built-in
**IPC** channel for message passing:

```javascript
// parent.js
import { fork } from 'node:child_process';
const child = fork(new URL('./worker.js', import.meta.url));
child.send({ task: 'sum', numbers: [1, 2, 3] });
child.on('message', (msg) => console.log('Child said:', msg));
```

```javascript
// worker.js
process.on('message', (msg) => {
  if (msg.task === 'sum') {
    process.send(msg.numbers.reduce((a, b) => a + b, 0));
  }
});
```

> For **CPU-bound work inside your own app**, prefer **worker threads** (previous lesson) —
> they're lighter than forking a whole process. Reach for `fork`/`spawn` when you need
> process **isolation** or to run **external programs**.

## Exit codes and cleanup

Listen for **`exit`**/**`close`** to get the child's exit code (`0` = success). Handle the
**`error`** event too (e.g. the program isn't installed). Always consume or ignore the
child's stdio so it doesn't stall.

# Key Terminology

| Term | Meaning |
| --- | --- |
| **`spawn`** | Launches a process with **streamed** stdio; no shell by default. |
| **`exec`** | Runs a command **in a shell**, buffering output. |
| **`execFile`** | Runs a binary without a shell (safer). |
| **`fork`** | Spawns a Node module with an **IPC** message channel. |
| **IPC** | Inter-process communication (`child.send` / `process.on('message')`). |
| **command injection** | Attacker-controlled input altering a shell command. |

# Common Mistakes

- **Interpolating user input into `exec`**, opening a command-injection hole. Use
  `execFile`/`spawn` with an args array.
- **Using `exec` for huge output**, hitting the `maxBuffer` limit or wasting memory. Stream
  with `spawn`.
- **Ignoring the `error` event**, so "command not found" crashes or hangs silently.
- **Forgetting to read stdio**, which can cause the child to block.
- **Forking processes for CPU work** when a lighter **worker thread** would do.

# Best Practices

- **Prefer `spawn`/`execFile` with argument arrays** — safer and stream-friendly.
- **Never build shell commands from untrusted input**; if you must use a shell, sanitize
  rigorously.
- **Stream large output** rather than buffering it.
- **Always handle `error` and `exit`/`close`** and check the exit code.
- **Use worker threads for in-app CPU work**; use child processes for isolation or external
  tools.

# Summary

- `child_process` runs external programs and extra Node processes.
- **`spawn`** streams output (no shell); **`exec`** buffers via a shell; **`execFile`** runs
  a binary without a shell; **`fork`** runs a Node module with **IPC**.
- Prefer **`spawn`/`execFile` with args arrays** to avoid **command injection**.
- Handle **`error`** and **`exit`/`close`**, and check exit codes.
- For CPU-bound work inside your app, prefer **worker threads**.

# Flash Cards

- **Q:** Which function streams a child's output and takes args as an array with no shell? **A:** `spawn`.
- **Q:** Why can `exec` be risky with user input? **A:** It runs through a shell, so interpolated untrusted input can cause command injection.
- **Q:** What makes `execFile` safer than `exec`? **A:** It runs a specific binary without a shell and takes arguments as an array, so there's no shell string to inject into.
- **Q:** What does `fork` add over `spawn`? **A:** It runs another Node module and sets up an IPC channel (`child.send` / `process.on('message')`).
- **Q:** For CPU-bound work in your own app, child process or worker thread? **A:** Worker thread — it's lighter than forking a whole process.

# Exercises

1. **Easy.** Use `spawn` to run `node --version` (or `git --version`), stream its stdout to
   your console, and log the exit code on `close`.
2. **Medium.** Use the promisified `exec` to run a command and capture its output with
   `async`/`await`, handling errors. Then rewrite it with `execFile` and explain why that's
   safer.
3. **Challenging.** `fork` a `worker.js` module, send it a task message, and log the result
   it sends back. Then describe when you'd choose `fork` over a worker thread.

# Further Reading

- Node.js API — Child process: https://nodejs.org/api/child_process.html
- Node.js API — `child_process.spawn`: https://nodejs.org/api/child_process.html#child_processspawncommand-args-options
- Node.js API — `child_process.execFile`: https://nodejs.org/api/child_process.html#child_processexecfilefile-args-options-callback
- OWASP — Command injection: https://owasp.org/www-community/attacks/Command_Injection
