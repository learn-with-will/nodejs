---
slug: reading-request-body-chunks
title: "Reading Request Body Chunks"
topic: http-networking
kind: technique
summary: "IncomingMessage is a Readable stream; collect incoming payload chunks on 'data' events and assemble them on 'end'."
tags: [http, request-body, streams, payloads]
related: [creating-an-http-server, serving-json-responses, parsing-url-and-query-strings]
---
> **In one line:** Because req is a Readable stream, collect POST and PUT request bodies chunk by chunk using stream events.

## The idea

Unlike web frameworks (like Express with `body-parser`), Node's native HTTP server does **not** automatically parse incoming request bodies into a `req.body` object.

Because clients can upload gigabyte-sized files, `req` is delivered as a **`Readable` stream**. When a client sends a `POST` or `PUT` request, the payload arrives in multiple discrete chunks over the network.

To read the payload in native Node:
1. Listen for **`'data'`** events to collect incoming buffer chunks.
2. Listen for the **`'end'`** event when all chunks have finished arriving.
3. Concatenate the chunks with `Buffer.concat()` and parse the result (e.g. `JSON.parse`).

```flow
client-payload: Client POST Request | sends 20 KB JSON @primary
data-event: req.on('data') | collects chunks into array @blue
end-event: req.on('end') | Buffer.concat(chunks).toString() @green
client-payload -> data-event: incoming chunks
data-event -> end-event: stream closes
```

## See it

Collecting and parsing an incoming JSON request body:

```javascript
// body-reader.js
import http from 'node:http';

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/users') {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const user = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, user }));
      } catch {
        res.writeHead(400).end('Invalid JSON');
      }
    });
    return;
  }
  res.writeHead(404).end();
});

server.listen(3000);
```

## Go deeper

What happens if an attacker sends an endless stream of bytes to your endpoint?
If you store unlimited chunks in memory, your server will exhaust RAM and crash (Denial of Service). Professional servers enforce a **maximum payload limit**:
```javascript
let bytesReceived = 0;
req.on('data', (chunk) => {
  bytesReceived += chunk.length;
  if (bytesReceived > 1e6) { // 1 MB limit
    res.writeHead(413, { 'Content-Type': 'text/plain' }).end('Payload Too Large');
    req.destroy(); // Terminate incoming connection!
  }
});
```

## Watch out

- Never parse request bodies with `let body = ''; req.on('data', c => body += c)`; multi-byte Unicode characters will be corrupted.
- Always enforce a maximum payload size to protect against memory exhaustion attacks.

## Remember

- `req` is a Readable stream; collect incoming payload chunks on the `'data'` event.
- Assemble the payload inside the `'end'` event handler using `Buffer.concat()`.
- Always guard against Denial of Service by enforcing a maximum byte size threshold.
