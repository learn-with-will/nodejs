---
slug: path-join-vs-resolve
title: "path.join vs path.resolve"
topic: file-system-paths
kind: api
summary: "Master the critical differences between path.join (concatenation) and path.resolve (absolute path construction from root/cwd)."
tags: [path, join, resolve, filesystem]
related: [cross-platform-path-normalization, directory-operations-mkdir-readdir, reading-files-with-promises]
---
> **In one line:** path.join concatenates segments using the OS separator, while path.resolve always generates an absolute path from the root or current working directory.

## The idea

The built-in **`node:path`** module provides utilities for manipulating filesystem paths across operating systems. Two of its most frequently used functions — **`path.join()`** and **`path.resolve()`** — behave in distinct ways:

1. **`path.join([...paths])`**:
   - Concatenates all path segments together using the platform-specific separator (`/` on POSIX, `\` on Windows).
   - Normalizes the resulting path (collapses `..` and `.`).
   - If the inputs are relative, the result remains **relative**.
2. **`path.resolve([...paths])`**:
   - Resolves a sequence of paths into an **absolute path**.
   - Processes arguments from right to left, prepending the current working directory (`process.cwd()`) if no root slash is encountered.
   - If an argument begins with a root slash (`/assets`), previous segments are discarded!

| Function | Input | Result |
|---|---|---|
| `path.join` | `'docs', 'api', '..', 'guide.md'` | `'docs/guide.md'` (Relative) |
| `path.join` | `'/var/log', 'app.log'` | `'/var/log/app.log'` (Absolute) |
| `path.resolve` | `'docs', 'guide.md'` | `'/home/user/project/docs/guide.md'` (Always absolute) |
| `path.resolve` | `'/var/log', '/etc/hosts'` | `'/etc/hosts'` (Right-most root wins!) |

## See it

Observing the behavioral difference between join and resolve:

```javascript
// path-demo.js
import path from 'node:path';

// 1. path.join preserves relative paths
const relativeJoin = path.join('src', 'components', 'Button.js');
console.log('join:', relativeJoin); // 'src/components/Button.js'

// 2. path.resolve creates an absolute path from process.cwd()
const absoluteResolve = path.resolve('src', 'components', 'Button.js');
console.log('resolve:', absoluteResolve); 
// e.g. '/Users/will/workspace/src/components/Button.js'

// 3. Leading root slashes reset path.resolve
const resetDemo = path.resolve('/var/www', '/opt/app', 'server.js');
console.log('root reset:', resetDemo); // '/opt/app/server.js'
```

## Go deeper

A common bug occurs when passing user-controlled parameters into `path.resolve`. If a user passes an absolute path like `'/etc/passwd'` into `path.resolve('/var/uploads', userPath)`, `path.resolve` treats `'/etc/passwd'` as an absolute root and discards `'/var/uploads'`, causing a directory traversal security vulnerability!

Understanding the distinction between path.join() and path.resolve() is crucial for reliable filesystem navigation. While path.join() simply concatenates path segments using the platform-specific separator and normalizes relative segments ('..'), path.resolve() processes paths from right to left, treating any leading slash as the filesystem root and prepending the current working directory (process.cwd()) if no absolute path is reached. Always use path.resolve() when generating absolute paths for database files or uploaded assets.

When writing server logic that handles user-supplied file paths, always sanitize inputs with path.resolve() and verify that the target directory starts with your allowed base directory (e.g. resolvedPath.startsWith(allowedRoot)). This simple path verification pattern protects applications against Directory Traversal attacks (CVE attacks using ../../etc/passwd sequences).

## Watch out

- `path.resolve` discards all preceding segments as soon as it encounters a path starting with a leading slash.
- Always sanitize untrusted user input before passing it into path resolution methods.

## Remember

- `path.join` concatenates path segments and normalizes them, preserving relative paths.
- `path.resolve` always returns an absolute path anchored to the root or `process.cwd()`.
- A leading slash in `path.resolve` resets the path accumulator.
