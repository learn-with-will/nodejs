# Node.js Course Outline (Guided, Noun-Based Topics)

Target: **Node.js 24 LTS** (verified on `v24.22.1`, npm `11.19.1`, Express 5). Running example: **Corner Café**.

**Totals:** 3 tracks, 18 chapters, 50 lessons (33 `task`, 10 `concept`, 5 `build`, 2 `troubleshoot`). Absorbs all 105 old bite slugs (8 kept primary: `what-is-nodejs`, `es-modules-in-node`, `creating-an-http-server`, `parsing-cli-flags-with-parseargs`, `creating-executable-cli-binaries`, `test-mocking-and-timers`, `sharedarraybuffer-and-atomics`, `debugging-with-node-inspector`; 97 aliases) and remaps all 21 legacy entries.

## Track 1: Foundations (`foundations`, beginner)

### 1. Node.js and your setup (`getting-started`)
_What Node.js is, how V8 and libuv run your code, and how to install LTS releases, use the REPL, and run scripts._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 1.1 | What Node.js is | `what-is-nodejs` | concept | `what-is-nodejs`, `v8-javascript-engine`, `node-core-architecture`, `node-vs-browser-runtimes`, `single-threaded-architecture` |
| 1.2 | Installing Node.js, LTS and the REPL | `node-setup-and-repl` | task | `lts-vs-current-releases`, `the-node-repl` |
| 1.3 | Running scripts and native TypeScript | `running-scripts` | task | `running-node-scripts` |

### 2. Modules and packages (`modules-and-packages`)
_Organize code with ES Modules, understand CommonJS interop, and manage dependencies and scripts in package.json._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 2.1 | ES Modules in Node.js | `es-modules-in-node` | task | `es-modules-in-node`, `package-json-type-module` |
| 2.2 | CommonJS and module interoperability | `commonjs-and-interop` | concept | `commonjs-modules`, `commonjs-esm-interop` |
| 2.3 | package.json and npm dependencies | `package-json-and-npm` | task | `npm-init-and-package-json`, `dependencies-vs-dev-dependencies`, `semantic-versioning-rules` |
| 2.4 | Lockfiles, scripts and npx | `npm-scripts-and-lockfiles` | task | `package-lock-and-npm-ci`, `npm-scripts-automation`, `running-tools-with-npx` |

### 3. Globals, process and environment (`process-and-environment`)
_Use globalThis, module paths, OS metrics, environment files, CLI arguments, stdio streams, exit codes, and signals._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 3.1 | globalThis, paths and OS info | `globals-and-os` | concept | `the-globalthis-scope`, `dirname-and-filename-resolution`, `querying-os-information` |
| 3.2 | Environment variables and CLI arguments | `env-and-cli-args` | task | `reading-environment-variables`, `command-line-arguments-argv`, `environment-config-and-node-env` |
| 3.3 | Standard I/O, exit codes and signals | `stdio-and-exit-codes` | task | `standard-io-streams`, `process-exit-codes`, `process-events-and-signals` |
| 3.4 | Project: Corner Café order receipt CLI | `project-cafe-receipt-cli` | build | *(new)* |

### 4. Files and paths (`files-and-paths`)
_Build cross-platform paths with node:path, read and write files with fs/promises, and manage directories and file watchers._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 4.1 | Cross-platform paths with node:path | `paths-and-normalization` | task | `path-join-vs-resolve`, `cross-platform-path-normalization` |
| 4.2 | Reading and writing files with fs/promises | `reading-and-writing-files` | task | `reading-files-with-promises`, `writing-and-appending-files`, `synchronous-vs-async-fs` |
| 4.3 | Directories, file handles and watching | `directories-and-watching` | task | `directory-operations-mkdir-readdir`, `checking-file-existence`, `filehandle-and-descriptors`, `watching-files-with-fs-watch` |
| 4.4 | Project: Corner Café menu and sales ledger | `project-cafe-ledger` | build | *(new)* |

