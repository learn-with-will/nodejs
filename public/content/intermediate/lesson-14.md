---
id: lesson-14
slug: building-command-line-tools
title: Building Command-Line Tools
level: intermediate
order: 14
duration: 35
tags:
  - cli
  - parseargs
  - bin
  - stdin
  - tooling
---

# Learning Objectives

By the end of this lesson you will be able to:

- Parse flags and options with the built-in **`util.parseArgs`**.
- Read from **standard input** and write to **stdout**/**stderr**.
- Set meaningful **exit codes**.
- Make a script an installable command with a **`bin`** entry and a **shebang**.
- Add interactive prompts with **`readline/promises`**.

# Why This Concept Exists

Node isn't only for servers — it's a superb tool for **command-line programs**: build
scripts, code generators, data converters, deployment helpers. A good CLI reads arguments,
plays nicely with pipes (`stdin`/`stdout`), reports success or failure with exit codes, and
can be installed as a command. Node gives you everything for this **without a
dependency**.

# Concept Explanation

## Parsing arguments with `util.parseArgs`

You could read `process.argv` by hand, but real CLIs have flags (`--verbose`), options with
values (`--out file.txt`), and positional arguments. **`util.parseArgs`** (stable since
Node 20) handles all of it:

```javascript
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    output: { type: 'string', short: 'o' },
    verbose: { type: 'boolean', short: 'v', default: false },
    times: { type: 'string', default: '1' },
  },
});

console.log(values);      // { output: 'out.txt', verbose: true, times: '3' }
console.log(positionals); // ['input.txt']
```

```bash
node cli.js input.txt --output out.txt -v --times 3
```

- **`type`** is `'string'` or `'boolean'`.
- **`short`** defines a single-letter alias (`-o`).
- **`multiple: true`** collects repeated flags into an array.
- Values are strings — convert with `Number(values.times)` when needed.

## Standard input, output, and error

CLIs communicate through three streams:

- **`process.stdout`** — normal output (what `console.log` writes to).
- **`process.stderr`** — errors and diagnostics (what `console.error` writes to). Keeping
  errors on stderr lets users pipe real output cleanly.
- **`process.stdin`** — input piped in or typed.

Read all of stdin with async iteration — this is how your tool participates in a pipe like
`cat data.txt | node cli.js`:

```javascript
let input = '';
process.stdin.setEncoding('utf8');
for await (const chunk of process.stdin) {
  input += chunk;
}
console.log(`Read ${input.length} characters from stdin`);
```

Use `process.stdout.write(text)` when you want output **without** an automatic newline.

## Exit codes

Signal success or failure so scripts and CI can react:

```javascript
if (!positionals.length) {
  console.error('Usage: cli <input> [--output <file>]');
  process.exitCode = 1; // non-zero = failure
  return;
}
// ...success path leaves exitCode at its default 0
```

## Making it an installable command

Two steps turn a script into a `my-tool` command:

1. Add a **shebang** as the first line so the OS runs it with Node:

   ```javascript
   #!/usr/bin/env node
   // cli.js
   console.log('hello from my-tool');
   ```

2. Add a **`bin`** field to `package.json` mapping the command name to the file:

   ```json
   {
     "name": "my-tool",
     "version": "1.0.0",
     "type": "module",
     "bin": { "my-tool": "cli.js" }
   }
   ```

Run `npm link` (or install the package) and `my-tool` becomes a command on your `PATH`.
Users who `npm install -g my-tool` get the same command; `npx my-tool` runs it without a
global install.

## Interactive prompts

For questions, use the promise-based readline API:

```javascript
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const rl = createInterface({ input, output });
const name = await rl.question('What is your name? ');
console.log(`Hi, ${name}!`);
rl.close();
```

> **Tip:** Recent Node versions include **`util.styleText`** for coloring terminal output
> (e.g. `styleText('green', 'ok')`) without any third-party package.

# Key Terminology

| Term | Meaning |
| --- | --- |
| **`util.parseArgs`** | Built-in parser for CLI flags, options, and positionals. |
| **positional argument** | A value not attached to a flag (e.g. a filename). |
| **stdin / stdout / stderr** | The standard input, output, and error streams. |
| **exit code** | Number signalling success (`0`) or failure (non-zero). |
| **shebang** | `#!/usr/bin/env node` telling the OS to run the file with Node. |
| **`bin` field** | Maps a command name to a script so it installs as a CLI. |

# Common Mistakes

- **Parsing `process.argv` by hand** for anything non-trivial instead of using
  `parseArgs`.
- **Writing errors to stdout**, corrupting piped output. Send diagnostics to **stderr**.
- **Ignoring exit codes**, so failures look like successes to CI and shell scripts.
- **Forgetting the shebang** or the `bin` entry, so the command won't install/run.
- **Treating option values as numbers** — `parseArgs` returns strings; convert explicitly.

# Best Practices

- **Use `util.parseArgs`** for a consistent flag/option/positional interface.
- **Keep real output on stdout and diagnostics on stderr.**
- **Return `0` on success and non-zero on failure**, and print a usage message on misuse.
- **Support stdin** so your tool composes in Unix pipelines.
- **Ship a shebang + `bin`** to make installation seamless; test with `npm link`.

# Summary

- Parse arguments with **`util.parseArgs`** (`options`, `short`, `allowPositionals`).
- Use **stdout** for output, **stderr** for errors, and read **stdin** via async
  iteration.
- Set **exit codes** (`process.exitCode`) to report success/failure.
- A **shebang** plus a **`bin`** entry makes a script an installable command.
- Add prompts with **`node:readline/promises`** — all with **zero dependencies**.

# Flash Cards

- **Q:** Which built-in parses CLI flags, options, and positionals? **A:** `util.parseArgs` (stable since Node 20).
- **Q:** Where should a CLI write error/diagnostic messages? **A:** To **stderr** (`console.error`/`process.stderr`), keeping stdout clean for real output.
- **Q:** What two things make a script an installable command? **A:** A shebang (`#!/usr/bin/env node`) and a `bin` entry in package.json.
- **Q:** How do you read all of stdin in modern Node? **A:** `for await (const chunk of process.stdin)` after setting the encoding.
- **Q:** What exit code means the CLI succeeded? **A:** `0`; any non-zero code signals failure.

# Exercises

1. **Easy.** Use `parseArgs` to accept a `--name` option (with `-n` short) and a `--shout`
   boolean, then print a greeting, upper-cased when `--shout` is present.
2. **Medium.** Write a filter CLI that reads stdin and prints only lines matching a
   `--contains <text>` option. Send usage errors to stderr with a non-zero exit code, and
   test it with `cat file.txt | node cli.js --contains error`.
3. **Challenging.** Add a shebang and a `bin` entry, run `npm link`, and invoke your tool
   by name from another directory. Then add a `readline/promises` confirmation prompt before
   it performs a destructive action.

# Further Reading

- Node.js API — `util.parseArgs`: https://nodejs.org/api/util.html#utilparseargsconfig
- Node.js API — `process` (`stdin`, `stdout`, `stderr`): https://nodejs.org/api/process.html#processstdin
- Node.js API — `readline`: https://nodejs.org/api/readline.html
- npm Docs — `bin` field: https://docs.npmjs.com/cli/v10/configuring-npm/package-json#bin
