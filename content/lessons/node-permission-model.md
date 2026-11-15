---
slug: node-permission-model
title: "Node's Experimental Permission Model"
topic: testing-tooling-production
kind: technique
summary: "Restrict file system access, network connections, and process spawning using the runtime flag --permission."
tags: [security, permissions, sandboxing, hardening]
related: [preventing-redos-and-prototype-pollution, environment-config-and-node-env, containerizing-node-with-docker]
---
> **In one line:** The Node.js permission model restricts which folders your script can read, write, or execute at runtime.

## The idea

By default, any Node.js program (and any third-party npm package you install) possesses the exact same permissions as the user executing it: it can read private SSH keys in `~/.ssh`, modify system files, spawn arbitrary child processes, and connect to any network address.

Introduced in Node 20 as an experimental security layer, the **Permission Model** provides granular capability-based sandboxing directly at runtime:
- Launched using the **`--permission`** CLI flag.
- Denies all filesystem access, worker thread spawning, and child process execution by default.
- You explicitly grant access to specific directories using dedicated flags.

| Permission Flag | What it allows |
|---|---|
| `--permission` | Activates the permission model sandbox |
| `--allow-fs-read=/app` | Allows reading files only within the specified path |
| `--allow-fs-write=/app/tmp` | Allows writing files only within the specified path |
| `--allow-child-process` | Allows spawning child processes |
| `--allow-worker` | Allows creating Worker Threads |

## See it

Launching a script with restricted file system permissions:

```bash
# Run with read access restricted ONLY to ./public and ./src
node --permission   --allow-fs-read=/app/public,/app/src   --allow-fs-write=/app/logs   app.js
```

If a compromised dependency attempts to read sensitive files outside the allowed directories:

```javascript
// Malicious code inside a third-party dependency
import fs from 'node:fs';

try {
  // Attempt to steal SSH keys or read /etc/passwd
  const sensitiveData = fs.readFileSync('/etc/passwd', 'utf8');
} catch (err) {
  console.error('Access Blocked:', err.message);
  // Output:
  // Access Blocked: Access to this API has been restricted by the Permission Model
  // Error code: ERR_ACCESS_DENIED
}
```

## Go deeper

Applications can query active runtime permissions programmatically using the **`process.permission`** API:
```javascript
if (process.permission.has('fs.write', '/var/log/app.log')) {
  console.log('Permission granted to write log file.');
}
```

Introduced in Node 20 as an experimental security feature, the Permission Model allows operators to restrict what resources a Node process can access. Running with --permission enables flags like --allow-fs-read, --allow-fs-write, and --allow-child-process to sandbox script execution, preventing untrusted dependencies or compromised npm packages from accessing sensitive files or executing arbitrary binaries.

## Watch out

- The Permission Model is currently marked experimental; do not rely on it as your sole security boundary for untrusted code execution.
- Path traversal tricks (like symlinks) must be tested carefully to ensure sandbox boundaries are not bypassed.

## Remember

- Enable the permission model using the `--permission` runtime flag.
- Explicitly whitelist directory access using `--allow-fs-read` and `--allow-fs-write`.
- Unauthorized file or process calls throw `ERR_ACCESS_DENIED`.