### 5. Asynchronous JavaScript in Node.js (`async-fundamentals`)
_Use async/await and Promises cleanly, bridge legacy callbacks, run concurrent tasks, and prevent unhandled rejections._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 5.1 | Promises, async/await and callbacks | `async-and-promises` | concept | `error-first-callbacks`, `promises-and-async-await`, `util-promisify-bridge` |
| 5.2 | Concurrent promises, timeouts and rejections | `concurrent-promises-and-errors` | task | `concurrent-promises-all-settled`, `unhandled-promise-rejections` |

### 6. Your first HTTP server and fetch client (`http-basics`)
_Serve HTTP JSON APIs with node:http, parse URLs and request bodies, call external services with fetch, and build an API._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 6.1 | Creating an HTTP server with node:http | `creating-an-http-server` | task | `creating-an-http-server`, `reading-request-method-and-url`, `writing-http-headers-and-status`, `http-server-cleanup-and-close` |
| 6.2 | URLs, request bodies and JSON routing | `http-routing-and-json` | task | `parsing-url-and-query-strings`, `reading-request-body-chunks`, `serving-json-responses`, `routing-without-frameworks` |
| 6.3 | Making HTTP requests with built-in fetch | `http-client-fetch` | task | *(new)* |
| 6.4 | Project: Corner Café HTTP order API | `project-cafe-http-api` | build | *(new)* |

## Track 2: Building real backends (`real-backends`, intermediate)

### 7. The event loop and non-blocking I/O (`event-loop`)
_Trace libuv event loop phases, microtask vs timer ordering, and diagnose and fix a blocked event loop._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 7.1 | Event loop phases and libuv | `event-loop-and-libuv` | concept | `event-loop-phases-overview`, `libuv-thread-pool` |
| 7.2 | Microtasks, nextTick and setImmediate | `microtasks-and-timers` | concept | `microtasks-nexttick-vs-promisemicrotask`, `setimmediate-vs-settimeout` |
| 7.3 | Diagnosing a blocked event loop | `fixing-blocked-event-loop` | troubleshoot | `blocking-the-event-loop-pitfall` |

### 8. Events and EventEmitter (`events`)
_Emit and listen to domain events, handle error events safely, clean up listeners, and iterate events asynchronously._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 8.1 | EventEmitter fundamentals and custom emitters | `eventemitter-basics` | task | `eventemitter-fundamentals`, `listening-with-on-and-once`, `emitting-custom-events`, `inheriting-from-eventemitter` |
| 8.2 | Error events, cleanup and async iteration | `eventemitter-errors-and-cleanup` | task | `handling-the-error-event`, `removing-listeners-and-cleanup`, `preventing-memory-leaks-maxlisteners`, `async-iteration-with-events-on` |

### 9. Buffers and binary data (`buffers`)
_Allocate Buffers safely, convert character encodings, slice without corrupting memory, and work with Uint8Array._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 9.1 | Creating buffers and character encodings | `buffers-and-encodings` | concept | `buffer-alloc-vs-allocunsafe`, `buffer-from-strings-and-arrays`, `character-encodings-utf8-hex-base64`, `buffer-byte-length-vs-string-length` |
| 9.2 | Decoding, concatenating, slicing and TypedArrays | `buffer-operations` | task | `buffer-to-string-decoding`, `combining-buffers-with-concat`, `slicing-vs-copying-buffers`, `typedarrays-and-uint8array-interop` |

### 10. Streams and pipelines (`streams`)
_Process large data without loading it into memory using streams, backpressure, pipeline, async iteration, and transforms._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 10.1 | Readable, Writable and backpressure | `readable-writable-backpressure` | concept | `readable-streams-and-data-event`, `writable-streams-and-end`, `understanding-backpressure` |
| 10.2 | Safe streaming with pipeline and async iteration | `streams-pipeline-and-iteration` | task | `safe-streaming-with-pipeline`, `pipe-vs-pipeline-cleanup`, `streaming-file-copies`, `async-iteration-over-readable-streams` |
| 10.3 | Transform streams | `transform-streams` | task | `creating-transform-streams` |

