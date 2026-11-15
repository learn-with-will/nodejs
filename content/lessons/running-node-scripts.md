---
slug: running-node-scripts
title: "Running Node Scripts & CLI Flags"
topic: runtime-architecture
kind: technique
summary: "Execute JavaScript files from the command line and control runtime behavior with essential flags like --watch and --env-file."
tags: [cli, scripts, flags, workflow]
related: [the-node-repl, what-is-nodejs, lts-vs-current-releases]
---
> **In one line:** Run JavaScript scripts from your terminal using the node command and configure execution using powerful built-in CLI flags.

## The idea

Running scripts is the primary way developers execute Node.js programs in development and production. Beyond simply providing a filename (`node server.js`), the Node command-line interface accepts numerous flags that configure the V8 engine, enable experimental features, and streamline development workflows.

Modern versions of Node (Node 20+) include powerful native capabilities that previously required third-party tools like `nodemon` or `dotenv`:

| CLI Flag | What it does |
|---|---|
| `node script.js` | Executes the specified JavaScript or TypeScript file |
| `node --watch script.js` | Watches file changes and automatically restarts the process |
| `node --env-file=.env script.js` | Loads environment variables from a .env file natively |
| `node -e "code"` | Evaluates an inline JavaScript string directly from the terminal |
| `node -c script.js` | Checks file syntax without executing any statements |

> **Tip:** In modern Node.js (v22.6+), you can even run TypeScript files directly without a manual compilation step using the experimental `--experimental-strip-types` flag.

In production environments, CLI flags are critical for tuning memory limits, enabling garbage collection logging, and configuring security policies without modifying application code.

## See it

Here is how you evaluate inline code and run scripts with automatic reload in the terminal:

```bash
# 1. Evaluate an inline JavaScript expression
node -e "console.log(1024 * 1024)"
# Output: 1048576

# 2. Check syntax without running
node -c server.js

# 3. Run with automatic watch mode and environment file loading
node --watch --env-file=.env server.js
```

When you save modifications to `server.js`, Node detects the file system update and reloads your application cleanly without external dependencies.

## Go deeper

You can pass arguments directly into your script by appending them after the filename:

```bash
node script.js --port=8080 --mode=production
```

Inside `script.js`, `process.argv` captures every argument. Any flag passed *before* the script name (like `--watch`) configures Node itself, while arguments *after* the script name belong to your application code.

V8 engine flags can also be passed directly to the `node` binary. For instance, `--max-old-space-size=4096` increases the maximum V8 heap size from the default 2 GB to 4 GB for memory-heavy workers. The `--trace-warnings` flag prints full stack traces for process warnings (such as deprecation notices), and `--experimental-default-type=module` instructs Node to treat input files without explicit file extensions or `package.json` configurations as ES Modules.

## Watch out

- Flags placed after the script filename are passed into `process.argv` and will NOT be processed by the Node runtime.
- `node --watch` restarts the entire process on every save; ensure your server closes ports gracefully.

## Remember

- Use `node filename.js` to execute a JavaScript program from the terminal.
- `--watch` provides native file monitoring and auto-restart without external tools like nodemon.
- `--env-file` natively populates `process.env` from `.env` configuration files.
