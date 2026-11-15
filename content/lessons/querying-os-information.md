---
slug: querying-os-information
title: "Querying System Hardware with node:os"
topic: globals-process-os
kind: api
summary: "Query CPU cores, total memory, network interfaces, and host architecture using the built-in node:os module."
tags: [os, system, hardware, memory, cpu]
related: [process-exit-codes, process-events-and-signals, standard-io-streams]
---
> **In one line:** The node:os module provides direct access to operating system hardware, memory, CPU architectures, and network interfaces.

## The idea

Backend servers often need to adapt their runtime behavior to the host hardware:
- A cluster manager or worker pool needs to know how many CPU cores exist to size thread pools.
- A health-check endpoint needs to monitor available free memory to alert before an Out-Of-Memory (OOM) crash.
- A deployment script needs to check operating system platforms (Linux, macOS, Windows) and architecture (x64, arm64).

The built-in **`node:os`** module exposes direct operating system queries without installing third-party native tools.

| Method | What it returns | Example Return Value |
|---|---|---|
| `os.cpus()` | Array of logical CPU cores and speeds | `[{ model: 'Apple M3', speed: 4050 }, ...]` |
| `os.totalmem()` | Total system RAM in bytes | `17179869184` (16 GB) |
| `os.freemem()` | Free system RAM in bytes | `4294967296` (4 GB) |
| `os.platform()` | Operating system platform name | `'linux'`, `'darwin'`, `'win32'` |
| `os.homedir()` | Path to current user home directory | `'/home/developer'` |

## See it

Querying system statistics to build a health-check monitor:

```javascript
// sys-info.js
import os from 'node:os';

const totalGB = (os.totalmem() / 1024 / 1024 / 1024).toFixed(2);
const freeGB = (os.freemem() / 1024 / 1024 / 1024).toFixed(2);
const coreCount = os.cpus().length;

console.log({
  platform: os.platform(),
  arch: os.arch(),
  cpuCores: coreCount,
  ramTotal: `${totalGB} GB`,
  ramFree: `${freeGB} GB`,
  uptimeHours: (os.uptime() / 3600).toFixed(1),
});
```

Running this script prints an overview of the host machine:

```bash
node sys-info.js
# {
#   platform: 'darwin',
#   arch: 'arm64',
#   cpuCores: 8,
#   ramTotal: '16.00 GB',
#   ramFree: '5.20 GB',
#   uptimeHours: '72.4'
# }
```

## Go deeper

In multi-threaded architectures (like `node:cluster` or `node:worker_threads`), sizing worker pools to match `os.availableParallelism()` (introduced in Node 19.4+) is the recommended standard. Unlike `os.cpus().length` which returns physical/logical core counts, `os.availableParallelism()` respects Docker container CPU quota limits (cgroups).

## Watch out

- `os.freemem()` returns system-wide free RAM, not memory available strictly to the current Node process (use `process.memoryUsage()` for process memory).
- `os.platform()` returns `'win32'` on Windows even on 64-bit Windows installations.

## Remember

- `node:os` queries system hardware, memory, CPUs, and host platform information.
- Use `os.availableParallelism()` to size thread and worker pools correctly in containers.
- Calculate memory usage by converting raw bytes from `os.totalmem()` and `os.freemem()`.
