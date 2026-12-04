---
slug: directories-and-watching
title: "Directories, file handles and watching"
topic: files-and-paths
kind: task
summary: "Create nested folders with mkdir, list entries with readdir, manage open FileHandles cleanly, and watch edits via fs/promises."
goal: "Create and scan directories, check file availability safely, close FileHandle descriptors, and watch files for changes."
requires: [reading-and-writing-files]
aliases: [directory-operations-mkdir-readdir, checking-file-existence, filehandle-and-descriptors, watching-files-with-fs-watch]
api: ["mkdir", "readdir", "open"]
tags: [directories, filehandle, watch, fs]
related: [reading-and-writing-files, project-cafe-ledger]
---
## Why you need it

> **Key idea:** Real apps create missing folders safely, inspect directory contents without crashes, and always close open **file descriptors**.

Writing to `data/2026/sales.jsonl` fails with `ENOENT` if the `data/` folder does not exist yet. And opening thousands of files without closing them exhausts the operating system's **file descriptor** limit (`EMFILE`).

Node.js's `node:fs/promises` API gives you safe directory helpers, handle-based file I/O, and an async file watcher.

> **File descriptor:** an integer handle assigned by the operating system to track an open file or stream until your program closes it.

## Creating and reading directories

> **Key idea:** Pass `{ recursive: true }` to `mkdir()` so existing folders never throw, and `{ withFileTypes: true }` to `readdir()` to distinguish files from folders.

```javascript
// dir-ops.js
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";

const dataDir = path.join(import.meta.dirname, "data");
await mkdir(dataDir, { recursive: true });

const entries = await readdir(dataDir, { withFileTypes: true });
const files = entries.filter((entry) => entry.isFile()).map((entry) => entry.name);
console.log("Files:", files);
```

## Checking existence without race conditions

> **Key idea:** Do **not** check `exists` before opening or writing; perform the operation directly and handle `ENOENT` if it happens.

> **You might think:** Calling `access(file)` right before `readFile(file)` makes your file code safer.
>
> **Actually:** Another process can delete or move the file between those two calls (a TOCTOU race condition), so calling `readFile()` directly inside `try / catch` is both faster and safer.

Use `access()` only when you strictly need to verify whether a file exists or is readable without reading its bytes.

## Closing `FileHandle` descriptors safely

When you open a file with `open()` for low-level reads or stats, always close the returned `FileHandle` inside a `try / finally` block:

```javascript
// handle-demo.js
import { open } from "node:fs/promises";

const fh = await open("menu.json", "r");
try {
  const info = await fh.stat();
  console.log("Bytes:", info.size);
} finally {
  await fh.close();
}
```

## Watching files with `watch()`

`watch()` from `node:fs/promises` returns an async iterator you can loop over and cancel cleanly with an `AbortController`:

```javascript
// watch-menu.js
import { watch } from "node:fs/promises";

const ac = new AbortController();
setTimeout(() => ac.abort(), 5000);

try {
  for await (const event of watch("menu.json", { signal: ac.signal })) {
    console.log("Changed:", event.eventType, event.filename);
  }
} catch (err) {
  if (err.name !== "AbortError") throw err;
}
```

## Try it

Create `dir-ops.js` in a folder containing a `data` directory with one file inside, then run:

```bash
node dir-ops.js
```

Confirm it prints only file names and ignores any sub-folders.

## Common mistakes

- **Forgetting `{ recursive: true }` on `mkdir()`:** calling `mkdir()` on an existing directory throws `EEXIST` without that option.
- **Using `access()` before `readFile()`:** checking first adds an unnecessary disk call and still leaves a race window.
- **Leaking `FileHandle` objects on error:** skipping `try / finally` leaves open descriptors behind until the process hits `EMFILE`.

## Recap

- `mkdir(dir, { recursive: true })` creates nested directories safely and stays silent if they already exist.
- `readdir(dir, { withFileTypes: true })` returns `Dirent` objects with `.isFile()` and `.isDirectory()`.
- Skip pre-checks before reading or writing; catch `err.code === "ENOENT"` on the operation itself.
- Always pair `open()` with `try / finally` (`await fh.close()`) and cancel `watch()` with `AbortController`.

**Next:** put Chapter 4 together by building the **Corner Café menu and sales ledger**.
