---
slug: creating-transform-streams
title: "Creating Transform Streams"
topic: streams-pipelines
kind: pattern
summary: "Modify, encrypt, or compress stream data on the fly by implementing custom Transform streams with _transform()."
tags: [streams, transform, encryption, patterns]
related: [safe-streaming-with-pipeline, streaming-file-copies, pipe-vs-pipeline-cleanup]
---
> **In one line:** Transform streams are Duplex streams that take input chunks, modify them, and push transformed output chunks.

## The idea

A **`Transform`** stream is both Readable and Writable (a Duplex stream), where the output is causally computed from the input.

Standard examples of Transform streams in Node include:
- `zlib.createGzip()`: takes raw bytes, outputs compressed gzip bytes.
- `crypto.createCipheriv()`: takes plaintext bytes, outputs encrypted ciphertext.

You can create your own custom Transform stream by subclassing **`Transform`** from **`node:stream`** and implementing the **`_transform(chunk, encoding, callback)`** method:

| Parameter | Type | Purpose |
|---|---|---|
| `chunk` | `Buffer` or `string` | The incoming data chunk to transform |
| `encoding` | `string` | Character encoding of the chunk |
| `callback` | `Function` | Invoked when transformation of this chunk is complete |

## See it

Building a custom Transform stream that converts text to uppercase:

```javascript
// transform-demo.js
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import fs from 'node:fs';

class UpperCaseTransform extends Transform {
  _transform(chunk, encoding, callback) {
    this.push(chunk.toString('utf8').toUpperCase());
    callback();
  }
}

await pipeline(
  fs.createReadStream('./input.txt'),
  new UpperCaseTransform(),
  fs.createWriteStream('./output-upper.txt')
);
console.log('Stream transformed successfully.');
```

## Go deeper

If your transform stream needs to output trailing data when the input finishes (e.g. appending a checksum or finalizing an encryption block), you implement the optional **`_flush(callback)`** method:
```javascript
_flush(callback) {
  this.push('\n--- End of Stream ---');
  callback();
}
```
The `_flush()` method is called automatically once all input has been processed right before emitting the `'finish'` event.

Transform streams are ideal for building composable data processing pipelines. You can chain multiple transformations together—such as unzipping a gzip stream, parsing CSV text into JavaScript objects, filtering records, and serializing into JSON—while Node streams every chunk with minimal memory overhead and automatic backpressure management.

## Watch out

- You must call `callback()` inside `_transform()`; forgetting to call it stalls the stream indefinitely!
- If an error occurs, pass it to `callback(err)` instead of throwing an unhandled exception.

## Remember

- Transform streams modify data on the fly as it passes from source to destination.
- Implement the `_transform(chunk, encoding, callback)` method and push data with `this.push()`.
- Implement `_flush(callback)` to emit closing data when the stream completes.
