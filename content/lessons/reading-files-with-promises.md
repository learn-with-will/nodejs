---
slug: reading-files-with-promises
title: "Reading Files with node:fs/promises"
topic: file-system-paths
kind: api
summary: "Use fsPromises.readFile to read text or binary files asynchronously without blocking the event loop."
tags: [fs, promises, async, files]
related: [writing-and-appending-files, synchronous-vs-async-fs, filehandle-and-descriptors]
---
> **In one line:** fsPromises.readFile asynchronously reads an entire file into memory as a Buffer or string without blocking the event loop.

## The idea

Node provides three distinct APIs for interacting with the file system in the built-in `node:fs` module:
1. **Callback API**: The legacy error-first approach (`fs.readFile(path, cb)`).
2. **Synchronous API**: Blocks the thread until completion (`fs.readFileSync(path)`).
3. **Promise-based API**: Modern asynchronous Promises and async/await (`node:fs/promises`).

In modern applications, **`node:fs/promises`** is the standard. When you read a file, passing an encoding returns a decoded string; omitting the encoding returns raw binary bytes as a Node `Buffer`.

| Call Signature | Return Type | When to use |
|---|---|---|
| `readFile('data.txt', 'utf8')` | `Promise<string>` | Reading text, JSON, configuration, or templates |
| `readFile('image.png')` | `Promise<Buffer>` | Reading images, PDFs, binary payloads, or audio |
| `readFile('data.json', { encoding: 'utf8' })` | `Promise<string>` | Explicit options object syntax |

## See it

Reading a text file and parsing JSON with modern async/await:

```javascript
// read-demo.js
import { readFile } from 'node:fs/promises';

async function loadConfiguration() {
  try {
    const rawData = await readFile('./config.json', 'utf8');
    const config = JSON.parse(rawData);
    console.log('Database Host:', config.database.host);
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.error('File does not exist: config.json');
    } else {
      console.error('Failed to read config:', error.message);
    }
  }
}

await loadConfiguration();
```

## Go deeper

When `readFile` runs, Node hands the read request off to the **libuv thread pool**. The main thread is immediately free to serve other incoming HTTP requests. Once the operating system reads all file bytes from disk into memory, libuv places your callback onto the event loop's task queue.

When reading text files, always specify the character encoding (such as 'utf8'). If omitted, fs.promises.readFile() returns a raw binary Buffer instance instead of a string. When reading configuration files, wrapping the readFile call in a try/catch block allows you to handle specific filesystem error codes: ENOENT means the file does not exist, EACCES indicates permission denied, and EISDIR indicates that the requested path is a directory rather than a regular file.

## Watch out

- `readFile` buffers the **entire file into memory at once**; never use it on multi-gigabyte log files or large video streams (use `createReadStream` instead).
- If you omit the encoding parameter (`'utf8'`), `readFile` returns a binary `Buffer`, not a string.

## Remember

- Import the promise-based file system API from `node:fs/promises`.
- Pass `'utf8'` as the second argument to receive a decoded string instead of a Buffer.
- Always handle `ENOENT` (file not found) and `EACCES` (permission denied) errors using try/catch.
