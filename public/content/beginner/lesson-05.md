---
id: lesson-05
slug: file-system-fs
title: Reading & Writing Files with fs
level: beginner
order: 5
duration: 35
tags:
  - fs
  - files
  - promises
  - async
  - io
---

# Learning Objectives

By the end of this lesson you will be able to:

- Choose between the **promise**, **callback**, and **synchronous** `fs` APIs.
- Read and write files, and append to them, with proper encodings.
- Create directories, list them, check existence, and delete files.
- Read and write **JSON** files safely.
- Explain why synchronous file I/O is dangerous in a server.

# Why This Concept Exists

Programs need to persist and read data: configuration, logs, uploads, generated reports.
The operating system exposes the file system through low-level calls; Node's **`fs`**
core module wraps them in a friendly JavaScript API.

Crucially, `fs` offers the same operations in **three flavors** — asynchronous with
promises, asynchronous with callbacks, and synchronous — because file access is slow
(it's I/O), and *how* you wait for it determines whether your program stays responsive.

# Concept Explanation

## Three APIs, one job

| API | Import | Style | Use when |
| --- | --- | --- | --- |
| **Promises** | `node:fs/promises` | `await` | Default choice — clean and non-blocking. |
| **Callbacks** | `node:fs` | error-first callback | Interop with callback code. |
| **Synchronous** | `node:fs` (`…Sync`) | blocks the thread | One-off scripts, startup config. |

The modern default is **`fs/promises`** with `async`/`await`.

## Reading files

```javascript
import { readFile } from 'node:fs/promises';

// With an encoding, you get a string:
const text = await readFile('notes.txt', 'utf8');
console.log(text);

// Without an encoding, you get a Buffer of raw bytes:
const bytes = await readFile('logo.png');
console.log(bytes.length, 'bytes');
```

The callback and sync equivalents:

```javascript
const fs = require('node:fs');

// callback (error-first: err is always the first parameter)
fs.readFile('notes.txt', 'utf8', (err, text) => {
  if (err) return console.error(err);
  console.log(text);
});

// synchronous — blocks until done, throws on error
const text = fs.readFileSync('notes.txt', 'utf8');
```

## Writing and appending

```javascript
import { writeFile, appendFile } from 'node:fs/promises';

await writeFile('out.txt', 'first line\n');  // creates or OVERWRITES
await appendFile('out.txt', 'second line\n'); // adds to the end
```

`writeFile` replaces the whole file. Use `appendFile` to add without losing what's there.

## Directories, listing, existence, deletion

```javascript
import { mkdir, readdir, rm, stat } from 'node:fs/promises';

await mkdir('data/reports', { recursive: true }); // make nested dirs, no error if exists
const entries = await readdir('data');            // -> ['reports', ...]
const info = await stat('out.txt');
console.log(info.size, info.isDirectory());       // bytes, false
await rm('out.txt');                              // delete a file
await rm('data', { recursive: true, force: true }); // delete a folder tree
```

To check whether a path exists, **just try the operation and handle the error** — that
avoids a race between checking and using. If you must check, use `access`:

```javascript
import { access } from 'node:fs/promises';
try {
  await access('config.json');
  // it exists and is accessible
} catch {
  // it does not exist
}
```

## Working with JSON

There is no special "read JSON" call — read text, then `JSON.parse`; and `JSON.stringify`
before writing:

```javascript
import { readFile, writeFile } from 'node:fs/promises';

const raw = await readFile('settings.json', 'utf8');
const settings = JSON.parse(raw);
settings.lastRun = new Date().toISOString();

await writeFile('settings.json', JSON.stringify(settings, null, 2));
```

`JSON.stringify(value, null, 2)` pretty-prints with 2-space indentation.

## Why synchronous I/O is dangerous in a server

Every `…Sync` call **blocks the single main thread** until it finishes. In a script
that's fine. In a **server** it's a disaster: while one request reads a big file
synchronously, *every other request is frozen*. Reserve `…Sync` for startup or simple
CLI scripts; use the promise API on any hot path.

# Key Terminology

| Term | Meaning |
| --- | --- |
| **`fs`** | The core module for file-system access. |
| **`fs/promises`** | The promise-based version of `fs` (use with `await`). |
| **encoding** | How bytes map to text, e.g. `'utf8'`; omit it to get a Buffer. |
| **error-first callback** | A callback whose first argument is an error (or `null`). |
| **Buffer** | Node's container for raw binary data. |
| **`recursive: true`** | Option that creates/removes nested directories. |

# Common Mistakes

- **Using `…Sync` on a server hot path**, freezing the whole process.
- **Forgetting the encoding** and being surprised you got a `Buffer` instead of a string.
- **Using `writeFile` when you meant `appendFile`**, silently overwriting the file.
- **Checking existence, then acting** (`if exists → read`) — a race condition. Prefer
  try/catch around the actual operation.
- **Not handling read/parse errors**, so a missing or malformed JSON file crashes the app.

# Best Practices

- **Default to `node:fs/promises` with `async`/`await`.**
- **Always specify `'utf8'`** when you want text.
- **Use `{ recursive: true }`** for `mkdir` to avoid "already exists" / "no such dir"
  errors.
- **Wrap file ops in try/catch** and give actionable error messages.
- **Pretty-print JSON** you write (`null, 2`) so humans can read and diff it.

# Summary

- `fs` offers **promise**, **callback**, and **sync** APIs; prefer **`fs/promises`**.
- `readFile`/`writeFile`/`appendFile` handle text (with an encoding) or raw `Buffer`s.
- `mkdir({recursive})`, `readdir`, `stat`, and `rm` manage directories and files.
- Read JSON with `readFile` + `JSON.parse`; write with `JSON.stringify` + `writeFile`.
- **Never block a server** with synchronous file I/O.

# Flash Cards

- **Q:** Which fs API should you reach for by default? **A:** `node:fs/promises` with `async`/`await`.
- **Q:** What do you get from `readFile('x.txt')` without an encoding? **A:** A `Buffer` of raw bytes; pass `'utf8'` to get a string.
- **Q:** How do you create nested directories without erroring if they exist? **A:** `mkdir(path, { recursive: true })`.
- **Q:** How do you read and parse a JSON file? **A:** `JSON.parse(await readFile(path, 'utf8'))`.
- **Q:** Why avoid `readFileSync` in a server? **A:** It blocks the single main thread, freezing all other requests until it finishes.

# Exercises

1. **Easy.** Write a script that creates `notes.txt`, writes two lines (one with
   `writeFile`, one appended with `appendFile`), then reads and prints the file.
2. **Medium.** Write a `counter.js` that reads a number from `count.json` (defaulting to 0
   if the file doesn't exist), increments it, and writes it back pretty-printed. Run it a
   few times and watch the count grow.
3. **Challenging.** Write a function that lists every `.md` file in a directory using
   `readdir` and `path.extname`, and reports each file's size via `stat`. Handle a missing
   directory gracefully with try/catch.

# Further Reading

- Node.js API — File system (`fs`): https://nodejs.org/api/fs.html
- Node.js API — `fs` Promises API: https://nodejs.org/api/fs.html#promises-api
- Node.js Learn — Reading files with Node.js: https://nodejs.org/en/learn/manipulating-files/reading-files-with-nodejs
- Node.js Learn — Writing files with Node.js: https://nodejs.org/en/learn/manipulating-files/writing-files-with-nodejs
