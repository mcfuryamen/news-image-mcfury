// Checks entry.png: signature, header size, chunk checksums, and end marker.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const target = join(here, "entry.png");

function fail(message: string): never {
  console.error(`Error: ${message}`);
  process.exit(1);
}

let bytes: Buffer;
try {
  bytes = readFileSync(target);
} catch {
  fail("could not read entry.png");
}

const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (bytes.length < signature.length) {
  fail("file is too short to be a PNG");
}
for (let i = 0; i < signature.length; i++) {
  if (bytes[i] !== signature[i]) {
    fail("file does not start with the PNG signature");
  }
}

const table: number[] = [];
for (let n = 0; n < 256; n++) {
  let value = n;
  for (let k = 0; k < 8; k++) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  table.push(value >>> 0);
}

function checksumFor(kind: Buffer, payload: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of kind) {
    crc = table[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  for (const byte of payload) {
    crc = table[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

let offset = signature.length;
let first = true;
let lastKind = "";
let checked = 0;

while (offset < bytes.length) {
  if (offset + 8 > bytes.length) {
    fail("truncated chunk header");
  }
  const length = bytes.readUInt32BE(offset);
  const kind = bytes.subarray(offset + 4, offset + 8).toString("ascii");
  const dataStart = offset + 8;
  const dataEnd = dataStart + length;
  if (dataEnd + 4 > bytes.length) {
    fail(`chunk ${kind} runs past the end of the file`);
  }
  const payload = bytes.subarray(dataStart, dataEnd);
  const stored = bytes.readUInt32BE(dataEnd);
  const computed = checksumFor(bytes.subarray(offset + 4, offset + 8), payload);
  if (computed !== stored) {
    fail(`checksum mismatch in chunk ${kind}`);
  }
  checked++;

  if (first) {
    if (kind !== "IHDR") {
      fail("first chunk is not the image header");
    }
    if (payload.length < 8) {
      fail("image header is too short");
    }
    const width = payload.readUInt32BE(0);
    const height = payload.readUInt32BE(4);
    if (width !== 1024 || height !== 1024) {
      fail(`expected a 1024x1024 image, got ${width}x${height}`);
    }
    first = false;
  }

  lastKind = kind;
  offset = dataEnd + 4;
}

if (first) {
  fail("no chunks found in the file");
}
if (lastKind !== "IEND") {
  fail("file does not end with the end-of-image chunk");
}

console.log(
  `OK: entry.png is 1024x1024, ${bytes.length} bytes, all ${checked} chunk checksums valid, ends at IEND`
);
