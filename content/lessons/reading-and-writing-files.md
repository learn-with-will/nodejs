---
slug: reading-and-writing-files
title: "Reading and writing files with fs/promises"
topic: files-and-paths
kind: task
summary: "Read, write, and append UTF-8 files asynchronously using node:fs/promises, and know when synchronous calls are unsafe."
goal: "Perform non-blocking file reads, writes, and appends with node:fs/promises and handle missing files cleanly."
requires: [paths-and-normalization]
aliases: [reading-files-with-promises, writing-and-appending-files, synchronous-vs-async-fs]
api: ["readFile", "writeFile", "appendFile"]
tags: [fs, promises, files, io]
related: [paths-and-normalization, directories-and-watching]
---
## Why you need it

> **Key idea:** Use **`node:fs/promises`** for file I/O so slow disk reads never freeze other Corner Café requests.

When Corner Café loads `menu.json` or appends a new sale to `sales.jsonl`, disk I/O takes far longer than CPU math. Blocking the single JavaScript thread with synchronous disk calls forces every waiting customer to pause.

Importing from `node:fs/promises` gives you clean Promise-based helpers that run asynchronously through libuv.

## Reading, writing, and appending files

> **Key idea:** Pass `"utf8"` to `readFile()` to get text instead of raw bytes, and choose `writeFile()` to replace or `appendFile()` to add lines.

```javascript
// file-ops.js
import { readFile, writeFile, appendFile } from "node:fs/promises";
import path from "node:path";

const menuPath = path.join(import.meta.dirname, "menu.json");
const logPath = path.join(import.meta.dirname, "sales.jsonl");

const menu = [{ name: "Espresso", priceCents: 300 }];
await writeFile(menuPath, JSON.stringify(menu, null, 2));

const raw = await readFile(menuPath, "utf8");
console.log("Loaded:", JSON.parse(raw)[0].name);

await appendFile(logPath, JSON.stringify({ drink: "Espresso", qty: 2 }) + "\n");
```

**Result:**

```text
Loaded: Espresso
```

Without `"utf8"`, `readFile()` returns a binary `Buffer` instead of a JavaScript string. Also remember that `writeFile()` overwrites any existing file from scratch, while `appendFile()` creates the file if missing and adds new bytes at the end.

## Asynchronous vs. synchronous `fs` methods

> **Key idea:** Save `*Sync` methods for **one-time startup scripts** or CLI tools; never call them inside request handlers.

| Method style | Blocks main thread? | When to use |
|---|---|---|
| `readFile` / `writeFile` (`node:fs/promises`) | No | Servers, APIs, concurrent tasks, and general apps |
| `readFileSync` / `writeFileSync` (`node:fs`) | Yes | Loading tiny startup config before a server listens |

> **You might think:** `readFileSync` is simpler and therefore better for everyday server code.
>
> **Actually:** Every `*Sync` call halts V8 completely until the operating system finishes reading or writing disk blocks, stalling all other users.

## Handling missing files (`ENOENT`)

When you try to read a file that does not exist yet, Node.js rejects with an error whose `code` property is `"ENOENT"` (Error NO ENTry):

```javascript
// safe-read.js
import { readFile } from "node:fs/promises";

try {
  await readFile("missing-menu.json", "utf8");
} catch (err) {
  console.log("Error code:", err.code); // ENOENT
}
```

Checking `err.code === "ENOENT"` lets you fall back to an empty list instead of crashing.

## Try it

Create a script that writes a two-drink JSON array to `menu.json`, reads it back with `"utf8"`, and logs the array length:

```bash
node file-ops.js
```

Open `sales.jsonl` after running twice to confirm `appendFile()` kept both lines.

## Common mistakes

- **Omitting `"utf8"` in `readFile()`:** calling `JSON.parse()` on a `Buffer` still works for valid UTF-8, yet string methods like `.split()` fail with `TypeError`.
- **Using `writeFile()` for logs:** `writeFile()` wipes previous contents on every call; use `appendFile()` for append-only logs.
- **Calling `readFileSync()` inside an HTTP route:** even a 5 ms disk pause cuts server throughput dramatically under load.

## Recap

- Import `readFile`, `writeFile`, and `appendFile` from `node:fs/promises` for non-blocking file I/O.
- Pass `"utf8"` to `readFile()` to receive decoded text instead of a raw `Buffer`.
- Handle missing files cleanly by catching errors and checking `err.code === "ENOENT"`.
- Reserve `*Sync` methods for startup scripts; use async `fs/promises` inside running services.

**Next:** let's create folders, scan directories, manage file handles, and watch files for edits.
