---
id: lesson-01
slug: what-is-nodejs
title: What Is Node.js?
level: beginner
order: 1
duration: 25
tags:
  - runtime
  - v8
  - intro
  - repl
---

# Learning Objectives

By the end of this lesson you will be able to:

- Explain what Node.js is and what problem it solves.
- Describe the roles of the **V8 engine**, **libuv**, and Node's **event-driven, non-blocking I/O** model.
- Check your installed version and pick an appropriate **LTS** release.
- Run JavaScript three ways: a file, an inline expression, and the interactive **REPL**.
- Recognize how Node's runtime differs from the browser.

# Why This Concept Exists

JavaScript was born in the browser to make web pages interactive. For years it could
only run there. If you wanted to write a web server, a build tool, or a command-line
program, you reached for Python, Ruby, Java, or C#.

**Node.js** exists to remove that boundary. It takes the same JavaScript engine that
powers Google Chrome and lets it run directly on your machine — no browser required.
Suddenly the language millions of developers already know can build servers, APIs,
command-line tools, scripts, and desktop apps. One language, front to back.

Node was also designed around a specific insight: most servers spend their time
**waiting** — for the database, the disk, the network. Node's non-blocking model turns
that waiting time into useful work, so a single process can handle thousands of
connections at once.

# Concept Explanation

**Node.js is a free, open-source, cross-platform JavaScript runtime environment.** It
lets you run JavaScript outside the browser. It was created by Ryan Dahl in 2009 and is
now maintained under the **OpenJS Foundation**.

A "runtime" is the collection of things your code needs to actually execute. Node.js
bundles several pieces:

- **V8** — Google's high-performance JavaScript engine (the same one in Chrome). V8
  compiles your JavaScript to native machine code and runs it fast.
- **libuv** — a C library that provides the **event loop** and a **thread pool**, giving
  Node asynchronous, non-blocking access to the file system, network, and more.
- **Core modules** — a built-in standard library (`fs`, `http`, `path`, `os`, `events`,
  `stream`, and many more) so you can do real work without installing anything.
- **Bindings** — the glue that connects JavaScript to the underlying C/C++ system calls.

## Event-driven, non-blocking I/O

Node runs your JavaScript on a **single main thread** driven by an **event loop**. When
your code starts a slow operation — reading a file, querying a database, awaiting a
network response — Node does **not** sit and wait. It hands the operation off, keeps
running other code, and comes back to your callback when the result is ready.

This "don't block, come back later" model is what makes Node efficient for
**I/O-bound** workloads (APIs, web servers, real-time apps). It is *not* designed to
speed up **CPU-bound** number-crunching on the main thread — for that you use worker
threads (a later lesson).

## Releases and LTS

Node ships a new major version on a schedule. **Even-numbered** releases have
historically become **LTS (Long-Term Support)** — the versions you should run in
production. As of mid-2026 the **Active LTS** line is **Node.js 24 ("Krypton")**, with
**22 ("Jod")** and **20 ("Iron")** in maintenance. Always prefer an LTS release for real
projects; odd-numbered "Current" lines are for trying new features.

# Key Terminology

| Term | Meaning |
| --- | --- |
| **Runtime** | The environment that executes your code (engine + libraries + APIs). |
| **V8** | The JavaScript engine that compiles and runs your JS. |
| **libuv** | The C library providing Node's event loop and thread pool. |
| **Event loop** | The mechanism that schedules callbacks so one thread can juggle many tasks. |
| **Non-blocking I/O** | Starting slow operations without freezing the program while they finish. |
| **Core module** | A module built into Node (e.g. `fs`, `http`) — no install needed. |
| **REPL** | Read-Eval-Print Loop: the interactive `node` prompt. |
| **LTS** | Long-Term Support: the stable release line recommended for production. |

# Running JavaScript with Node

First, confirm Node is installed and check the version:

```bash
node --version
# e.g. v24.4.0   (any active LTS is fine)
```

## 1. Run a file

Create `hello.js`:

```javascript
// hello.js
console.log('Hello from Node.js!');
console.log(`Running on Node ${process.version} (${process.platform})`);
```

Run it:

```bash
node hello.js
```

`process` is a global object Node gives you — no import needed. `process.version` is the
Node version string; `process.platform` is `'win32'`, `'darwin'`, or `'linux'`.

## 2. Run an inline expression

For a quick one-off, use `-e` ("evaluate"):

```bash
node -e "console.log(2 + 2)"     # 4
```

## 3. Use the REPL

Type `node` with no arguments to open the interactive prompt. It reads a line, evaluates
it, prints the result, and loops:

```text
$ node
Welcome to Node.js v24.4.0.
> const name = 'Ada'
undefined
> `Hi, ${name}`
'Hi, Ada'
> [1, 2, 3].map(n => n * 2)
[ 2, 4, 6 ]
> .exit
```

