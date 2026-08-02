---
id: lesson-06
slug: path-and-os
title: Paths, path, and the os Module
level: beginner
order: 6
duration: 25
tags:
  - path
  - os
  - cross-platform
  - filesystem
---

# Learning Objectives

By the end of this lesson you will be able to:

- Build file paths that work on Windows, macOS, and Linux with the **`path`** module.
- Use `join`, `resolve`, `basename`, `dirname`, `extname`, and `parse`.
- Explain the difference between **`path.join(__dirname, …)`** and **`process.cwd()`**.
- Query the machine (CPUs, memory, home directory, OS) with the **`os`** module.

# Why This Concept Exists

Different operating systems disagree about paths. Windows uses backslashes
(`C:\Users\me`) while macOS and Linux use forward slashes (`/home/me`). If you glue paths
together with string concatenation, your code breaks the moment it runs on a different OS.

The **`path`** module exists to handle these differences for you — you describe the
*pieces* of a path and it assembles a correct one for the current platform. The **`os`**
module is its companion for asking the operating system about itself.

# Concept Explanation

## Building paths with `path`

```javascript
import path from 'node:path';

path.join('users', 'ada', 'notes.txt');
// 'users/ada/notes.txt'  (or 'users\\ada\\notes.txt' on Windows)

path.join('a', 'b', '..', 'c');
// 'a/c'   — join normalizes '..' and redundant separators
```

Key functions:

| Function | Purpose | Example → result |
| --- | --- | --- |
| `path.join(...segs)` | Join segments with the right separator, normalizing. | `join('a','b')` → `a/b` |
| `path.resolve(...segs)` | Resolve to an **absolute** path (from `cwd` if needed). | `resolve('src','x')` → `/…/src/x` |
| `path.basename(p)` | The last portion (file name). | `basename('/a/b.txt')` → `b.txt` |
| `path.dirname(p)` | The directory part. | `dirname('/a/b.txt')` → `/a` |
| `path.extname(p)` | The extension including the dot. | `extname('b.txt')` → `.txt` |
| `path.parse(p)` | An object `{ root, dir, base, name, ext }`. | — |
| `path.sep` | The platform separator (`'/'` or `'\\'`). | — |
| `path.isAbsolute(p)` | Whether a path is absolute. | — |

`join` vs `resolve`: **`join`** simply concatenates and normalizes; **`resolve`** produces
an absolute path, walking right-to-left and prepending `process.cwd()` if it never hits
an absolute segment.

```javascript
path.join('/foo', 'bar', 'baz');    // '/foo/bar/baz'
path.resolve('foo', 'bar');         // '/current/working/dir/foo/bar'
```

## `__dirname` vs `process.cwd()`

This trips up nearly everyone:

- **`__dirname`** — the directory of the **current file**. Stable no matter where you run
  Node from. Use it to reference files that ship *with your code*.
- **`process.cwd()`** — the directory you **launched `node` from**. Varies by how the
  program is invoked. Use it for files relative to *where the user is working*.

```javascript
// Always finds config.json next to THIS file, regardless of cwd:
const configPath = path.join(__dirname, 'config.json');
```

(In ES Modules, build `__dirname` from `import.meta.url` as shown in the globals lesson.)

## Asking the OS about itself with `os`

```javascript
import os from 'node:os';

os.platform();   // 'win32' | 'darwin' | 'linux'
os.arch();       // 'x64' | 'arm64' | ...
os.cpus().length;// number of logical CPU cores
os.totalmem();   // total RAM in bytes
os.freemem();    // free RAM in bytes
os.homedir();    // the current user's home directory
os.tmpdir();     // the OS temp directory
os.hostname();   // the machine's hostname
os.EOL;          // the platform line ending ('\n' or '\r\n')
```

`os.cpus().length` is the usual way to decide how many **worker threads** or **cluster
workers** to spin up (an advanced-track topic).

# Key Terminology

| Term | Meaning |
| --- | --- |
| **`path`** | Core module for building and inspecting file paths. |
| **`path.join`** | Joins segments using the platform separator, normalizing them. |
| **`path.resolve`** | Produces an absolute path. |
| **`path.sep`** | The platform's path separator. |
| **`os`** | Core module exposing operating-system information. |
| **`os.EOL`** | The platform-appropriate end-of-line marker. |

# Common Mistakes

- **Concatenating paths with `+` and `'/'`**, which breaks on Windows. Use `path.join`.
- **Confusing `join` and `resolve`.** `resolve` returns an absolute path; `join` doesn't
  add the cwd.
- **Using `process.cwd()` to find bundled files.** Use `__dirname` so it works no matter
  where Node was launched.
- **Hard-coding `'\n'`** when you should use `os.EOL` for cross-platform text output.

# Best Practices

- **Never build paths by hand** — always go through `path`.
- **Use `path.join(__dirname, …)`** for files that live alongside your source.
- **Use `os.cpus().length`** to size parallel work to the machine.
- **Prefer forward slashes in your source strings**; `path.join` will emit the correct
  separator for the platform.

# Summary

- The **`path`** module builds correct, cross-platform paths — `join`, `resolve`,
  `basename`, `dirname`, `extname`, `parse`.
- **`join`** normalizes and concatenates; **`resolve`** returns an absolute path.
- **`__dirname`** is the file's directory; **`process.cwd()`** is where Node was launched.
- The **`os`** module reports platform, CPU count, memory, home/temp dirs, and `EOL`.

# Flash Cards

- **Q:** Why use `path.join` instead of string concatenation? **A:** It uses the correct separator for the OS and normalizes the path, so code works on Windows, macOS, and Linux.
- **Q:** What's the difference between `path.join` and `path.resolve`? **A:** `join` concatenates/normalizes segments; `resolve` returns an absolute path (prepending cwd if needed).
- **Q:** `__dirname` vs `process.cwd()`? **A:** `__dirname` is the current file's directory; `process.cwd()` is the directory Node was launched from.
- **Q:** How do you get the number of CPU cores? **A:** `os.cpus().length`.
- **Q:** What does `path.extname('report.pdf')` return? **A:** `'.pdf'` — the extension including the dot.

# Exercises

1. **Easy.** Given `'/var/log/app/error.log'`, use `path` to print its `basename`,
   `dirname`, and `extname`, and the full `parse()` object.
2. **Medium.** Write a script that builds an absolute path to a `data/output.txt` file
   next to the script using `path.join(__dirname, …)`, and prints it. Run it from a
   different directory and confirm the path is unchanged.
3. **Challenging.** Print a small system report using `os`: platform, architecture, CPU
   count, and total/free memory converted to gigabytes. Format each line using `os.EOL`.

# Further Reading

- Node.js API — Path (`path`): https://nodejs.org/api/path.html
- Node.js API — OS (`os`): https://nodejs.org/api/os.html
- Node.js Learn — Node.js file paths: https://nodejs.org/en/learn/manipulating-files/nodejs-file-paths
