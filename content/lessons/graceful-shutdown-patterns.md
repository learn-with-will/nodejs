---
slug: graceful-shutdown-patterns
title: "Graceful Shutdown on Termination Signals"
topic: testing-tooling-production
kind: pattern
summary: "Handle SIGTERM and SIGINT by stopping incoming requests, completing in-flight jobs, closing database pools, and exiting cleanly."
tags: [production, graceful-shutdown, sigterm, devops]
related: [containerizing-node-with-docker, environment-config-and-node-env, measuring-performance-with-perf-hooks]
---
> **In one line:** A graceful shutdown stops accepting new requests, finishes active jobs, closes database pools, and exits with code 0.

## The idea

In modern cloud environments (Kubernetes, AWS ECS, Google Cloud Run), containers are constantly replaced during deployments, auto-scaling, and node draining.

When an orchestrator stops a container:
1. It sends a **`SIGTERM`** signal to the process.
2. It waits for a grace period (typically 30 seconds).
3. If the process is still running after 30 seconds, it issues a forceful **`SIGKILL`** (exit code 137).

A proper **graceful shutdown sequence** guarantees zero dropped requests and zero corrupted transactions:

```tree
Graceful Shutdown Sequence
  1. Receive SIGTERM signal from Kubernetes @primary
  2. Stop accepting new HTTP requests (server.close()) @blue
  3. Close idle Keep-Alive connections (server.closeIdleConnections()) @blue
  4. Wait for in-flight database transactions to finish @blue
  5. Close database connection pools (db.end()) @green
  6. Exit cleanly with process.exit(0) @green
```

## See it

A production-ready graceful shutdown implementation:

```javascript
// shutdown-prod.js
import http from 'node:http';

const server = http.createServer((req, res) => res.end('Operational'));
server.listen(3000);

let stopping = false;
async function shutdown(sig) {
  if (stopping) return;
  stopping = true;
  setTimeout(() => process.exit(1), 10000).unref();
  try {
    await new Promise((resolve) => server.close(resolve));
    process.exit(0);
  } catch {
    process.exit(1);
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
```

## Go deeper

If your server receives incoming traffic while shutting down, return an `HTTP 503 Service Unavailable` with `Connection: close` on any requests that slipped through before load balancer routing tables updated:
```javascript
if (isShuttingDown) {
  res.writeHead(503, { Connection: 'close' }).end('Server shutting down');
  return;
}
```

When implementing graceful shutdowns, always log each shutdown phase clearly to stdout. Orchestrators and DevOps engineers monitoring deployment rollouts rely on structured shutdown logs to confirm that all worker queues drained cleanly and active client connections terminated without socket resets.

## Watch out

- Never forget to set an unreferenced safety timeout (`.unref()`); if a database query hangs, the process must not hang forever.
- Avoid placing asynchronous cleanup code inside the `'exit'` event handler; use `SIGTERM` / `SIGINT` listeners instead.

## Remember

- Listen for `SIGTERM` and `SIGINT` to trigger graceful application teardown.
- Stop accepting new traffic with `server.close()` and finish in-flight requests.
- Close database pools and external message queues before calling `process.exit(0)`.