### 11. Building REST APIs with Express 5 (`express-apis`)
_Structure Express 5 routes, middleware chains, JSON body parsing, modular routers, and centralized async error handlers._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 11.1 | Express 5 setup and routing | `express-setup-and-routing` | task | `express-app-setup`, `express-routing-and-verbs`, `route-params-and-query-strings` |
| 11.2 | Middleware pipelines and JSON bodies | `express-middleware-and-json` | task | `middleware-pipeline-and-next`, `parsing-json-bodies-in-express` |
| 11.3 | Modular routers and error handling | `express-routers-and-errors` | task | `modular-routes-with-express-router`, `centralized-error-handling-middleware`, `express-async-error-handling` |

### 12. Data persistence and cryptography (`data-and-crypto`)
_Store relational data with node:sqlite, hash passwords and verify webhooks with node:crypto, and build a persistent API._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 12.1 | Built-in SQLite with node:sqlite | `node-sqlite` | task | *(new)* |
| 12.2 | Hashing, passwords and tokens with node:crypto | `node-crypto` | task | *(new)* |
| 12.3 | Project: Corner Café Express 5 and SQLite API | `project-cafe-express-api` | build | *(new)* |

### 13. Building CLI tools (`cli-tools`)
_Parse command-line options with util.parseArgs and package cross-platform executable CLI binaries._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 13.1 | Parsing CLI flags with util.parseArgs | `parsing-cli-flags-with-parseargs` | task | `parsing-cli-flags-with-parseargs` |
| 13.2 | Executable CLI binaries | `creating-executable-cli-binaries` | task | `creating-executable-cli-binaries` |

### 14. Testing with node:test (`testing`)
_Write unit and integration tests using node:test, strict assertions, function mocks, and fake timers._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 14.1 | Writing tests with node:test and node:assert | `node-test-and-assert` | task | `testing-with-node-test-runner`, `assertions-with-node-assert` |
| 14.2 | Mocking, fake timers and HTTP testing | `test-mocking-and-timers` | task | `test-mocking-and-timers` |

## Track 3: Production Node.js (`production`, advanced)

### 15. Worker threads and shared memory (`worker-threads`)
_Offload heavy CPU work onto Worker Threads and coordinate shared binary memory safely with Atomics._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 15.1 | Worker Threads and message passing | `worker-threads-basics` | task | `worker-threads-for-cpu-tasks`, `worker-thread-message-passing` |
| 15.2 | SharedArrayBuffer and Atomics | `sharedarraybuffer-and-atomics` | concept | `sharedarraybuffer-and-atomics` |

### 16. Child processes (`child-processes`)
_Spawn streaming external commands safely without shell injection, exchange IPC messages with forks, and manage lifecycles._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 16.1 | Spawning and executing external commands | `spawning-child-processes` | task | `child-process-spawn-streaming`, `child-process-exec-vs-execfile`, `command-injection-risks-in-exec` |
| 16.2 | Process IPC and lifecycle management | `child-process-ipc-and-lifecycle` | task | `forking-node-processes-with-ipc`, `managing-child-process-lifecycles` |

### 17. Diagnostics, debugging and tracing (`diagnostics-and-debugging`)
_Measure timing with perf_hooks, carry request context across async boundaries with AsyncLocalStorage, and inspect live apps._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 17.1 | Performance hooks and AsyncLocalStorage | `perf-hooks-and-async-context` | task | `measuring-performance-with-perf-hooks` |
| 17.2 | Debugging with the Node Inspector | `debugging-with-node-inspector` | troubleshoot | `debugging-with-node-inspector` |

### 18. Security and production deployment (`security-and-deployment`)
_Prevent ReDoS and prototype pollution, lock down scripts with --permission, shut down cleanly, and ship in Docker._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 18.1 | Security hardening and the Permission Model | `security-and-permissions` | task | `preventing-redos-and-prototype-pollution`, `node-permission-model` |
| 18.2 | Graceful shutdown and Docker containers | `graceful-shutdown-and-docker` | task | `graceful-shutdown-patterns`, `containerizing-node-with-docker` |
| 18.3 | Project: Corner Café production order service | `project-cafe-production-service` | build | *(new)* |
