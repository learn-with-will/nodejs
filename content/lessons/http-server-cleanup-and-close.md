---
slug: http-server-cleanup-and-close
title: "Server Shutdown & Connection Cleanup"
topic: http-networking
kind: technique
summary: "Gracefully shut down HTTP servers using server.close() and server.closeAllConnections() during application termination."
tags: [http, shutdown, graceful, lifecycle]
related: [creating-an-http-server, routing-without-frameworks, writing-http-headers-and-status]
---
> **In one line:** Gracefully shut down HTTP servers by stopping new connections and closing in-flight sockets with server.close().

## The idea

When deploying a new version of your application in Kubernetes, Docker, or PM2, the orchestrator sends a `SIGTERM` termination signal.

If your process exits immediately (`process.exit(0)`):
- All active client requests are violently cut off mid-flight.
- Users experience broken downloads, half-finished payments, and 502 Bad Gateway errors.

To shut down gracefully, invoke **`server.close(callback)`**:
1. The server stops accepting **new** incoming network connections.
2. The server keeps existing sockets alive until currently executing requests finish.
3. Once all active requests have completed, the callback fires, allowing you to exit cleanly.

| Server Method | What it does | Introduced in |
|---|---|---|
| `server.close(cb)` | Rejects new connections; waits for existing requests to finish | Node 0.1 |
| `server.closeIdleConnections()` | Closes inactive Keep-Alive sockets waiting for new requests | Node 18.2 |
| `server.closeAllConnections()` | Forcefully terminates all active and idle sockets immediately | Node 18.2 |

## See it

Implementing a production-grade graceful shutdown handler:

```javascript
// shutdown-demo.js
import http from 'node:http';

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' }).end('Operational');
});

server.listen(3000);

process.on('SIGTERM', () => {
  console.log('Initiating graceful shutdown...');
  server.close((err) => {
    if (err) process.exit(1);
    console.log('Closed all connections cleanly.');
    process.exit(0);
  });
  server.closeIdleConnections();
  setTimeout(() => {
    server.closeAllConnections();
    process.exit(1);
  }, 10000).unref();
});
```

## Go deeper

Why is `server.closeIdleConnections()` necessary?
Modern HTTP clients (browsers, mobile apps, load balancers) maintain persistent **Keep-Alive** TCP connections. Even if no request is currently active, the socket remains open waiting for future requests. If you only call `server.close()`, idle sockets keep the server open until the client socket timeout expires (often minutes). Calling `server.closeIdleConnections()` closes idle sockets immediately while allowing in-flight requests to complete.

## Watch out

- Always configure a safety timeout (e.g. 10–30 seconds); a stuck client request should not block deployment indefinitely.
- Use `.unref()` on the safety timeout so it does not keep the event loop alive if the server closes early.

## Remember

- Call `server.close(cb)` to reject new connections while finishing active requests.
- Use `server.closeIdleConnections()` to drop persistent Keep-Alive sockets immediately.
- Enforce a safety timeout to terminate stubborn connections if requests hang.
