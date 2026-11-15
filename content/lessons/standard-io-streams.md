---
slug: standard-io-streams
title: "Standard I/O: stdout, stderr & stdin"
topic: globals-process-os
kind: api
summary: "Interact with terminal streams using process.stdout, process.stderr, and process.stdin for input and logging."
tags: [process, io, stdout, stderr, stdin]
related: [the-globalthis-scope, command-line-arguments-argv, process-events-and-signals]
---
> **In one line:** Standard I/O streams connect your Node application to the terminal for output printing, error reporting, and keyboard input.

## The idea

Every command-line process in modern operating systems is automatically connected to three standard I/O streams:

1. **`process.stdout`**: Standard Output. Used for standard informational output and CLI command results. (Used under the hood by `console.log`).
2. **`process.stderr`**: Standard Error. Used exclusively for diagnostic messages, warnings, and error stacks. (Used under the hood by `console.error`).
3. **`process.stdin`**: Standard Input. A Readable stream used to receive input typed into the terminal or piped from another program.

| Stream | Type | Primary Purpose | Redirect in Bash |
|---|---|---|---|
| `process.stdout` | Writable Stream | Normal program output | `node app.js > output.txt` |
| `process.stderr` | Writable Stream | Errors, logs, diagnostics | `node app.js 2> error.log` |
| `process.stdin` | Readable Stream | Consuming piped data or interactive prompts | `cat data.txt | node app.js` |

## See it

Writing to stdout and stderr, and reading incoming piped data from stdin:

```javascript
// pipe-processor.js
// 1. Writing directly to standard streams
process.stdout.write('Processing started...\n');
process.stderr.write('Warning: High memory usage detected.\n');

// 2. Reading all piped data from stdin
let inputData = '';
process.stdin.setEncoding('utf8');

process.stdin.on('data', (chunk) => {
  inputData += chunk;
});

process.stdin.on('end', () => {
  console.log(`Received ${inputData.length} characters from stdin.`);
});
```

Testing stream redirection in bash:

```bash
echo "Hello from pipeline" | node pipe-processor.js
# Output:
# Processing started...
# Warning: High memory usage detected.
# Received 20 characters from stdin.
```

## Go deeper

Unlike in web browsers where `console.log` formats objects interactively, in Node `console.log` formats text via `util.format` and writes synchronously or asynchronously to `process.stdout` depending on the OS and destination (terminal vs redirected disk file).

Under the hood, process.stdin is a Readable stream, while process.stdout and process.stderr are Writable streams connected to the host terminal or redirected pipe. Unlike standard streams in Node, process.stdout and process.stderr writes are synchronous when connected to files or TTY terminals on Unix systems, preventing lost logs before process exit. However, when piping to another process or network socket on Windows, writes become asynchronous, which is why logging libraries flush output before terminating.

## Watch out

- Writing massive amounts of data synchronously to `process.stdout` when piped to a slow consumer can cause memory accumulation if backpressure is ignored.
- `process.stdout.write()` does NOT append a newline automatically; you must append `\n` manually.

## Remember

- `process.stdout` handles normal output; `process.stderr` handles errors and diagnostics.
- `process.stdin` is a readable stream that can receive piped shell input.
- In shell scripts, `>` redirects stdout and `2>` redirects stderr.
