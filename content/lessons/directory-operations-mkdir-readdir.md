---
slug: directory-operations-mkdir-readdir
title: "Directory Operations: mkdir & readdir"
topic: file-system-paths
kind: api
summary: "Create nested folder structures with recursive mkdir, inspect contents with readdir withFileTypes, and remove directories."
tags: [fs, directories, mkdir, readdir, rm]
related: [reading-files-with-promises, checking-file-existence, path-join-vs-resolve]
---
> **In one line:** Manage directory trees using mkdir with recursive options, inspect contents with readdir, and remove directories with rm.

## The idea

Node's file system module includes complete support for inspecting, creating, and removing directories on disk:

1. **`mkdir(path, { recursive: true })`**: Creates directories. With `recursive: true`, it creates any missing parent directories automatically (equivalent to `mkdir -p`) and does not throw an error if the directory already exists.
2. **`readdir(path, { withFileTypes: true })`**: Lists directory contents. With `withFileTypes: true`, it returns an array of `Dirent` objects, allowing you to check if an entry is a file, folder, or symlink without issuing extra `stat` calls.
3. **`rm(path, { recursive: true, force: true })`**: Deletes a directory tree recursively (equivalent to `rm -rf`).

| Directory Method | Essential Option | Advantage |
|---|---|---|
| `mkdir(dir, opts)` | `{ recursive: true }` | Creates parent paths; safe if directory already exists |
| `readdir(dir, opts)` | `{ withFileTypes: true }` | Fast; returns Dirent objects with `isFile()` and `isDirectory()` |
| `rm(dir, opts)` | `{ recursive: true, force: true }` | Recursively deletes folders without throwing if missing |

## See it

Creating nested folders and scanning contents:

```javascript
// dir-demo.js
import { mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';

// 1. Create nested directory structure safely
const uploadDir = './uploads/2026/november';
await mkdir(uploadDir, { recursive: true });

// 2. Read directory entries and distinguish files from folders
const entries = await readdir('.', { withFileTypes: true });

for (const entry of entries) {
  const type = entry.isDirectory() ? 'DIR ' : 'FILE';
  console.log(`[${type}] ${entry.name}`);
}
```

## Go deeper

Passing `{ withFileTypes: true }` to `readdir` significantly speeds up directory traversal. In standard directory scanning, developers often read filenames with `readdir` and then call `stat()` on each file to check its type. Because `withFileTypes: true` pulls file type metadata directly from the OS directory table, it avoids hundreds of slow, individual system calls.

Modern Node supports recursive directory operations that mirror standard POSIX shell commands. Passing { recursive: true } to fs.promises.mkdir() creates all intermediate parent directories if they do not exist (like mkdir -p), and does not throw an error if the directory already exists. Similarly, passing { withFileTypes: true } to fs.promises.readdir() returns an array of Dirent objects, allowing you to check dirent.isDirectory() or dirent.isFile() without making secondary filesystem stat calls.

## Watch out

- Calling `mkdir` without `{ recursive: true }` throws `ENOENT` if intermediate folders are missing and `EEXIST` if the folder exists.
- Be extremely cautious with `rm(path, { recursive: true, force: true })`; it permanently deletes files without moving them to trash.

## Remember

- Always use `mkdir(dir, { recursive: true })` to create directory hierarchies safely.
- Pass `{ withFileTypes: true }` to `readdir` to inspect files and directories without extra stat calls.
- Use `rm(dir, { recursive: true, force: true })` to remove directory trees cleanly.
