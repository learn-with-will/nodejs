---
id: lesson-19
slug: security-best-practices
title: Security Best Practices
level: advanced
order: 19
duration: 35
tags:
  - security
  - secrets
  - npm-audit
  - validation
  - permissions
---

# Learning Objectives

By the end of this lesson you will be able to:

- Keep **secrets** out of source code and configuration.
- **Validate** input and prevent **injection** (SQL, command, path traversal).
- Audit and manage **dependency** risk with `npm audit` and lockfiles.
- Avoid dangerous APIs (`eval`) and denial-of-service pitfalls (ReDoS, unbounded input).
- Restrict a process with Node's opt-in **Permission Model**.

# Why This Concept Exists

A Node service often sits on the public internet, runs untrusted input, and pulls in
hundreds of third-party packages. Each is an attack surface. Security isn't a feature you
add at the end — it's a set of habits applied throughout. This lesson collects the ones
that prevent the most common, most damaging classes of vulnerability.

# Concept Explanation

## Protect secrets

Never hard-code API keys, passwords, or tokens in source. Read them from **environment
variables** (or a secrets manager), keep them in a `.env` file that is **git-ignored**, and
rotate anything that leaks:

```javascript
const apiKey = process.env.API_KEY;
if (!apiKey) throw new Error('API_KEY is not set');
```

## Validate and sanitize input

Treat **all external input** — request bodies, query strings, headers, file names,
environment values — as hostile until validated. Check types, lengths, and formats, and
reject anything unexpected. Use a schema validator (e.g. `zod`, `ajv`) for structured data
rather than ad-hoc checks.

## Prevent injection

- **SQL injection** — never build queries by string concatenation. Use **parameterized
  queries / prepared statements** so input can't change the query's structure:

  ```javascript
  // Good: the driver escapes `email` safely
  db.query('SELECT * FROM users WHERE email = $1', [email]);
  ```

- **Command injection** — don't pass untrusted input to `exec` (which uses a shell). Use
  `execFile`/`spawn` with an **arguments array** (see the child-processes lesson).

- **Path traversal** — an input like `../../etc/passwd` can escape your intended folder.
  Normalize and confirm the resolved path stays within a base directory:

  ```javascript
  import path from 'node:path';
  const base = path.resolve('uploads');
  const target = path.resolve(base, userProvidedName);
  if (!target.startsWith(base + path.sep)) throw new Error('Invalid path');
  ```

## Avoid dangerous APIs

Never run untrusted input through **`eval`**, **`new Function`**, or the `vm` module as if
it were safe — they execute arbitrary code. There is almost always a safer, specific
alternative (e.g. `JSON.parse` for data).

## Manage dependency risk

Most of your code is other people's code. Reduce the risk:

- **Run `npm audit`** to surface known vulnerabilities; fix with `npm audit fix` or manual
  upgrades.
- **Keep dependencies updated** and **commit `package-lock.json`** so installs are exact.
- **Minimize dependencies** — every one is a liability. Vet packages before adding them and
  watch for **typosquatting** (lookalike names) and other **supply-chain** attacks.

## Denial-of-service pitfalls

- **Bound input size** — reject oversized request bodies and uploads.
- **Beware ReDoS** — a pathological regex on attacker-controlled input can hang the event
  loop (catastrophic backtracking). Keep regexes simple and cap input length.
- **Add timeouts and rate limits** to network calls and endpoints.

## Sensible HTTP hygiene

- Serve over **HTTPS/TLS**; set **security headers** (in Express, the `helmet` middleware).
- Configure **CORS** deliberately, and set cookies `httpOnly`, `secure`, and `sameSite`.
- **Never leak stack traces or internal details** to clients — log them server-side and
  return a generic error.

## Run with least privilege

Don't run your app as **root**. Use a non-privileged user (and a non-root user in
containers). Node also ships an **opt-in Permission Model**: starting the process with
**`--permission`** denies access by default, and you grant only what's needed with flags
like `--allow-fs-read`, `--allow-fs-write`, and `--allow-child-process`:

```bash
node --permission --allow-fs-read=./data app.js
```

(The Permission Model began as experimental; consult the docs for your Node version's exact
flags and status.) Finally, **keep Node itself updated** — run a current **LTS** release to
receive security fixes.

# Key Terminology

| Term | Meaning |
| --- | --- |
| **secret** | A credential (key, token, password) that must not be exposed. |
| **injection** | Attacker input that alters a query/command/path. |
| **parameterized query** | A query where input is bound as data, not code. |
| **`npm audit`** | Reports known vulnerabilities in your dependencies. |
| **ReDoS** | Regular-expression denial of service via catastrophic backtracking. |
| **Permission Model** | Node's opt-in system (`--permission`) to restrict process capabilities. |

# Common Mistakes

- **Hard-coding secrets** or committing `.env` files.
- **Trusting input** — using it directly in queries, commands, or file paths.
- **Concatenating SQL** instead of using parameterized queries.
- **Passing user input to `exec`** or `eval`.
- **Ignoring `npm audit`** and running outdated, vulnerable dependencies.
- **Returning stack traces to users**, leaking internals.

# Best Practices

- **Keep secrets in env/secret managers**, git-ignore `.env`, and rotate on exposure.
- **Validate every external input** with a schema; reject the unexpected.
- **Use parameterized queries** and `execFile`/`spawn` arrays to defeat injection.
- **Audit and minimize dependencies**; commit the lockfile; keep them and Node updated.
- **Bound input, add timeouts/rate limits**, and never expose internal errors.
- **Run as non-root** and consider the **Permission Model** for least privilege.

# Summary

- Keep **secrets** out of code (env vars / managers, git-ignored `.env`).
- **Validate input** and prevent **injection** with parameterized queries, `execFile`/`spawn`
  arrays, and path checks.
- Avoid **`eval`** and DoS pitfalls (**ReDoS**, unbounded input).
- Manage **dependency risk** with `npm audit`, lockfiles, minimal vetted packages, and
  updates.
- Practice HTTP hygiene, **run as non-root**, use the **Permission Model**, and stay on a
  current **LTS**.

# Flash Cards

- **Q:** Where should secrets like API keys live? **A:** In environment variables or a secrets manager — never hard-coded; keep `.env` out of version control.
- **Q:** How do you stop SQL injection? **A:** Use parameterized queries / prepared statements so input is bound as data, not concatenated into the SQL.
- **Q:** Which command reports known vulnerabilities in your dependencies? **A:** `npm audit` (fix with `npm audit fix` or upgrades).
- **Q:** What is ReDoS? **A:** Regular-expression denial of service — a pathological regex on attacker input causes catastrophic backtracking that blocks the event loop.
- **Q:** What does Node's `--permission` flag do? **A:** Enables the opt-in Permission Model, denying access by default so you must grant fs/child-process/worker capabilities explicitly.

# Exercises

1. **Easy.** Refactor a script that hard-codes a token to read it from `process.env`,
   throwing a clear error if it's missing. Add `.env` to `.gitignore`.
2. **Medium.** Write a `safeJoin(base, name)` helper that resolves a user-supplied file name
   under a base directory and throws on path traversal. Test it with `../../etc/passwd`.
3. **Challenging.** Run `npm audit` on a project, interpret the report, and resolve at least
   one finding. Then start a script with `--permission` and the minimal `--allow-fs-read`
   needed, and confirm that an un-permitted file access is denied.

# Further Reading

- Node.js — Security best practices: https://nodejs.org/en/learn/getting-started/security-best-practices
- Node.js API — Permission Model: https://nodejs.org/api/permissions.html
- npm Docs — `npm audit`: https://docs.npmjs.com/cli/v10/commands/npm-audit
- OWASP — Top Ten: https://owasp.org/www-project-top-ten/
- OWASP — Node.js Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html
