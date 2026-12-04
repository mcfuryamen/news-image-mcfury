// main.ts -- News Image v5 entrypoint (board id 98, @mcfury).
//
// What this file does, in plain terms:
//   1. Reads entry.png sitting next to this script.
//   2. Checks the file is a real, complete PNG of the exact size the
//      competition gate demands (1024 x 1024, between 1,000 bytes and
//      1 MiB), with every chunk's CRC-32 intact and nothing trailing
//      after the final IEND chunk. Any failure stops with exit 1.
//   3. Copies the verified bytes to $MAKEFUN_OUTPUT_DIR/entry.png
//      (default /output/entry.png), creating the output folder first,
//      then re-reads the copy to confirm it matches byte for byte.
//
// Written fresh for v5; no earlier entrypoint was read while writing it.

import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);
const MIN_BYTES = 1_000;
const MAX_BYTES = 1_048_576;
const WANT_WIDTH = 1024;
const WANT_HEIGHT = 1024;

// --- CRC-32 (IEEE 802.3 polynomial, built once at startup) ---

const CRC_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// --- PNG structure check ---

interface PngInfo {
  width: number;
  height: number;
  chunks: number;
}

function fail(message: string): never {
  throw new Error(`entry.png failed validation: ${message}`);
}

function checkPng(bytes: Buffer): PngInfo {
  if (bytes.length < MIN_BYTES) {
    fail(`only ${bytes.length} bytes, below the ${MIN_BYTES} byte floor`);
  }
  if (bytes.length > MAX_BYTES) {
    fail(`${bytes.length} bytes, over the ${MAX_BYTES} byte cap`);
  }
  if (!bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
    fail("missing the 8-byte PNG signature");
  }

  let offset = 8;
  let chunks = 0;
  let sawIhdr = false;
  let sawIdat = false;
  let width = 0;
  let height = 0;

  for (;;) {
    if (offset + 8 > bytes.length) {
      fail("chunk header runs past the end of the file");
    }
    const dataLen = bytes.readUInt32BE(offset);
    const type = bytes.toString("ascii", offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + dataLen;
    const crcEnd = dataEnd + 4;
    if (crcEnd > bytes.length) {
      fail(`chunk ${type} at offset ${offset} is cut off`);
    }
    const storedCrc = bytes.readUInt32BE(dataEnd);
    const actualCrc = crc32(
      Buffer.concat([bytes.subarray(offset + 4, offset + 8),
                     bytes.subarray(dataStart, dataEnd)]),
    );
    if (storedCrc !== actualCrc) {
      fail(
        `chunk ${type} at offset ${offset} has a bad CRC-32 ` +
          `(stored ${storedCrc}, computed ${actualCrc})`,
      );
    }
    chunks += 1;

    if (chunks === 1) {
      if (type !== "IHDR") {
        fail(`first chunk is ${type}, not IHDR`);
      }
      if (dataLen !== 13) {
        fail(`IHDR is ${dataLen} bytes, expected 13`);
      }
      width = bytes.readUInt32BE(dataStart);
      height = bytes.readUInt32BE(dataStart + 4);
      sawIhdr = true;
    }
    if (type === "IDAT") sawIdat = true;

    offset = crcEnd;
    if (type === "IEND") {
      if (dataLen !== 0) {
        fail("IEND chunk carries data, expected an empty chunk");
      }
      if (offset !== bytes.length) {
        fail(
          `${bytes.length - offset} stray byte(s) after the IEND chunk`,
        );
      }
      break;
    }
  }

  if (!sawIhdr) fail("no IHDR chunk found");
  if (!sawIdat) fail("no IDAT chunk found");
  if (width !== WANT_WIDTH || height !== WANT_HEIGHT) {
    fail(`dimensions are ${width}x${height}, expected 1024x1024`);
  }
  return { width, height, chunks };
}


// --- Run: validate, then write the copy ---

async function run(): Promise<void> {
  const here = new URL(".", import.meta.url);
  const sourcePath = fileURLToPath(new URL("entry.png", here));
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const destPath = join(outDir, "entry.png");

  const bytes = await readFile(sourcePath);
  const info = checkPng(bytes);
  console.log(
    `entry.png OK: ${info.width}x${info.height}, ` +
      `${bytes.length} bytes, ${info.chunks} chunks, all CRC-32 valid`,
  );

  await mkdir(outDir, { recursive: true });
  await writeFile(destPath, bytes);

  // Prove the copy landed intact: same size, same bytes.
  const written = await readFile(destPath);
  if (!written.equals(bytes)) {
    fail("the copy in the output folder differs from entry.png");
  }
  const st = await stat(destPath);
  if (st.size !== bytes.length) {
    fail(
      `the copy is ${st.size} bytes, expected ${bytes.length}`,
    );
  }
  console.log(`wrote ${destPath} (${st.size} bytes, byte-identical)`);
}

run().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(message);
  process.exit(1);
});
