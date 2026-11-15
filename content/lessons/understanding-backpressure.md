---
slug: understanding-backpressure
title: "Understanding Backpressure"
topic: streams-pipelines
kind: concept
summary: "Backpressure occurs when data arrives faster than a writable stream can consume it, requiring pause and drain coordination."
tags: [streams, backpressure, performance, memory]
related: [readable-streams-and-data-event, writable-streams-and-end, safe-streaming-with-pipeline]
---
> **In one line:** Backpressure prevents memory exhaustion by pausing the data source when the consumer cannot write data fast enough.

## The idea

Imagine reading data from a high-speed SSD disk (1,000 MB/s) and writing it directly to a slow client connected over a mobile 3G connection (1 MB/s).

If the readable stream pushes data continuously without stopping:
- The writable stream cannot send bytes fast enough over the slow connection.
- The unwritten data accumulates in Node's RAM buffer.
- The process memory quickly grows to gigabytes until the operating system kills the process.

This scenario is called **lack of backpressure**. **Backpressure** is the feedback mechanism where the consumer signals the producer: *"Stop reading, my buffer is full; resume once I drain!"*

When designing resilient microservices that ingest large file uploads or process Kafka event queues, respecting backpressure is what separates a stable production service from one that crashes with Out-Of-Memory (OOM) errors during peak morning traffic spikes.

```flow
fast-source: Fast Source (Disk / SSD) | reads 100 MB/s @primary
buffer: Internal Buffer (highWaterMark) | 64 KB capacity @amber
slow-dest: Slow Destination (Network) | sends 1 MB/s @blue
fast-source -> buffer: write chunks
buffer -> slow-dest: drain bytes
```

## See it

Manual backpressure implementation with `write()` and `drain`:

```javascript
// backpressure-demo.js
import fs from 'node:fs';

function writeRows(writer, total, cb) {
  let i = total;
  function write() {
    let ok = true;
    while (i > 0 && ok) {
      i--;
      const row = `Row #${i}: sample log data\n`;
      ok = i === 0 ? writer.end(row, cb) : writer.write(row);
    }
    if (i > 0) writer.once('drain', write);
  }
  write();
}

const writer = fs.createWriteStream('./massive-log.txt');
writeRows(writer, 10000, () => console.log('Finished with 0 memory bloat!'));
```

## Go deeper

The point at which `write()` returns `false` is controlled by the **`highWaterMark`** option (default: 16 KB for standard streams, 64 KB for file streams). It is a soft threshold: Node will not reject writes beyond `highWaterMark`, but it sets the warning flag to pause the producer.

In stream pipelines, backpressure coordination extends across the entire operating system stack. When a writable stream signals that its internal highWaterMark is exceeded, Node pauses pulling from the underlying OS socket buffer. The operating system TCP stack then notifies the remote client's TCP window, throttling network transmission at the hardware level.

## Watch out

- Pumping data into a stream while ignoring `ok === false` bypasses backpressure and causes memory leaks.
- Fortunately, high-level utilities like **`stream.pipeline()`** handle backpressure and drain coordination for you automatically!

## Remember

- Backpressure prevents slow consumers from being overwhelmed by fast producers.
- When `writable.write()` returns `false`, pause reading and wait for the `'drain'` event.
- `stream.pipeline()` manages backpressure and flow control out of the box.
