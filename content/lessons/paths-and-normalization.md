---
slug: paths-and-normalization
title: "Cross-platform paths with node:path"
topic: files-and-paths
kind: task
summary: "Join segments safely with path.join, build absolute paths with path.resolve, clean messy paths, and split filenames with path.parse."
goal: "Construct and inspect portable file paths across Windows, macOS, and Linux using node:path."
requires: [project-cafe-receipt-cli]
aliases: [path-join-vs-resolve, cross-platform-path-normalization]
api: ["path.join", "path.resolve", "path.parse"]
tags: [path, filesystem, cross-platform, normalization]
related: [globals-and-os, reading-and-writing-files]
---
## Why you need it

> **Key idea:** Never glue file paths together with `"/"` or `"\\"` strings; let **`node:path`** pick the right separator for each OS.

Corner Café developers often code on Windows or macOS laptops and deploy to Linux servers. Linux uses forward slashes (`/`) in paths, while Windows uses backslashes (`\`).

Concatenating strings like `import.meta.dirname + "/data/menu.json"` breaks or creates double slashes. The built-in `node:path` module handles separators and relative `..` segments cleanly on every platform.

## `path.join()` vs. `path.resolve()`

> **Key idea:** **`path.join()`** stitches segments together as given, while **`path.resolve()`** builds an **absolute path** from right to left.

> **Absolute path:** a full file path starting from the root (`/` on Linux/macOS or `C:\` on Windows) rather than the current folder.

```javascript
// paths-demo.js
import path from "node:path";

const relativePath = path.join("data", "orders", "today.jsonl");
const fromScript = path.join(import.meta.dirname, "data", "menu.json");
const fromCwd = path.resolve("data", "menu.json");

console.log({ relativePath, fromScript, fromCwd });
```

Watch one subtle trap: `path.resolve("/data", "menu.json")` sees a leading `/` and treats `/data` as the filesystem root, discarding your current directory. When building a path relative to your script, pass `import.meta.dirname` as the first argument to `path.join()`.

## Normalizing and inspecting paths

> **Key idea:** Clean redundant `.` and `..` segments with **`path.normalize()`**, and extract folder, name, and extension with **`path.parse()`**.

```javascript
// parse-demo.js
import path from "node:path";

const messy = path.normalize("data//orders/../menu.json");
const parts = path.parse(messy);

console.log("Clean:", messy);
console.log("Dir:", parts.dir, "Name:", parts.name, "Ext:", parts.ext);
```

| Helper | Input | Output (POSIX / Windows) |
|---|---|---|
| `path.basename("/cafe/menu.json")` | File path | `"menu.json"` |
| `path.dirname("/cafe/menu.json")` | File path | `"/cafe"` |
| `path.extname("menu.json")` | Filename | `".json"` |
| `path.normalize("data//orders/../menu.json")` | Messy path | `"data/menu.json"` or `"data\\menu.json"` |

> **You might think:** `path.normalize()` resolves a path against your current working directory.
>
> **Actually:** `path.normalize()` only simplifies `.`, `..`, and duplicate slashes inside the string you pass; it never touches the disk or turns a relative path into an absolute one.

## Try it

Run `node -e` with `node:path` to parse a Corner Café receipt path:

```bash
node -e "import('node:path').then(p => console.log(p.parse('data//receipts/../menu.json')))"
```

Verify that `base` is `"menu.json"` and `ext` is `".json"`.

## Common mistakes

- **Hardcoding `/` or `\\` in path strings:** always pass separate segments like `path.join(dir, "data", "menu.json")`.
- **Passing a leading `/` to `path.resolve()`:** `path.resolve(baseDir, "/sub")` ignores `baseDir` completely and jumps to the root drive.
- **Confusing `path.normalize()` with security validation:** normalizing does not block path traversal outside a root folder unless you also verify the final resolved prefix.

## Recap

- Use `node:path` so path separators adapt automatically between Windows, macOS, and Linux.
- `path.join(import.meta.dirname, ...)` builds reliable paths relative to your module file.
- `path.resolve()` produces an absolute path anchored to the current working directory unless an earlier segment starts at root.
- Use `path.normalize()` to clean `.` and `..` segments and `path.parse()` or `path.extname()` to inspect filenames.

**Next:** let's read and write Corner Café files safely without blocking the main thread.
