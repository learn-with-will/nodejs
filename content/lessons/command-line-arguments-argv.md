---
slug: command-line-arguments-argv
title: "Command-Line Arguments: process.argv"
topic: globals-process-os
kind: api
summary: "Inspect raw command-line invocations through process.argv array slicing past the node binary and script path."
tags: [process, argv, cli, arguments]
related: [the-globalthis-scope, reading-environment-variables, process-exit-codes]
---
> **In one line:** process.argv is an array containing all command-line arguments passed when launching the Node process.

## The idea

When you execute a script from your terminal, you frequently supply flags, file paths, or subcommands. Node captures the entire invocation command inside the **`process.argv`** array.

The structure of `process.argv` is strictly indexed:

```tree
process.argv Layout
  [0] Absolute path to Node executable | /usr/local/bin/node @blue
  [1] Absolute path to running script | /app/cli.js @blue
  [2..n] User arguments | flags, files, parameters @primary
```

- **Index 0**: The absolute filesystem path to the `node` binary itself.
- **Index 1**: The absolute path to the JavaScript file being executed.
- **Index 2 onwards**: The actual arguments passed by the user.

To access only user-supplied arguments, developers conventionally slice the array: `const userArgs = process.argv.slice(2);`.

## See it

Parsing raw arguments from `process.argv`:

```javascript
// cli.js
console.log('Full process.argv:', process.argv);

const args = process.argv.slice(2);
console.log('User arguments:', args);

if (args.includes('--help')) {
  console.log('Usage: node cli.js <filename> [--dry-run]');
}
```

Executing the script in bash:

```bash
node cli.js data.csv --dry-run
# Output:
# User arguments: [ 'data.csv', '--dry-run' ]
```

## Go deeper

While manual array slicing works for simple scripts, parsing complex flags (like `--port=3000`, `-v`, or positional values) by hand quickly becomes error-prone. Modern Node (v18.3+) provides **`util.parseArgs()`** in the standard library. This built-in utility parses `process.argv` against a defined schema with support for types, defaults, and short options.

When writing command-line tools that accept flags (like --verbose or -p 8080), manually parsing process.argv with string indexing becomes brittle and error-prone. Starting in Node 18.3, Node provides the native util.parseArgs() API. It parses flags, options, and positional arguments according to standard POSIX conventions, supporting booleans, strings, default fallback values, and short option aliases without requiring external dependencies like Commander or Yargs.

POSIX argument parsing conventions distinguish between options (flags starting with - or --) and positional arguments (bare filenames or targets). Starting with Node 18, util.parseArgs enforces strict validation by default, throwing an error if a user supplies an unrecognized flag. This prevents hard-to-debug typos in automation scripts and CI workflows.

## Watch out

- Never hardcode index lookups like `process.argv[2]` without checking the array length first; users may invoke your script without arguments.
- Any flag passed *before* the script name (like `node --watch script.js`) is consumed by Node and does not appear in `process.argv`.

## Remember

- `process.argv[0]` is the node binary; `process.argv[1]` is the script path.
- User-supplied arguments begin at index 2: `process.argv.slice(2)`.
- Use `node:util` `parseArgs` for robust argument and flag parsing in production CLI tools.
