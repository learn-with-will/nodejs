---
slug: creating-an-http-server
title: "Creating an HTTP Server with node:http"
topic: http-networking
kind: api
summary: "Instantiate and start an HTTP server using http.createServer() to receive incoming requests and return responses."
tags: [http, server, networking, web]
related: [reading-request-method-and-url, writing-http-headers-and-status, serving-json-responses]
---
> **In one line:** The node:http module lets you build high-performance web servers directly without external dependencies.

## The idea

Node was originally designed to build fast, scalable network applications. Its built-in **`node:http`** module provides low-level abstractions for handling HTTP network transactions.

You create an HTTP server using the **`http.createServer()`** factory method. It accepts a request handler callback that receives two arguments on every incoming client connection:
1. **`req` (`http.IncomingMessage`)**: A **Readable stream** representing the client's incoming HTTP request (headers, method, URL, and body stream).
2. **`res` (`http.ServerResponse`)**: A **Writable stream** used to send headers, status codes, and response body chunks back to the client.

| Server Method | Purpose |
|---|---|
| `createServer(handler)` | Creates and returns a new `http.Server` instance |
| `server.listen(port, host, cb)` | Binds the server to an IP address and TCP port to start accepting traffic |
| `server.close(cb)` | Stops accepting new connections and shuts down gracefully |

## See it

A minimal, working HTTP server in pure Node.js:

```javascript
// server.js
import http from 'node:http';

const PORT = 3000;

// Instantiate the server
const server = http.createServer((req, res) => {
  // Set response headers and status
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  
  // Write response body and finish the request
  res.end('Hello from native Node.js HTTP server!');
});

// Start listening on port 3000
server.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}/`);
});
```

Testing the server from your terminal with curl:

```bash
curl -i http://localhost:3000/
# HTTP/1.1 200 OK
# Content-Type: text/plain; charset=utf-8
# Date: Sun, 15 Nov 2026 12:00:00 GMT
# Connection: keep-alive
#
# Hello from native Node.js HTTP server!
```

## Go deeper

Under the hood, `http.Server` extends `net.Server` (which handles raw TCP sockets). When a TCP connection arrives, Node uses **`llhttp`** (a fast C-based HTTP parser) to parse the raw HTTP/1.1 protocol wire format into structured JavaScript objects (`req` and `res`), passing them to your callback.

## Watch out

- Forgetting to call `res.end()` leaves the client's browser or curl command hanging open forever waiting for the response to finish.
- Attempting to listen on privileged ports below 1024 (like port 80 or 443) requires root or administrator privileges on POSIX systems.

## Remember

- Create HTTP servers using `http.createServer((req, res) => ...)`.
- `req` is an IncomingMessage Readable stream; `res` is a ServerResponse Writable stream.
- Always call `res.end()` to finalize the HTTP response and close the wire connection.
