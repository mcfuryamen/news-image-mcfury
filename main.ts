import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const WANT_WIDTH = 1024;
const WANT_HEIGHT = 1024;
const MAX_BYTES = 1024 * 1024;
const MIN_BYTES = 1000;

function die(message) {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

// CRC-32 table for the IEEE 802.3 polynomial 0xEDB88320.
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function allLetters(buf) {
  for (const byte of buf) {
    const upper = byte >= 0x41 && byte <= 0x5a;
    const lower = byte >= 0x61 && byte <= 0x7a;
    if (!upper && !lower) return false;
  }
  return true;
}

function main() {
  const here = dirname(fileURLToPath(import.meta.url));
  const source = join(here, 'entry.png');

  if (!existsSync(source)) {
    die(`entry.png not found beside the script (${source})`);
  }

  const size = statSync(source).size;
  if (size > MAX_BYTES) die(`entry.png is ${size} bytes, over the 1 MiB limit`);
  if (size < MIN_BYTES) die(`entry.png is only ${size} bytes, under the 1000 byte minimum`);

  const data = readFileSync(source);

  if (!data.subarray(0, 8).equals(PNG_MAGIC)) {
    die('entry.png does not start with the PNG signature');
  }

  let offset = 8;
  let isFirst = true;
  let sawIend = false;

  while (offset < data.length) {
    if (offset + 8 > data.length) {
      die(`chunk header cut off at byte ${offset}`);
    }
    const payloadLen = data.readUInt32BE(offset);
    const typeBytes = data.subarray(offset + 4, offset + 8);
    const typeName = typeBytes.toString('ascii');

    if (!allLetters(typeBytes)) {
      die(`chunk at byte ${offset} has a non-ASCII type`);
    }
    if (offset + 12 + payloadLen > data.length) {
      die(`chunk ${typeName} at byte ${offset} extends past the end of the file`);
    }

    const payload = data.subarray(offset + 8, offset + 8 + payloadLen);
    const storedCrc = data.readUInt32BE(offset + 8 + payloadLen);
    const actualCrc = crc32(Buffer.concat([typeBytes, payload]));
    if (storedCrc !== actualCrc) {
      die(`CRC mismatch in chunk ${typeName} at byte ${offset}`);
    }

    if (isFirst) {
      if (typeName !== 'IHDR') die(`first chunk must be IHDR, found ${typeName}`);
      if (payloadLen !== 13) die(`IHDR payload must be 13 bytes, found ${payloadLen}`);
      const width = payload.readUInt32BE(0);
      const height = payload.readUInt32BE(4);
      if (width !== WANT_WIDTH || height !== WANT_HEIGHT) {
        die(`expected a ${WANT_WIDTH}x${WANT_HEIGHT} image, found ${width}x${height}`);
      }
      isFirst = false;
    }

    offset += 12 + payloadLen;

    if (typeName === 'IEND') {
      sawIend = true;
      break;
    }
  }

  if (!sawIend) die('no IEND chunk before the end of the file');
  if (offset !== data.length) {
    die(`trailing bytes after the IEND chunk (${data.length - offset} extra bytes)`);
  }

  console.log(`entry.png validated OK (${size} bytes, ${WANT_WIDTH}x${WANT_HEIGHT})`);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, 'entry.png');
  copyFileSync(source, outPath);

  const writtenSize = statSync(outPath).size;
  if (writtenSize !== size) {
    die(`copied file is ${writtenSize} bytes, expected ${size}`);
  }
  console.log(`OK: wrote entry.png (${size} bytes) to ${outPath}`);
}

main();
