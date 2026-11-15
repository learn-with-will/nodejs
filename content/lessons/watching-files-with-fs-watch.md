---
slug: watching-files-with-fs-watch
title: "Watching Files with fs.watch"
topic: file-system-paths
kind: api
summary: "Monitor file and folder modifications using node:fs watch and watchFile, handling debouncing and OS event quirks."
tags: [fs, watch, events, filesystem]
related: [directory-operations-mkdir-readdir, checking-file-existence, path-join-vs-resolve]
---
> **In one line:** Monitor files and directories for modifications, creations, and deletions using fs.watch.

## The idea

Build tools, local development servers, and configuration reloaders need to know when files on disk change. Node provides two mechanisms in the `node:fs` module for monitoring files:

1. **`fs.watch(target, options, listener)`**:
   - Uses native operating system event notifications (inotify on Linux, FSEvents on macOS, ReadDirectoryChangesW on Windows).
   - Fast, event-driven, and highly performant.
   - Quirky: can fire duplicate events or provide inconsistent `eventType` (`'rename'` vs `'change'`) across operating systems.
2. **`fs.watchFile(target, options, listener)`**:
   - Periodically polls the file system using `fs.stat`.
   - Slower and consumes more CPU resources.
   - Consistent across all platforms and works on network-mounted file shares (NFS).

| Method | Mechanism | CPU Usage | Recommended For |
|---|---|---|---|
| `fs.watch` | OS Kernel Events | Extremely Low | Local directories, build tools, dev servers |
| `fs.watchFile` | Interval Polling | Moderate / High | Remote network shares where OS events fail |

## See it

Watching a directory for file updates with debouncing:

```javascript
// watch-demo.js
import { watch } from 'node:fs';

console.log('Watching ./src directory for modifications...');

let debounceTimer = null;

const watcher = watch('./src', { recursive: true }, (eventType, filename) => {
  if (!filename) return;

  // Debounce to prevent duplicate triggers from code editors
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    console.log(`File updated: ${filename} (Event: ${eventType})`);
  }, 100);
});

// Close watcher when terminating
process.on('SIGINT', () => {
  watcher.close();
  process.exit(0);
});
```

## Go deeper

Most code editors (like VS Code, Vim, or IntelliJ) do not modify files in place when you press save. Instead, they write content to a temporary swap file, delete the original file, and rename the temporary file into place (atomic save). This is why `fs.watch` often emits a `'rename'` event rather than a `'change'` event during standard code editing.

The native fs.watch() API relies on operating system notification events: inotify on Linux, FSEvents on macOS, and ReadDirectoryChangesW on Windows. Because operating systems batch disk events differently, a single file save can trigger multiple 'change' events in rapid succession. To build reliable file watchers, developers implement debouncing techniques (waiting 50–100ms after the last event before executing callbacks) or use production-grade libraries like Chokidar that normalize cross-platform quirks.

## Watch out

- Recursive directory watching (`{ recursive: true }`) is natively supported on macOS and Windows, but is not supported on all Linux kernels.
- Always debounce file watch events; editors frequently fire multiple change events for a single save operation.

## Remember

- `fs.watch` uses native OS kernel notifications for efficient, low-overhead file monitoring.
- Code editors frequently trigger `'rename'` events due to atomic file saving techniques.
- Always debounce listener callbacks to handle rapid, duplicate file change notifications.
