---
slug: parsing-cli-flags-with-parseargs
title: "Parsing CLI Flags with util.parseArgs"
topic: testing-tooling-production
kind: api
summary: "Parse command-line flags, boolean switches, and positional arguments natively with the built-in util.parseArgs API."
tags: [cli, parseargs, flags, tooling]
related: [creating-executable-cli-binaries, testing-with-node-test-runner, environment-config-and-node-env]
---
> **In one line:** util.parseArgs provides native, specification-compliant CLI argument parsing without external dependencies.

## The idea

Historically, developers building command-line tools in Node had to install external libraries like `commander`, `yargs`, or `minimist` to parse flags and arguments.

Introduced in Node 18.3 and stabilized in Node 20, **`util.parseArgs()`** in the built-in **`node:util`** module provides a native, standardized CLI argument parser compliant with the POSIX utility conventions.

It accepts a configuration schema and returns two clean objects:
1. **`values`**: Parsed named flags and options (e.g. `--port 8080`, `-v`).
2. **`positionals`**: Remaining positional arguments that were not attached to flags.

| Option Config | Type | Description |
|---|---|---|
| `type: 'string'` | Option | Expects a value: `--host localhost` |
| `type: 'boolean'` | Switch | Boolean flag: `--verbose` (defaults to `false`) |
| `short: 'v'` | Alias | Single-letter shortcut: `-v` |
| `default: 'val'` | Default | Fallback value if flag is omitted by user |

## See it

Parsing flags and positional file paths using `util.parseArgs`:

```javascript
// cli.js
import { parseArgs } from 'node:util';

const options = {
  port: { type: 'string', short: 'p', default: '3000' },
  host: { type: 'string', default: 'localhost' },
  verbose: { type: 'boolean', short: 'v', default: false },
};

const { values, positionals } = parseArgs({
  options,
  allowPositionals: true,
});

console.log('Parsed Options:', values);
console.log('Positional Files:', positionals);
```

Running this script in bash:

```bash
node cli.js --port=8080 -v file1.txt file2.txt
# Output:
# Parsed Options: [Object: null prototype] { port: '8080', host: 'localhost', verbose: true }
# Positional Files: [ 'file1.txt', 'file2.txt' ]
```

## Go deeper

By default, `parseArgs` throws an error if a user supplies an unknown flag not declared in `options` (`strict: true`). You can also specify multiple values for the same option using `multiple: true` (e.g. `--tag auth --tag billing` parses to `values.tag = ['auth', 'billing']`).

The native util.parseArgs() API introduced in Node 18 provides robust command-line argument parsing without external dependencies. It supports typed options (string and boolean), short aliases, multiple values, default fallbacks, and strict option validation. This makes it easy to author production-ready CLI binaries and administrative scripts with clean, standardized flag handling.

## Watch out

- Remember to set `allowPositionals: true` if your command accepts free-floating filenames or subcommands; otherwise, `parseArgs` throws a `TypeError`.
- All string options are returned as strings; parse numbers with `parseInt()` manually.

## Remember

- `util.parseArgs()` parses command-line arguments natively in Node.
- Declare options with `type: 'string'` or `type: 'boolean'` and optional short aliases.
- `values` contains parsed flags, while `positionals` contains remaining non-flag arguments.
