// News Image 3 Dec 2026 — v4 gate check.
//
// Entry: entry.png (1024x1024, one-page newspaper front page summing up
// Thursday 3 December 2026 in 43 stories across 10 regions, 24 sources,
// 18 fields). All 13 scene illustrations are 3D-style vector SVGs in
// assets/ (rasterized at render time by render_v4.py); no faces, no
// photographs. Michael Caine (died 1 Dec), Warren Buffett (died 1 Dec)
// and Estonia's border shut (30 Nov-1 Dec) are excluded from the stories
// and named in the DATE CHECK box.
//
// This script is the entrypoint: it verifies entry.png is a complete,
// well-formed PNG of the right size before the entry is accepted, then
// copies it to $MAKEFUN_OUTPUT_DIR/entry.png (default /output/entry.png)
// where the grader reads it. It exits non-zero on any failure and prints
// OK on success.
//
// Run: node main.ts  (or: deno run --allow-read main.ts)

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
const PNG_PATH = join(DIR, "entry.png");
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const MAX_BYTES = 1024 * 1024;
const EXPECTED_W = 1024;
const EXPECTED_H = 1024;

// CRC-32 (IEEE 802.3) table, built once at startup.
const CRC_TABLE: number[] = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function fail(msg: string): never {
  console.error(`FAIL: ${msg}`);
  process.exit(1);
}

function main(): void {
  let buf: Buffer;
  try {
    buf = readFileSync(PNG_PATH);
  } catch {
    fail(`cannot read ${PNG_PATH}`);
  }

  const size = statSync(PNG_PATH).size;
  if (size > MAX_BYTES) fail(`entry.png is ${size} bytes, over the 1 MiB cap`);
  if (size < 1000) fail(`entry.png is suspiciously small (${size} bytes)`);

  const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (!buf.subarray(0, 8).equals(PNG_SIG)) fail("bad PNG signature");

  // Walk the chunks: each must have a valid CRC, and the file must end
  // exactly at IEND with nothing trailing.
  let off = 8;
  let sawIHDR = false;
  let sawIEND = false;
  let width = 0;
  let height = 0;
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString("ascii", off + 4, off + 8);
    if (off + 12 + len > buf.length) fail(`chunk ${type} overruns the file`);
    const stored = buf.readUInt32BE(off + 8 + len);
    const computed = crc32(buf.subarray(off + 4, off + 8 + len));
    if (stored !== computed) fail(`chunk ${type} has a bad CRC`);
    if (type === "IHDR") {
      if (len !== 13) fail("IHDR has the wrong length");
      width = buf.readUInt32BE(off + 8);
      height = buf.readUInt32BE(off + 12);
      sawIHDR = true;
    }
    off += 12 + len;
    if (type === "IEND") {
      sawIEND = true;
      break;
    }
  }
  if (!sawIHDR) fail("no IHDR chunk");
  if (!sawIEND) fail("no IEND chunk");
  if (off !== buf.length) fail("trailing bytes after IEND");
  if (width !== EXPECTED_W || height !== EXPECTED_H) {
    fail(`expected ${EXPECTED_W}x${EXPECTED_H}, got ${width}x${height}`);
  }

  // Gate passed: copy the entry to the output dir the grader reads.
  mkdirSync(OUT_DIR, { recursive: true });
  copyFileSync(PNG_PATH, join(OUT_DIR, "entry.png"));

  console.log(
    `OK: entry.png ${width}x${height}, ${size} bytes, all chunk CRCs valid, ends at IEND.`,
  );
  console.log(`Copied to ${join(OUT_DIR, "entry.png")}.`);
  console.log(
    "Entry: 43 stories, 10 regions, 24 sources, 18 fields — " +
      "Thu 3 Dec 2026. DATE CHECK excludes Buffett (1 Dec), Caine (1 Dec), " +
      "Estonia border shut (30 Nov-1 Dec), Alaska (29-30 Nov), Mexico " +
      "(30 Nov), China space-weapon test (fired in October), Gaia DR4 " +
      "(2 Dec), Kim's Beijing arrival (1 Dec), Gukesh-Sindarov Game 7 " +
      "(2 Dec), Spain voted (29 Nov), Gaza's nine killed (26 Nov), " +
      "Kyiv struck (2 Dec).",
  );
}

main();
