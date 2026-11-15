---
slug: writing-and-appending-files
title: "Writing and Appending Files"
topic: file-system-paths
kind: api
summary: "Write new files and append logs safely with writeFile and appendFile using proper character encodings and flags."
tags: [fs, write, append, files]
related: [reading-files-with-promises, synchronous-vs-async-fs, filehandle-and-descriptors]
---
> **In one line:** writeFile creates or overwrites files, while appendFile adds content to the end of existing files.

## The idea

Writing data to disk is a fundamental requirement for logging, persisting configurations, and saving user uploads. `node:fs/promises` provides two core functions:

1. **`writeFile(path, data, options)`**: Creates the file if it does not exist, or completely overwrites and truncates the file if it already exists.
2. **`appendFile(path, data, options)`**: Creates the file if missing, or appends the new data to the end of the existing file contents without erasing existing data.

| Method | Behavior on Existing File | Common Flag | Primary Use Case |
|---|---|---|---|
| `writeFile` | Completely overwrites existing data | `'w'` (default) | Saving updated user profiles, configs |
| `writeFile` (with `flag: 'wx'`) | Throws `EEXIST` if file already exists | `'wx'` (exclusive write) | Creating unique lockfiles or token files |
| `appendFile` | Adds data to end of file | `'a'` (default) | Writing server access logs or audit records |

## See it

Writing and appending to log files asynchronously:

```javascript
// write-demo.js
import { writeFile, appendFile } from 'node:fs/promises';

async function logAuditAction(action, user) {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] USER=${user} ACTION=${action}\n`;

  // Appends cleanly to the end of the file
  await appendFile('./audit.log', logEntry, 'utf8');
}

// Write initial configuration (overwriting any previous content)
await writeFile('./status.json', JSON.stringify({ ready: true }), 'utf8');

// Append log entries
await logAuditAction('LOGIN', 'admin');
await logAuditAction('UPDATE_PASSWORD', 'admin');
console.log('Wrote status and audit logs successfully.');
```

## Go deeper

By default, `writeFile` writes to disk asynchronously, but modern operating systems cache disk writes in memory before syncing to physical disk sectors. If the server suddenly loses power, recent writes might be corrupted. For mission-critical durability, use `FileHandle.sync()` to force the OS to flush write buffers to physical storage.

For atomic file updates where partial writes could corrupt application state (such as saving stateful JSON databases or user credentials), best practice is to write the new data to a temporary file in the same directory (e.g. data.json.tmp) and then call fs.promises.rename() to atomically replace the original file. Operating system filesystems guarantee that rename operations on the same mount point are atomic, preventing half-written corrupted files if the server process crashes or loses power mid-write.

## Watch out

- `writeFile` and `appendFile` will throw an `ENOENT` error if any intermediate parent directories do not exist.
- Concurrent calls to `appendFile` on the same file without synchronization can interleave bytes and corrupt log lines.

## Remember

- `writeFile` overwrites existing content; `appendFile` appends to the end of the file.
- Use the exclusive write flag (`{ flag: 'wx' }`) to ensure you never overwrite an existing file.
- Both methods automatically create the file if it does not already exist.