The REPL is perfect for experimenting with an API before you commit it to a file. Press
`Ctrl+D` or type `.exit` to leave.

## A tiny taste of a server

Because the `http` module is built in, a working web server is only a few lines — you
will build on this in a later lesson:

```javascript
// server.js
const http = require('node:http');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Hello from a Node server!\n');
});

server.listen(3000, () => {
  console.log('Listening on http://localhost:3000');
});
```

```bash
node server.js
# then open http://localhost:3000 in your browser
```

# Real World Analogy

Think of a **restaurant with one very efficient waiter** (the single main thread).

A blocking waiter would take your order, walk to the kitchen, and *stand there* until
your food is cooked before serving anyone else. The restaurant would grind to a halt.

Node's waiter instead takes your order, hands it to the kitchen (libuv/the OS), and
immediately moves on to serve other tables. When a dish is ready, the kitchen rings a
bell (an event) and the waiter delivers it. One waiter keeps hundreds of tables happy —
as long as the *cooking* (I/O) happens elsewhere. If you ask the waiter to personally
chop vegetables for ten minutes (CPU-bound work on the main thread), every other table
waits. That is the one thing to avoid.

# Common Mistakes

- **"Node.js is a language or a framework."** It is neither — it is a *runtime* for
  JavaScript. Express, Fastify, and Nest are frameworks that run *on* Node.
- **Expecting browser globals.** There is no `window`, `document`, `alert`, or
  `localStorage` in Node. Instead you get `process`, `global`/`globalThis`, `Buffer`, and
  the core modules.
- **Running odd-numbered versions in production.** Stick to an **LTS** release for
  stability and security updates.
- **Assuming Node makes CPU work faster.** Node shines at I/O concurrency, not raw
  computation on the main thread. Heavy CPU work needs worker threads.
- **Blocking the event loop.** A long synchronous loop freezes the entire process. Keep
  the main thread free.

# Best Practices

- **Install Node via an LTS release** and manage versions with a tool like `nvm`,
  `fnm`, or Volta so each project can pin its runtime.
- **Prefer the `node:` prefix** for core modules (`require('node:fs')`) — it makes the
  import unambiguous and future-proof.
- **Use the REPL to explore** unfamiliar APIs quickly before writing a file.
- **Keep the main thread responsive** — offload CPU-heavy tasks and never do large
  synchronous file reads in a hot path.

# Summary

- Node.js is a **free, open-source, cross-platform JavaScript runtime** built on the
  **V8** engine plus **libuv**.
- It runs JavaScript **outside the browser** — servers, CLIs, tools, and scripts.
- Its **event-driven, non-blocking I/O** model lets one thread handle many concurrent
  operations, ideal for **I/O-bound** work.
- Run code with `node file.js`, `node -e "…"`, or interactively in the **REPL**.
- Node has **no browser globals**; it provides `process`, `Buffer`, and core modules.
- Use an **LTS** release (Node 24 "Krypton" as of mid-2026) for production.

# Flash Cards

- **Q:** What is Node.js in one sentence? **A:** A free, open-source, cross-platform JavaScript runtime built on the V8 engine that runs JavaScript outside the browser.
- **Q:** Which engine executes JavaScript in Node? **A:** Google's **V8** engine — the same one used in Chrome.
- **Q:** What kind of workloads is Node's non-blocking model best suited for? **A:** **I/O-bound** work (servers, APIs, real-time apps), not CPU-bound number crunching on the main thread.
- **Q:** How do you start the interactive prompt? **A:** Run `node` with no arguments to open the **REPL**.
- **Q:** Which release line should production apps use? **A:** An **LTS** (Long-Term Support) release — e.g. Node 24 "Krypton" as of mid-2026.
- **Q:** Name two globals Node has that the browser does not. **A:** `process` and `Buffer` (also `global`/`globalThis` core modules); the browser's `window`/`document` are absent.

# Exercises

1. **Easy.** Run `node --version` and confirm you are on an LTS line. Create `hello.js`
   that logs a greeting plus `process.version` and `process.platform`, and run it.
2. **Medium.** Open the REPL and experiment: declare a variable, build a template string,
   and `map` over an array. Then reproduce one of those experiments as a `.js` file run
   with `node`.
3. **Challenging.** Run the tiny `http` server from this lesson, open it in a browser,
   and change the response text and status code. Explain in a comment why the server
   keeps running instead of exiting like `hello.js` did.

# Further Reading

- Node.js — Introduction to Node.js: https://nodejs.org/en/learn/getting-started/introduction-to-nodejs
- Node.js — About / how Node works: https://nodejs.org/en/about
- Node.js — Previous releases & LTS schedule: https://nodejs.org/en/about/previous-releases
- Node.js API — `process`: https://nodejs.org/api/process.html
- Node.js API — REPL: https://nodejs.org/api/repl.html
