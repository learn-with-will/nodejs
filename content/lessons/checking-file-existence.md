---
slug: checking-file-existence
title: "Checking File Existence Safely"
topic: file-system-paths
kind: pitfall
summary: "Avoid check-then-act race conditions (TOCTOU) by opening files directly instead of pre-checking with fs.access or exists."
tags: [fs, security, toctou, pitfalls, race-conditions]
related: [reading-files-with-promises, synchronous-vs-async-fs, directory-operations-mkdir-readdir]
---
> **In one line:** Open or read files directly and handle ENOENT errors instead of pre-checking existence with fs.access.

## The idea

When developers need to read or modify a file, a common instinct is to check if the file exists first:

```text
Step 1: Check if file exists (fs.access)
Step 2: If yes, open and read the file
```

In concurrent, asynchronous operating systems, this pattern is a severe anti-pattern known as a **TOCTOU (Time-Of-Check to Time-Of-Use) race condition**:
- Between the moment you check if the file exists and the moment you attempt to read it, another process or thread can delete, move, or modify that file.
- Checking existence doubles the number of system calls, degrading performance.

> **Watch out:** The legacy method `fs.exists()` was deprecated years ago for this exact reason.

## See it

Compare the incorrect check-then-act anti-pattern with the correct direct-action approach:

```javascript
// Before: Flawed TOCTOU check-then-act pattern
import { access, readFile } from 'node:fs/promises';

async function readBad(path) {
  try {
    await access(path); // Check existence
    // RACE CONDITION: File could be deleted right here!
    return await readFile(path, 'utf8');
  } catch {
    return null;
  }
}

// After: Direct action with error handling (RECOMMENDED)
async function readGood(path) {
  try {
    return await readFile(path, 'utf8'); // Attempt direct operation
  } catch (error) {
    if (error.code === 'ENOENT') {
      return null; // File does not exist
    }
    throw error; // Re-throw permission or hardware errors
  }
}
```

## Go deeper

The only legitimate use case for **`fs.access()`** is checking whether your process has specific permissions (such as write or execute permissions) before attempting an action, or checking if a file exists *without* performing an immediate read/write. If you intend to read or write the file, open it directly.

## Watch out

- Never use `fs.exists()` or `fs.existsSync()` before opening or writing to a file.
- When catching errors during direct file operations, only suppress `ENOENT`; re-throw unexpected errors like `EACCES` (permission denied) or `EISDIR`.

## Remember

- Avoid check-then-act patterns to prevent TOCTOU concurrency race conditions.
- Attempt to read or write the file directly and catch `ENOENT` if the file is absent.
- Reserve `fs.access()` for checking permissions when you do not plan to open the file immediately.
