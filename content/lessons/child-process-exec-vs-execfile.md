---
slug: child-process-exec-vs-execfile
title: "child_process.exec vs execFile"
topic: concurrency-processes
kind: api
summary: "exec runs commands inside a system shell with buffer limits, while execFile executes binaries directly without a shell."
tags: [child-process, exec, execfile, security]
related: [child-process-spawn-streaming, command-injection-risks-in-exec, managing-child-process-lifecycles]
---
> **In one line:** execFile executes a binary directly without a shell, whereas exec spawns a shell and buffers all output into memory.

## The idea

When you need to run a quick command and capture its full output in a callback or Promise, Node provides two buffer-based methods:

1. **`child_process.exec(command, [options], [callback])`**:
   - Spawns a full system shell (`/bin/sh` on Unix, `cmd.exe` on Windows).
   - Executes the command string inside that shell.
   - Supports shell features like pipes (`|`), wildcards (`*`), and redirects (`>`).
   - Buffers all stdout and stderr in memory and passes the entire string to your callback.
2. **`child_process.execFile(file, [args], [options], [callback])`**:
   - Executes the binary file **directly** without spawning a shell.
   - Significantly faster and consumes fewer system resources.
   - Immune to shell command injection attacks.

| Feature | `exec` | `execFile` |
|---|---|---|
| **Shell Spawned?** | **Yes** (`/bin/sh` or `cmd.exe`) | **No** (Direct binary execution) |
| **Shell Syntax Supported?** | **Yes** (`ls | grep test`) | **No** (Must pass arguments array) |
| **Security Risk** | High (Vulnerable to injection) | **Low / Safe** |
| **Promisified Support?** | `promisify(exec)` | `promisify(execFile)` |

## See it

Using promisified `execFile` to run commands safely:

```javascript
// execfile-demo.js
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

async function checkGitVersion() {
  try {
    // Executes 'git --version' directly without a shell
    const { stdout, stderr } = await execFileAsync('git', ['--version']);
    console.log('Installed Git Version:', stdout.trim());
  } catch (error) {
    console.error('Command failed:', error.message);
  }
}

await checkGitVersion();
```

## Go deeper

Both `exec` and `execFile` have a **`maxBuffer`** limit (default: **1 MB**). If the external command outputs more than 1 megabyte of text to stdout or stderr, Node terminates the child process and throws an `ERR_CHILD_PROCESS_STDIO_MAXBUFFER` error. If your command might produce large output, always use `spawn()` instead.

The child_process.exec() method spawns a shell (such as /bin/sh or cmd.exe) to execute the command string, making it convenient for pipelines with shell operators (| and >). However, running through a shell makes exec vulnerable to command injection if user input is concatenated. In contrast, execFile() invokes the executable binary directly without a shell, passing arguments as a safe array and preventing command injection attacks.

## Watch out

- Never interpolate untrusted user input into `exec('cat ' + userInput)`; an attacker can append `; rm -rf /` to execute arbitrary commands!
- On Windows, batch files (`.bat` or `.cmd`) cannot be executed by `execFile` without setting `{ shell: true }`.

## Remember

- Prefer `execFile` over `exec` because it runs binaries directly without spawning a vulnerable shell.
- Both methods buffer output in memory and will fail if output exceeds the `maxBuffer` limit (1 MB).
- Use `promisify` from `node:util` to await output with modern async/await.
