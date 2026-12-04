---
slug: security-and-permissions
title: "Security hardening and the Permission Model"
topic: security-and-deployment
kind: task
summary: "Prevent ReDoS and prototype pollution in input handling, and sandbox Node.js 24 scripts with the stable --permission model."
goal: "Protect Node.js apps against ReDoS and prototype pollution and restrict filesystem/process access with --permission."
requires: [debugging-with-node-inspector]
aliases: [preventing-redos-and-prototype-pollution, node-permission-model]
api: ["--permission", "--allow-fs-read", "process.permission"]
tags: [security, permissions, redos, hardening]
related: [node-crypto, spawning-child-processes, graceful-shutdown-and-docker]
---
## Why you need it

> **Key idea:** Node.js defaults to full OS user privileges, so combine **safe input handling** with Node.js 24's stable **`--permission`** sandbox to limit blast radius.

Any Express route or third-party dependency in Corner Café runs with your user account's permissions. A crafted regular expression can freeze V8 (ReDoS), an unguarded object merge can pollute `Object.prototype`, and a compromised package could read sensitive files outside the app folder.

## Preventing ReDoS and prototype pollution

> **Key idea:** Cap input lengths and avoid nested regex quantifiers (`(a+)+`) to stop **ReDoS**, and block `__proto__` keys or use `Object.create(null)` / `Map` for user-keyed lookups.

> **ReDoS (Regular Expression Denial of Service):** an attack where a carefully crafted string triggers exponential regex backtracking, locking up the single Node.js event loop.

| Threat | Dangerous pattern | Safe fix |
|---|---|---|
| **ReDoS** | `/^([a-z]+)+$/` on untrusted strings | Avoid nested quantifiers, cap string length first (`s.length <= 200`) |
| **Prototype pollution** | `target[userKey] = val` on plain `{}` | Use `new Map()`, `Object.create(null)`, or reject `"__proto__"`, `"constructor"`, `"prototype"` |
| **Dependency vulnerabilities** | Blindly updating lockfiles | Run `npm audit` and review package diffs |

## Sandboxing scripts with `--permission`

> **Key idea:** Pass **`--permission`** to lock down filesystem reads/writes, child processes, and workers unless explicitly allowed.

> **You might think:** The Node.js Permission Model is still experimental and requires `--experimental-permission`.
>
> **Actually:** The Permission Model graduated to **stable** in Node.js 24 LTS under **`--permission`** (with zero experimental warning), while `process.permission` is `undefined` when `--permission` is not enabled.

```javascript
// perm-demo.js
import fs from "node:fs";
import path from "node:path";

console.log("permission active:", Boolean(process.permission));
console.log("allowed read:", fs.readFileSync(path.join(import.meta.dirname, "public", "menu.txt"), "utf8").trim());

try {
  fs.readFileSync(path.join(import.meta.dirname, "secret.txt"), "utf8");
} catch (err) {
  console.log("blocked code:", err.code);
}
```

```bash
node --permission --allow-fs-read=./public --allow-fs-read=./perm-demo.js perm-demo.js
# permission active: true
# allowed read: menu-ok
# blocked code: ERR_ACCESS_DENIED
```

Notice that `--permission` restricts **all** filesystem reads by default—including your entry script—so grant `--allow-fs-read` to both your data folder and entry script. Check active capabilities programmatically with `process.permission?.has("fs.write", "/app/logs")`.

## Try it

Create `public/menu.txt`, `secret.txt`, and `perm-demo.js` in a throwaway folder and run `node --permission --allow-fs-read=./public --allow-fs-read=./perm-demo.js perm-demo.js` to observe `ERR_ACCESS_DENIED` on `secret.txt`.

## Common mistakes

- **Passing `--experimental-permission` in Node.js 24 docs/scripts:** use the stable `--permission` flag directly.
- **Using plain `{}` objects as user-keyed dictionaries:** `counts[userDrink]` collides with `"toString"` or `"__proto__"` unless you use `new Map()` or `Object.hasOwn()`.
- **Treating `--permission` as a substitute for OS containers:** Node's permission model is defense-in-depth; also run production services as a non-root OS user inside Docker.

## Recap

- Prevent **ReDoS** by capping input sizes and avoiding nested regex quantifiers like `(a+)+`.
- Prevent **prototype pollution** by storing user-supplied keys in `Map` or `Object.create(null)`.
- Lock down filesystem, child process, and worker capabilities in Node.js 24 using `--permission` with explicit `--allow-fs-read` / `--allow-fs-write` paths.

**Next:** handle production `SIGTERM` shutdowns cleanly and package your app in a lean Docker image.
