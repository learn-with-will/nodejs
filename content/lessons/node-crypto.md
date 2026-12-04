---
slug: node-crypto
title: "Hashing, passwords and tokens with node:crypto"
topic: data-and-crypto
kind: task
summary: "Generate unpredictable IDs, compute SHA-256 digests, verify HMAC webhooks in constant time, and hash passwords with scrypt."
goal: "Use node:crypto to generate UUIDs, hash data with SHA-256, verify HMAC signatures with timingSafeEqual, and derive password hashes with scrypt."
requires: [node-sqlite]
aliases: []
api: ["randomUUID()", "createHmac()", "timingSafeEqual()"]
tags: [crypto, security, hmac, hashing]
related: [node-sqlite, project-cafe-express-api, security-and-permissions]
---
## Why you need it

> **Key idea:** **`node:crypto`** handles random tokens, data integrity digests, webhook verification, and password hashing using audited OS cryptographic primitives.

Corner Café needs unique order IDs, tamper-proof webhook signatures from its payment provider, and safe password storage for baristas. Using `Math.random()` for tokens or plain SHA-256 for passwords creates serious security holes.

Node.js's built-in `node:crypto` module gives you everything you need with zero external packages.

## Random IDs, SHA-256 hashes, and HMAC webhooks

> **Key idea:** Use **`randomUUID()`** for IDs, **`createHash("sha256")`** for checksums, and **`createHmac()` + `timingSafeEqual()`** for secret-keyed signatures.

> **HMAC:** Hash-based Message Authentication Code—a cryptographic signature created from a message plus a shared secret key so receivers can verify authenticity.

```javascript
// crypto-demo.js
import { createHash, createHmac, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const id = randomUUID();
const sha = createHash("sha256").update("Espresso:300").digest("hex");

const payload = JSON.stringify({ event: "order.paid", totalCents: 950 });
const sig = createHmac("sha256", "cafe-webhook-secret").update(payload).digest("hex");
const expected = createHmac("sha256", "cafe-webhook-secret").update(payload).digest("hex");
const valid = timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(expected, "hex"));

const salt = randomBytes(16).toString("hex");
const key = (await scryptAsync("barista-pass", salt, 32)).toString("hex");

console.log({ hasUuid: id.length === 36, shaPrefix: sha.slice(0, 12), valid, hashLen: key.length });
```

**Result:**

```text
{ hasUuid: true, shaPrefix: 'c068bf8de515', valid: true, hashLen: 64 }
```

Always compare secret signatures with `timingSafeEqual()` (on equal-length Buffers) instead of `===`. Plain `===` stops at the first mismatching character, leaking timing clues to attackers.

## Hashing passwords with `scrypt`

> **You might think:** `createHash("sha256").update(password).digest("hex")` is strong enough for storing user passwords.
>
> **Actually:** SHA-256 runs billions of times per second on modern GPUs; passwords must use a slow, salted key-derivation function like async **`crypto.scrypt()`** paired with a per-user `randomBytes(16)` salt.

## Try it

Run `crypto-demo.js` and verify `valid` prints `true`, then modify one character in `payload` before computing `expected` to confirm `timingSafeEqual()` returns `false`.

## Common mistakes

- **Using `Math.random()` for API keys or session tokens:** `Math.random()` is predictable; always use `randomUUID()` or `randomBytes()`.
- **Passing unequal-length Buffers to `timingSafeEqual()`:** `timingSafeEqual()` throws `RangeError` if byte lengths differ, so check `a.length === b.length` first.
- **Reusing a single `createHash()` instance across calls:** `.digest()` finalizes the hash; create a fresh `createHash("sha256")` for each input.

## Recap

- Use `randomUUID()` and `randomBytes()` for unpredictable tokens and salts.
- Compute file/data checksums with `createHash("sha256")` and authenticate webhooks with `createHmac()` plus `timingSafeEqual()`.
- Store passwords using async `scrypt` with a unique random salt per user so hashing stays off the main thread and resistant to brute force.

**Next:** combine Express 5, `node:sqlite`, and `node:crypto` in the **Corner Café Express 5 and SQLite API** project.
