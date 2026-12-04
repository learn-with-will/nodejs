---
slug: env-and-cli-args
title: "Environment variables and CLI arguments"
topic: process-and-environment
kind: task
summary: "Load settings from .env files and process.env, separate production config with NODE_ENV, and read command-line arguments via process.argv."
goal: "Read environment variables with --env-file or process.loadEnvFile() and extract user arguments from process.argv."
requires: [globals-and-os]
aliases: [reading-environment-variables, command-line-arguments-argv, environment-config-and-node-env]
api: ["process.env", "process.argv", "--env-file"]
tags: [env, process, argv, configuration]
related: [globals-and-os, stdio-and-exit-codes]
---
## Why you need it

> **Key idea:** Separate **configuration** (`.env`, `NODE_ENV`) and **inputs** (`process.argv`) from your code so the same script works in dev and production.

Hardcoding tax rates, ports, or API keys inside `.js` files forces code edits whenever you deploy. And if a barista wants to print a receipt for two Oat Lattes, they should pass those values on the command line rather than editing code.

Node.js exposes both through the global `process` object, and modern Node.js loads `.env` files natively with zero third-party packages.

> **Environment variable:** a `KEY=VALUE` string passed by the operating system or a `.env` file into `process.env`.

## Reading `process.env` and `.env` files

> **Key idea:** Load `.env` files natively with **`--env-file=.env`** or **`process.loadEnvFile()`**, and remember every value in `process.env` is a string.

```text
// .env
CAFE_NAME=Corner Cafe
TAX_RATE=0.08
PORT=3000
```

```javascript
// env-args.js
process.loadEnvFile(new URL("./.env", import.meta.url));

const cafe = process.env.CAFE_NAME || "Corner Cafe";
const taxRate = Number(process.env.TAX_RATE || "0.08");
const [drink = "Espresso", qtyText = "1"] = process.argv.slice(2);

console.log(cafe, taxRate, drink, Number(qtyText));
```

Run it directly or pass the CLI flag instead of calling `loadEnvFile()`:

```bash
node --env-file=.env env-args.js Latte 2
# Corner Cafe 0.08 Latte 2
```

> **You might think:** You need to install `dotenv` before a Node.js app can read a `.env` file.
>
> **Actually:** Node.js 20.6+ and Node.js 24 read `.env` files natively via `--env-file=.env` and `process.loadEnvFile()`.

Teams also set `NODE_ENV=production` in live environments so frameworks enable caching and hide stack traces from users. Never commit `.env` files holding real secrets to Git—commit `.env.example` instead.

## Reading CLI inputs from `process.argv`

> **Key idea:** Slice **`process.argv`** starting at index `2` to skip the `node` binary path and the script path.

```text
process.argv array
  [0] "/usr/local/bin/node"   -> Node.js executable
  [1] "/app/env-args.js"      -> Script path
  [2] "Latte"                 -> First user argument @green
  [3] "2"                     -> Second user argument @green
```

Every element in `process.argv` and `process.env` arrives as a **string** (or `undefined` when missing), so always convert numbers with `Number()` and check for `NaN`.

## Try it

Create `.env` and `env-args.js` in a test folder and run:

```bash
node env-args.js "Oat Latte" 3
```

Confirm Node prints `Corner Cafe 0.08 Oat Latte 3`.

## Common mistakes

- **Checking `process.env.DEBUG === true`:** environment variables are strings (`"true"` or `"1"`), never booleans; `"false"` is truthy in JavaScript!
- **Reading `process.argv[0]` or `[1]` as user input:** user arguments start at `process.argv[2]`, so use `process.argv.slice(2)`.
- **Committing `.env` secrets to Git:** add `.env` to `.gitignore` and share placeholder keys in `.env.example`.

## Recap

- Read configuration from `process.env`, loading local files with `--env-file=.env` or `process.loadEnvFile()`.
- Always parse numeric or boolean values explicitly because `process.env` and `process.argv` contain strings.
- Slice `process.argv.slice(2)` to get the arguments passed after your script filename.

**Next:** let's work with standard input/output streams, exit codes, and graceful OS signals.
