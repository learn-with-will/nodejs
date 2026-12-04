---
slug: parsing-cli-flags-with-parseargs
title: "Parsing CLI flags with util.parseArgs"
topic: cli-tools
kind: task
summary: "Parse named options, short flags, defaults, and positional arguments natively with util.parseArgs and colorize output via styleText."
goal: "Build a strict, zero-dependency CLI flag parser using parseArgs and style terminal messages with util.styleText."
requires: [project-cafe-express-api]
aliases: []
api: ["parseArgs()", "styleText()"]
tags: [cli, parseargs, flags, node-util]
related: [env-and-cli-args, creating-executable-cli-binaries]
---
## Why you need it

> **Key idea:** **`util.parseArgs()`** parses `--size L`, `-s L`, and `--oat` booleans natively—replacing fragile manual `process.argv` loops and third-party CLI parsers.

Corner Café's receipt script in Chapter 3 used `process.argv.slice(2)`, forcing baristas to remember the exact positional order of every argument. As soon as you add optional flags like `--size L` or `--oat`, manual index parsing breaks.

Node.js's built-in `node:util` module includes `parseArgs()` for structured flag parsing and `styleText()` for colorized terminal output with zero dependencies.

## Defining options and positionals with `parseArgs()`

> **Key idea:** Pass an `options` schema with `"string"` or `"boolean"` types, short aliases, defaults, and `allowPositionals: true`.

```javascript
// cafe-cli.js
import { parseArgs, styleText } from "node:util";

const { values, positionals } = parseArgs({
  options: {
    size: { type: "string", short: "s", default: "M" },
    oat: { type: "boolean", short: "o", default: false },
  },
  allowPositionals: true,
});

const drink = positionals[0] || "Latte";
console.log(styleText("green", `${values.size} ${drink}${values.oat ? " (oat)" : ""}`));
```

```bash
node cafe-cli.js "Cold Brew" --size L --oat
# L Cold Brew (oat)
```

Notice two built-in safeguards:
- `strict` defaults to `true`, so passing an unrecognized flag like `--unknown` automatically throws `ERR_PARSE_ARGS_UNKNOWN_OPTION` instead of silently ignoring typos.
- `styleText("green", ...)` checks whether `stdout` is a color-capable terminal (and respects `NO_COLOR`), avoiding raw ANSI escape garbage when redirecting output to files.

> **You might think:** Leaving `allowPositionals: false` (the default) still lets users pass `"Cold Brew"` after options.
>
> **Actually:** `parseArgs()` rejects positional arguments by default with `ERR_PARSE_ARGS_UNEXPECTED_POSITIONAL` unless you explicitly set `allowPositionals: true`.

## Try it

Run `cafe-cli.js` with short flags (`-s L -o`) and then test an unknown flag (`--unknown`) to verify strict validation:

```bash
node cafe-cli.js "Espresso" -s S -o
```

## Common mistakes

- **Omitting `allowPositionals: true` when expecting file or drink names:** any non-flag argument throws `ERR_PARSE_ARGS_UNEXPECTED_POSITIONAL`.
- **Forgetting `multiple: true` for repeated flags:** without `multiple: true`, passing `--tag hot --tag decaf` keeps only `"decaf"`.
- **Parsing `parseArgs` errors without catching them:** wrap `parseArgs()` in `try / catch` if you want to print a friendly usage banner instead of a stack trace.

## Recap

- Import `parseArgs` and `styleText` from `node:util` for zero-dependency CLI parsing and styled terminal output.
- Declare each flag's `type` (`"string"` or `"boolean"`), optional `short` alias, and `default` value.
- Enable `allowPositionals: true` when your CLI accepts positional arguments alongside flags.

**Next:** turn `cafe-cli.js` into an installable command-line binary with a shebang and `"bin"` field.
