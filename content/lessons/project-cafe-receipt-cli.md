---
slug: project-cafe-receipt-cli
title: "Project: Corner Café order receipt CLI"
topic: process-and-environment
kind: build
summary: "Build a command-line receipt generator using .env configuration, process.argv validation, stderr errors, and exit codes."
goal: "Create a runnable Corner Café CLI script that loads .env settings, validates CLI arguments, and formats an aligned receipt."
requires: [stdio-and-exit-codes]
aliases: []
tags: [project, cli, env, process]
related: [env-and-cli-args, stdio-and-exit-codes]
---
## What you'll build

> **Key idea:** Combine **`.env` config**, **`process.argv`**, **`stderr` validation**, and **`process.exitCode`** into a practical Corner Café CLI tool.

A command-line script `receipt.js` that reads the café name and tax rate from `.env`, accepts `<drink> <qty> <unitCents>` from `process.argv`, validates inputs, and prints a 30-character receipt:

```text
==============================
         CORNER CAFE
==============================
Oat Latte        x2    $9.50
------------------------------
Subtotal                 $9.50
Tax                      $0.76
TOTAL                   $10.26
==============================
```

- All money math stays in integer cents (`475` = `$4.75`) to avoid floating-point rounding drift.
- Invalid or missing arguments print a clear usage message to `stderr` and set `process.exitCode = 1`.

## Steps

**Step 1. Create `.env` configuration.** Inside a new folder, add a `.env` file with `CAFE_NAME=Corner Cafe` and `TAX_RATE=0.08`.

**Step 2. Parse CLI arguments and defaults.** Create `receipt.js`. Extract `[drink, qtyArg, centsArg]` from `process.argv.slice(2)`, read `CAFE_NAME` and `TAX_RATE` from `process.env` with safe fallbacks, and convert `qtyArg` and `centsArg` with `Number()`.

**Step 3. Validate input and handle failures.** Check that `drink` is present and both `qty` and `unitCents` are positive integers via `Number.isInteger()`. On failure, call `console.error(...)` and set `process.exitCode = 1`.

**Step 4. Format and print the receipt.** Compute `subtotal = qty * unitCents`, `tax = Math.round(subtotal * taxRate)`, and `total = subtotal + tax`. Print the header and aligned rows using `.padEnd()` and `.padStart()`.

## Check your work

1. Run `node --env-file=.env receipt.js "Oat Latte" 2 475` and verify Subtotal `$9.50`, Tax `$0.76`, and TOTAL `$10.26`.
2. Run `node receipt.js "Oat Latte"` with missing arguments and confirm the usage error prints with exit code `1`.
3. Run `node receipt.js "Espresso" 0 300` and confirm zero quantity is rejected with exit code `1`.

## Solution

```text
// .env
CAFE_NAME=Corner Cafe
TAX_RATE=0.08
```

```javascript
// receipt.js
const [drink, qtyArg, centsArg] = process.argv.slice(2);
const cafe = process.env.CAFE_NAME || "Corner Cafe";
const taxRate = Number(process.env.TAX_RATE || "0.08");
const qty = Number(qtyArg);
const unitCents = Number(centsArg);

if (!drink || !Number.isInteger(qty) || qty <= 0 || !Number.isInteger(unitCents) || unitCents <= 0) {
  console.error("Usage: node receipt.js <drink> <qty> <unitCents>");
  process.exitCode = 1;
} else {
  const subtotal = qty * unitCents;
  const tax = Math.round(subtotal * taxRate);
  const total = subtotal + tax;
  const fmt = (c) => `$${(c / 100).toFixed(2)}`;
  console.log("=".repeat(30));
  console.log(cafe.toUpperCase().padStart(20));
  console.log("=".repeat(30));
  console.log(`${drink.padEnd(16)} x${qty} ${fmt(subtotal).padStart(8)}`);
  console.log("-".repeat(30));
  console.log(`${"Subtotal".padEnd(20)} ${fmt(subtotal).padStart(9)}`);
  console.log(`${"Tax".padEnd(20)} ${fmt(tax).padStart(9)}`);
  console.log(`${"TOTAL".padEnd(20)} ${fmt(total).padStart(9)}`);
  console.log("=".repeat(30));
}
```

Right now each run prints one receipt and forgets it. In Chapter 4, you will save menus and daily sales permanently to disk with `node:fs` and `node:path`.

## Recap

- Native `--env-file=.env` injects `process.env` settings without installing extra libraries.
- `process.argv.slice(2)` captures user arguments, and `Number.isInteger()` catches bad numbers early.
- Printing usage errors with `console.error()` and setting `process.exitCode = 1` keeps CLI automation reliable.

**You have finished chapter 3.** Next, chapter 4 teaches cross-platform paths and asynchronous file operations with `node:path` and `node:fs/promises`.
