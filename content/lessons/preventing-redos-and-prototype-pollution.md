---
slug: preventing-redos-and-prototype-pollution
title: "Preventing ReDoS and Prototype Pollution"
topic: testing-tooling-production
kind: pitfall
summary: "Guard against catastrophic regex backtracking (ReDoS) and malicious object prototype pollution attacks in production."
tags: [security, redos, prototype-pollution, hardening]
related: [node-permission-model, environment-config-and-node-env, containerizing-node-with-docker]
---
> **In one line:** Protect Node servers from catastrophic regex backtracking and object prototype pollution attacks.

## The idea

Two application-level security vulnerabilities account for numerous security advisories in Node backends:

1. **ReDoS (Regular Expression Denial of Service)**:
   - Occurs when a regular expression contains nested quantifiers or overlapping alternation (e.g. `/(a+)+$/`).
   - When given an evil input string (like `"aaaaaaaaaaaaaaaaaaaaaaaa!"`), the regex engine explores millions of permutations (exponential backtracking).
   - The single main thread freezes at 100% CPU for minutes or hours, crashing the server for all users!
2. **Prototype Pollution**:
   - Occurs when an application recursively merges or parses untrusted JSON into an object without checking for special keys like `__proto__` or `constructor`.
   - An attacker can inject properties into `Object.prototype`, corrupting every object in the entire Node process.

| Vulnerability | Attack Vector | Mitigation |
|---|---|---|
| **ReDoS** | Input string causes exponential regex backtracking | Use linear regex engines or test with `safe-regex` |
| **Prototype Pollution** | Untrusted JSON merges into `__proto__` | Use `Object.create(null)` or validate keys |

## See it

Securing recursive object merges against prototype pollution:

```javascript
// security-hardening.js
// VULNERABLE merge function
function unsafeMerge(target, source) {
  for (const key in source) {
    target[key] = source[key]; // Dangerous! Allows __proto__ injection
  }
}

// SAFE merge function
function safeMerge(target, source) {
  for (const key of Object.keys(source)) {
    // Block dangerous prototype keys!
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      continue;
    }
    if (typeof source[key] === 'object' && source[key] !== null) {
      target[key] = safeMerge(target[key] || {}, source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}
```

## Go deeper

To eliminate prototype pollution completely for internal dictionary lookup objects, create objects without any prototype inheritance:
```javascript
const cleanLookup = Object.create(null);
// cleanLookup has NO prototype; __proto__ has no special meaning!
```
Additionally, running `node --disable-proto=delete` disables the dangerous mutable `Object.prototype.__proto__` accessor across the entire runtime.

## Watch out

- Avoid regular expressions with nested quantifiers like `/(a+)+$/` or `/(x|y+)+$/`.
- Regularly run `npm audit` to detect dependencies with known prototype pollution CVEs.

## Remember

- ReDoS freezes Node's single thread through catastrophic regular expression backtracking.
- Prototype pollution allows attackers to inject malicious properties into `Object.prototype`.
- Guard merges against `__proto__` and use `Object.create(null)` for dictionary maps.
