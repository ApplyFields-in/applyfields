// Self-check for the size search + padding: node packages/types/src/image-fit.check.ts
import assert from 'node:assert/strict';
import { fitToSize, padJpegBytes } from './image-fit.ts';

const padJpeg = async (blob: Blob, min: number) =>
  blob.size >= min ? blob : new Blob([padJpegBytes(new Uint8Array(await blob.arrayBuffer()), min) as BlobPart]);

// Fake encoder: size grows with quality and with pixel area, like a real JPEG
const fake = (base: number) => async (q: number, s: number) => new Blob([new Uint8Array(Math.round(base * (0.2 + q) * s * s))]);

// Fits at top quality → returned as is
assert.equal((await fitToSize(fake(1000), 10_000, { shrink: false }))!.size, 1150);
// Needs lower quality → largest result that still fits
const mid = (await fitToSize(fake(100_000), 50_000, { shrink: false }))!;
assert.ok(mid.size <= 50_000 && mid.size > 45_000, `mid ${mid.size}`);
// Too big even at lowest quality: fixed shape → null, free shape → shrinks until it fits
assert.equal(await fitToSize(fake(1_000_000), 50_000, { shrink: false }), null);
assert.ok((await fitToSize(fake(1_000_000), 50_000, { shrink: true }))!.size <= 50_000);
// minScale stops shrinking before it fits → null; minQuality is the lowest quality tried
assert.equal(await fitToSize(fake(1_000_000), 50_000, { shrink: true, minScale: 0.5 }), null);
const tried: number[] = [];
await fitToSize(async (q, s) => (tried.push(q), fake(1_000_000)(q, s)), 1, { shrink: false, minQuality: 0.3 });
assert.equal(Math.min(...tried), 0.3);

// Padding: exact min size, SOI kept first, comment segment right after, rest untouched
const jpeg = new Blob([new Uint8Array([0xff, 0xd8, 1, 2, 3, 0xff, 0xd9])]);
const padded = new Uint8Array(await (await padJpeg(jpeg, 20 * 1024)).arrayBuffer());
assert.equal(padded.length, 20 * 1024);
assert.deepEqual([...padded.subarray(0, 4)], [0xff, 0xd8, 0xff, 0xfe]);
assert.equal((padded[4] << 8) | padded[5], 20 * 1024 - 7 - 2); // segment length = data + 2
assert.deepEqual([...padded.subarray(-5)], [1, 2, 3, 0xff, 0xd9]);
// Over 64 KB of padding → several segments, still exact
assert.equal((await padJpeg(jpeg, 200_000)).size, 200_000);
// Already big enough → same blob back
assert.equal(await padJpeg(jpeg, 3), jpeg);

console.log('image-fit: all checks passed');
