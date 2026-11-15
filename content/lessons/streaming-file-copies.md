---
slug: streaming-file-copies
title: "Streaming Large Files with fs Streams"
topic: streams-pipelines
kind: technique
summary: "Process gigabyte-sized files with minimal memory usage by combining createReadStream and createWriteStream with pipeline."
tags: [streams, fs, files, performance]
related: [safe-streaming-with-pipeline, creating-transform-streams, async-iteration-over-readable-streams]
---
> **In one line:** Stream multi-gigabyte files with constant, minimal memory consumption using createReadStream and createWriteStream.

## The idea

When building media servers, database backup utilities, or file transfer tools, applications frequently handle files that are larger than available system memory (e.g. 10 GB video archives or database dumps).

Attempting to read these files into a single variable using `fs.readFile()` exhausts the V8 heap and crashes the process.

By combining **`fs.createReadStream()`**, **`fs.createWriteStream()`**, and **`pipeline()`**, Node streams the file in small 64 KB chunks:

```tree
Constant Memory File Streaming
  [Disk: 10 GB Video]
    -> 64 KB chunk reads into RAM
    -> 64 KB chunk writes to Destination
    -> 64 KB memory freed immediately
    Total RAM Usage: ~30 MB constant @green
```

Whether the file is 1 megabyte or 100 gigabytes, Node's memory footprint remains constant at roughly **30 megabytes**.

Streaming also dramatically improves Time-To-First-Byte (TTFB). Instead of waiting 45 seconds for a 5 GB file to load before sending the first packet to a client, Node begins streaming bytes across the network within 2 milliseconds of receiving the request.

## See it

Streaming a file copy with progress tracking:

```javascript
// stream-copy.js
import { pipeline } from 'node:stream/promises';
import { Transform } from 'node:stream';
import fs from 'node:fs';

async function copyWithProgress(source, dest) {
  let copied = 0;
  const tracker = new Transform({
    transform(chunk, enc, cb) {
      copied += chunk.length;
      cb(null, chunk);
    },
  });

  await pipeline(fs.createReadStream(source), tracker, fs.createWriteStream(dest));
  console.log(`Copied ${copied} bytes successfully.`);
}

await copyWithProgress('./source.mp4', './destination.mp4');
```

## Go deeper

For simple file copies that do not require transformation, modern operating systems support zero-copy system calls (like `sendfile` or `copy_file_range`). In Node, **`fs.promises.copyFile()`** leverages these native zero-copy kernel calls directly, transferring bytes inside the OS kernel without even copying data into Node's process space!

In distributed cloud storage systems (like AWS S3 or Google Cloud Storage), streaming file uploads using readable streams avoids buffering whole files in memory before transmission. Multi-part upload APIs stream individual 5MB to 10MB parts sequentially, allowing Node microservices to process terabytes of data on small 512MB RAM instances.

## Watch out

- Always verify that the destination directory exists before creating the write stream.
- In multi-tenant cloud environments, enforce maximum upload size limits so malicious users cannot fill up your server's disk space.

## Remember

- `createReadStream` and `createWriteStream` process large files with tiny, constant RAM overhead.
- Use `pipeline()` to connect read and write streams safely.
- For direct, unmodified file copies, `fs.copyFile()` uses zero-copy OS optimizations.
