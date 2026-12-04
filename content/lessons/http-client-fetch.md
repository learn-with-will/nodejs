---
slug: http-client-fetch
title: "Making HTTP requests with built-in fetch"
topic: http-basics
kind: task
summary: "Call external APIs using Node.js's built-in global fetch(), send JSON POST payloads, check res.ok, and enforce timeouts."
goal: "Send GET and POST JSON requests with built-in fetch(), check response status with res.ok, and set timeouts with AbortSignal.timeout()."
requires: [http-routing-and-json]
aliases: []
api: ["fetch()", "res.ok", "AbortSignal.timeout"]
tags: [fetch, http, client, api]
related: [http-routing-and-json, concurrent-promises-and-errors, project-cafe-http-api]
---
## Why you need it

> **Key idea:** Node.js 24 includes global **`fetch()`** out of the box—no `node-fetch` or `axios` install required for everyday HTTP calls.

Corner Café's backend often acts as an HTTP client too: checking supplier bean prices, calling a payment gateway, or testing its own endpoints from a script.

Knowing `fetch()`'s two-step response model and timeout safeguards prevents silent HTTP `404`/`500` bugs and hanging requests.

## Making `GET` and `POST` JSON requests

> **Key idea:** `await fetch(url)` resolves as soon as headers arrive; call `await res.json()` (or `res.text()`) to read the body.

```javascript
// fetch-demo.js
const response = await fetch("http://127.0.0.1:3000/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ drink: "Oat Latte", qty: 2 }),
  signal: AbortSignal.timeout(3000),
});

if (!response.ok) {
  throw new Error(`Request failed: HTTP ${response.status}`);
}

const order = await response.json();
console.log("Created order:", order);
```

Notice how setting `signal: AbortSignal.timeout(3000)` aborts the call automatically if the remote server stalls for more than 3 seconds.

## Checking `res.ok` on HTTP errors

> **You might think:** Calling `await fetch("http://.../missing")` throws an error automatically when the server responds with `404` or `500`.
>
> **Actually:** `fetch()` only rejects on network failures or timeouts; HTTP `404` and `500` responses **resolve normally** with `res.ok === false`.

| Response outcome | `fetch()` Promise | `res.ok` | How to handle |
|---|---|---|---|
| `200`–`299` status | Fulfills | `true` | Parse `await res.json()` |
| `404` or `500` status | Fulfills | `false` | Check `if (!res.ok)` and throw or handle |
| DNS / connection refused / timeout | Rejects | — | Catch in `try / catch` |

## Try it

Use `node -e` with `fetch()` against a built-in temporary local server or inspect `AbortSignal.timeout`:

```bash
node -e "import('node:http').then(async ({default:h})=>{const s=h.createServer((_,r)=>r.end('ok')).listen(0); const r=await fetch('http://127.0.0.1:'+s.address().port); console.log(r.status, r.ok, await r.text()); s.close();})"
```

Confirm Node prints `200 true ok`.

## Common mistakes

- **Skipping `if (!res.ok)`:** trying to call `res.json()` on an HTML `500` error page throws a confusing `SyntaxError` instead of reporting status `500`.
- **Forgetting `JSON.stringify()` on `body`:** passing a plain JS object sends `"[object Object]"` instead of JSON text.
- **Calling `fetch()` without a timeout:** a hung upstream API can keep an endpoint open indefinitely unless you pass `AbortSignal.timeout()`.

## Recap

- Node.js includes global `fetch()` natively, matching browser syntax.
- `fetch()` does not reject on `404` or `500`; always check `if (!res.ok)` before parsing the body.
- Pass `headers: { "Content-Type": "application/json" }` and `JSON.stringify()` when posting JSON.
- Always pass `signal: AbortSignal.timeout(ms)` for outbound requests in backend code.

**Next:** finish Track 1 by combining `node:http` and `fetch()` in the **Corner Café HTTP order API** project.
