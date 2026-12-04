---
slug: project-cafe-ledger
title: "Project: Corner Café menu and sales ledger"
topic: files-and-paths
kind: build
summary: "Build a persistent Corner Café sales ledger that initializes directories, reads a JSON menu, and appends JSONL orders."
goal: "Build a Node.js script that manages a Corner Café menu JSON file and appends daily sales to a JSONL ledger."
requires: [directories-and-watching]
aliases: []
tags: [project, fs, path, jsonl]
related: [paths-and-normalization, reading-and-writing-files, directories-and-watching]
---
## What you'll build

> **Key idea:** Combine **`node:path`**, **`mkdir`**, **`readFile`**, **`writeFile`**, and **`appendFile`** so Corner Café saves every order permanently to disk.

A persistent CLI script `ledger.js` that stores its files inside a `ledger-data/` folder next to the script:

- Creates `ledger-data/` safely if missing and seeds `menu.json` with drink prices in integer cents.
- Reads `[drink, qty]` from `process.argv.slice(2)` and verifies the drink exists on the menu.
- Appends one JSON line per order into `sales.jsonl` (**JSON Lines** format) and prints running order count and total revenue.

**Result across two runs:**

```text
Logged 2x Oat Latte. Orders: 1, Revenue: $9.50
Logged 1x Espresso. Orders: 2, Revenue: $12.50
```

## Steps

**Step 1. Build portable file paths.** Create `ledger.js`. Use `path.join(import.meta.dirname, "ledger-data")` for `dataDir`, then derive `menuPath` (`menu.json`) and `ledgerPath` (`sales.jsonl`).

**Step 2. Initialize the folder and menu.** Call `await mkdir(dataDir, { recursive: true })` and write a starter menu `{ Espresso: 300, "Oat Latte": 475 }` with `writeFile()`, then parse `menu.json` back with `readFile(menuPath, "utf8")`.

**Step 3. Validate CLI inputs against the menu.** Read `[drink = "Oat Latte", qtyArg = "2"]` from `process.argv.slice(2)`, parse `qty = Number(qtyArg)`, and exit with `process.exitCode = 1` if the drink is not in `menu` or `qty` is not a positive integer.

**Step 4. Append the sale and compute total revenue.** Append `JSON.stringify(entry) + "\n"` to `sales.jsonl` with `appendFile()`, read the ledger lines back, and sum `totalCents` across all saved orders.

## Check your work

1. Run `node ledger.js "Oat Latte" 2` and verify `Orders: 1, Revenue: $9.50`.
2. Run `node ledger.js Espresso 1` and verify `Orders: 2, Revenue: $12.50`.
3. Open `ledger-data/sales.jsonl` and confirm it holds two separate single-line JSON records.
4. Run `node ledger.js Matcha 1` and confirm an error prints with exit code `1`.

## Solution

```javascript
// ledger.js
import { mkdir, readFile, writeFile, appendFile } from "node:fs/promises";
import path from "node:path";

const dataDir = path.join(import.meta.dirname, "ledger-data");
const menuPath = path.join(dataDir, "menu.json");
const ledgerPath = path.join(dataDir, "sales.jsonl");

await mkdir(dataDir, { recursive: true });
await writeFile(menuPath, JSON.stringify({ Espresso: 300, "Oat Latte": 475 }, null, 2));

const menu = JSON.parse(await readFile(menuPath, "utf8"));
const [drink = "Oat Latte", qtyArg = "2"] = process.argv.slice(2);
const qty = Number(qtyArg);

if (!menu[drink] || !Number.isInteger(qty) || qty <= 0) {
  console.error("Invalid drink or quantity.");
  process.exitCode = 1;
} else {
  const entry = { drink, qty, totalCents: menu[drink] * qty };
  await appendFile(ledgerPath, JSON.stringify(entry) + "\n");
  const lines = (await readFile(ledgerPath, "utf8")).trim().split("\n");
  const revenue = lines.reduce((sum, line) => sum + JSON.parse(line).totalCents, 0);
  console.log(`Logged ${qty}x ${drink}. Orders: ${lines.length}, Revenue: $${(revenue / 100).toFixed(2)}`);
}
```

So far, every `await` in our script waited on one operation at a time. Chapter 5 dives into Promises, `async/await`, concurrency, and clean async error handling.

## Recap

- `path.join(import.meta.dirname, ...)` anchors data folders cleanly regardless of where the user runs `node`.
- JSON Lines (`.jsonl`) lets you append individual records safely with `appendFile()` without rewriting the whole file.
- Parsing saved lines back lets a lightweight file act as an inspectable local ledger.

**You have finished chapter 4.** Next, chapter 5 explains Promises, `async/await`, legacy callbacks, and concurrent async tasks.
