---
slug: node-setup-and-repl
title: "Installing Node.js, LTS and the REPL"
topic: getting-started
kind: task
summary: "Pick an even-numbered LTS release, verify your Node.js and npm versions, and test quick snippets in the interactive REPL."
goal: "Install a Node.js LTS release, check your version from the terminal, and evaluate expressions in the Node.js REPL."
requires: [what-is-nodejs]
aliases: [lts-vs-current-releases, the-node-repl]
api: ["node -v", ".help", ".exit"]
tags: [setup, lts, repl, cli]
related: [what-is-nodejs, running-scripts]
---
## Why you need it

> **Key idea:** Pick an **LTS release** for dependable servers, and use the **REPL** to test ideas in seconds.

Before building Corner Café tools, you need Node.js installed on your machine. When you visit nodejs.org, you see two download buttons: **LTS** and **Current**. Picking the right release avoids surprise breaking changes later.

Once installed, you also want a fast way to check how `Date`, `JSON.stringify`, or math behaves without creating a temporary file.

## Choosing LTS vs. Current releases

> **Key idea:** **Even-numbered** versions enter **Long-Term Support (LTS)**; **odd-numbered** versions are short-lived testing tracks.

> **LTS (Long-Term Support):** a Node.js release line maintained with security fixes and bug patches for 30 months.

| Release track | Version numbers | Support window | Best used for |
|---|---|---|---|
| **Current** | Odd (e.g. 23, 25) | ~8 months | Trying upcoming features early |
| **Active LTS** | Even (e.g. 22, 24) | 30 months | New apps and production servers |
| **Maintenance LTS** | Even (older LTS) | Final 18 months | Existing apps receiving security fixes |

Every October, the even-numbered release from April becomes **Active LTS**. This course targets **Node.js 24 LTS** (verified on `v24.22.1` and `npm 11.19.1`). Many teams also manage multiple versions on one machine with a version manager like `nvm`, `fnm`, or `volta`.

## Using the interactive REPL

> **Key idea:** Typing `node` with no filename opens the **REPL**, an interactive prompt for testing JavaScript live.

> **REPL:** Read-Eval-Print Loop, a terminal prompt (`>`) that reads code, evaluates it, prints the result, and loops.

Run `node` in your terminal to enter the REPL. Notice how the special `_` variable holds the result of the previous expression:

```text
Welcome to Node.js v24.22.1.
Type ".help" for more information.
> const price = 450
undefined
> price + 50
500
> _ * 2
1000
> .exit
```

Useful dot commands inside the REPL:

| Command | Action |
|---|---|
| `.help` | Lists all built-in REPL dot commands |
| `.break` | Cancels a multi-line block if you get stuck |
| `.load file.js` | Runs a file directly into the current REPL session |
| `.save log.js` | Saves the commands you typed to a file |
| `.exit` | Quits the REPL (or press `Ctrl+D` / `Ctrl+C` twice) |

## Try it

Open a terminal and verify your installed Node.js and npm versions, then run a quick calculation in the REPL.

```bash
node -v
npm -v
node
```

In the REPL, multiply two drink prices (`450 + 300`), press `Enter`, then type `_ / 100` to see the dollar total (`7.5`). Exit with `.exit`.

## Common mistakes

- **Installing an odd-numbered Current release on a server:** odd versions lose support quickly instead of entering LTS.
- **Typing `node` when you meant `node app.js`:** running `node` alone opens the `>` prompt instead of executing a file.
- **Forgetting `_` updates after every command:** even printing `console.log("hi")` overwrites `_` with `undefined`.

## Recap

- Choose **even-numbered LTS** releases like **Node.js 24 LTS** for stability and long security support.
- Check installed versions anytime with `node -v` and `npm -v`.
- Start the **REPL** with `node` to test expressions quickly, reuse the last result with `_`, and leave with `.exit`.

**Next:** let's run saved `.js` and `.ts` files from the terminal and reload them automatically with `--watch`.
