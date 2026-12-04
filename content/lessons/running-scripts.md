---
slug: running-scripts
title: "Running scripts and native TypeScript"
topic: getting-started
kind: task
summary: "Run JavaScript files with node, evaluate inline snippets with -e, watch for edits, and execute TypeScript directly."
goal: "Execute JavaScript and TypeScript files from the terminal using node, inline flags, and built-in watch mode."
requires: [node-setup-and-repl]
aliases: [running-node-scripts]
api: ["node --watch", "node -e", "node -p"]
tags: [scripts, cli, typescript, watch]
related: [node-setup-and-repl, es-modules-in-node]
---
## Why you need it

> **Key idea:** Saved **scripts** let you run repeatable Corner Café tools anytime instead of retyping code in the REPL.

The REPL is great for one-off math, yet Corner Café needs scripts it can run every morning. You write your code in a `.js` or `.ts` **script**, save it in a project folder, and pass its filename to `node`.

Node.js 24 also ships with built-in flags that inspect quick expressions, restart automatically on file saves, and run TypeScript files without an extra build step.

> **Script:** a plain text `.js` or `.ts` file that Node.js executes from top to bottom.

## Running JavaScript and inline code

> **Key idea:** Pass a file path to `node` to execute a script, or use `-e` and `-p` for quick one-liners.

Save a small Corner Café tax calculator in `total.js`, then run it from your terminal:

```javascript
// total.js
const subtotalCents = 1200;
const taxCents = Math.round(subtotalCents * 0.08);
const totalCents = subtotalCents + taxCents;

console.log(`Total: $${(totalCents / 100).toFixed(2)}`);
```

```bash
node total.js
# Total: $12.96
```

You can also evaluate short snippets without creating a file:

| Flag | What it does | Example |
|---|---|---|
| `-e "code"` | Runs inline JavaScript (`--eval`) | `node -e "console.log(2 + 3 * 100)"` |
| `-p "expr"` | Evaluates and prints the result (`--print`) | `node -p "process.versions.v8"` |
| `--watch` | Re-runs the script whenever the file changes | `node --watch total.js` |

Notice how `--watch` replaces third-party reloaders like `nodemon` for local development. Node.js watches the entry file and every module it imports, restarting cleanly on save.

## Running TypeScript natively

> **Key idea:** Node.js 24 strips **erasable TypeScript types** natively, so `node file.ts` works out of the box.

> **Type stripping:** removing type annotations like `: string` or `interface` in memory before passing plain JavaScript to V8.

> **You might think:** Running any `.ts` file in Node.js always requires installing `tsc`, `tsx`, or `ts-node`.
>
> **Actually:** Since Node 22.18+ and Node 24 LTS, `node menu.ts` runs directly by stripping erasable type annotations automatically.

```typescript
// menu.ts
interface DrinkItem {
  name: string;
  priceCents: number;
}

const latte: DrinkItem = { name: "Oat Latte", priceCents: 475 };
console.log(`${latte.name}: $${(latte.priceCents / 100).toFixed(2)}`);
```

```bash
node menu.ts
# Oat Latte: $4.75
```

Keep one rule in mind: native type stripping does **not** run a type checker (you still use `tsc --noEmit` in CI), and it rejects non-erasable TypeScript syntax like `enum` or `namespace` unless you pass `--experimental-transform-types`.

```text
SyntaxError [ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX]: TypeScript enum is not supported in strip-only mode
```

Use plain objects or union types (`type Size = "S" | "L"`) so your `.ts` scripts run everywhere with zero flags.

## Try it

Create `menu.ts` with a `DrinkItem` interface and run it in watch mode:

```bash
node --watch menu.ts
```

Change `priceCents` from `475` to `500` and save the file. Watch Node.js automatically re-run and print `Oat Latte: $5.00`. Press `Ctrl+C` when done.

## Common mistakes

- **Running `node` from the wrong folder:** if your terminal is not in the folder holding `total.js`, Node.js throws `Error: Cannot find module`.
- **Using TypeScript `enum` without transform mode:** erasable types (`interface`, `type`, `: string`) work natively, while `enum` throws `ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`.
- **Assuming `node file.ts` checks types:** Node.js strips annotations for speed and ignores type mismatches unless you run `tsc`.

## Recap

- Run scripts with `node file.js`, or evaluate quick one-liners with `node -e` and `node -p`.
- Pass `node --watch file.js` during development to auto-restart whenever you save changes.
- Node.js 24 runs `.ts` files directly via **type stripping** as long as you stick to erasable TypeScript syntax.

**You have finished chapter 1.** Next, chapter 2 shows how to split code cleanly across files with ES Modules and manage packages with `npm`.
