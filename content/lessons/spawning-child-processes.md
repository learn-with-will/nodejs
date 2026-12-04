---
slug: spawning-child-processes
title: "Spawning and executing external commands"
topic: child-processes
kind: task
summary: "Run external OS tools safely using execFile and streaming spawn from node:child_process, while avoiding shell command injection."
goal: "Execute external commands safely with execFile and spawn without introducing shell command injection vulnerabilities."
requires: [sharedarraybuffer-and-atomics]
aliases: [child-process-spawn-streaming, child-process-exec-vs-execfile, command-injection-risks-in-exec]
api: ["spawn()", "execFile()", "exec()"]
tags: [child-process, spawn, execfile, security]
related: [child-process-ipc-and-lifecycle, security-and-permissions]
---
## Why you need it

> **Key idea:** **`node:child_process`** lets Node.js launch OS tools like `git`, `ffmpeg`, or receipt printers—use **`execFile()`** and **`spawn()`** so user input can never hijack a shell.

Corner Café might invoke a PDF printer binary or run a shell utility during exports. Reaching for `exec()` with a template string (`exec(\`convert \${filename}\`)`) lets a malicious filename like `"menu.pdf; rm -rf /"` run arbitrary shell commands!

Choosing the right child process API keeps both memory usage and shell security tight.

## `spawn()` vs. `execFile()` vs. `exec()`

> **Key idea:** **`execFile()`** buffers short output without a shell, **`spawn()`** streams large output without a shell, and **`exec()`** launches a shell (avoid with untrusted input).

| API | Launches a shell by default? | Output style | Best used for |
|---|---|---|---|
| `execFile(cmd, args)` | No (safe argument array) | Buffered string (`maxBuffer` 1 MB) | Short CLI invocations (`git status`, `node -v`) |
| `spawn(cmd, args)` | No (safe argument array) | `stdout` / `stderr` Streams | Long-running tools or huge outputs |
| `exec(commandString)` | **Yes** (`/bin/sh` or `cmd.exe`) | Buffered string | Fixed hardcoded shell pipelines only |

```javascript
// cp-demo.js
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const { stdout } = await execFileAsync(process.execPath, ["-v"]);
console.log("execFile node -v:", stdout.trim());

const child = spawn(process.execPath, ["-e", "console.log('streamed from child')"]);
for await (const chunk of child.stdout) {
  process.stdout.write("spawn chunk: " + chunk);
}
```

**Result:**

```text
execFile node -v: v24.22.1
spawn chunk: streamed from child
```

> **You might think:** Wrapping a user filename in quotes inside `exec(\`ls "\${name}"\`)` stops command injection.
>
> **Actually:** Attackers break out of quotes with `" && ...` or `$(...)`. Always pass an argument array to **`execFile(cmd, [userInput])`** or **`spawn(cmd, [userInput])`** so the OS never interprets shell metacharacters.

## Try it

Run `cp-demo.js` in your terminal to verify both `execFile` and streaming `spawn` work using `process.execPath`:

```bash
node cp-demo.js
```

## Common mistakes

- **Interpolating user input into `exec()`:** opens immediate remote command injection; pass an argument array to `execFile()` or `spawn()`.
- **Passing `{ shell: true }` to `spawn()` with user args:** enabling `shell: true` reintroduces the exact same injection hazard as `exec()`.
- **Using `execFile()` for gigabyte outputs:** `execFile()` buffers output in RAM and fails with `ERR_CHILD_PROCESS_STDIO_MAXBUFFER` past 1 MB by default; use `spawn()` streams instead.

## Recap

- Prefer `execFile(cmd, args)` for short commands and `spawn(cmd, args)` for large streaming outputs.
- Both `execFile()` and `spawn()` skip the OS shell by default, blocking command injection when arguments stay in an array.
- Never pass untrusted user input into `exec()` or `spawn(..., { shell: true })`.

**Next:** fork separate Node.js child processes with two-way IPC messaging and manage exit lifecycles cleanly.
