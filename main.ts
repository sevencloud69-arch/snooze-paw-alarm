// SNOOZE PAW — hand-in program (Node 22, standard library only).
// The picture was composed for this bounty: an exhausted alarm clock
// blowing a tiny trumpet while one huge orange paw presses its bells
// silent, the cat blissfully asleep hugging a fish plush. No text, no
// caption — the joke is the paw. This program checks the JPEG really is
// 1024x1024 and under the 1 MiB gate, then writes it to
// /output/entry.png exactly as judged, byte for byte.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const picture = readFileSync(join(here, "picture.jpg"));

function jpegSize(bytes: Buffer): { width: number; height: number } {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error("picture.jpg is not a JPEG");
  let offset = 2;
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) throw new Error("corrupt JPEG marker stream");
    const marker = bytes[offset + 1];
    const length = bytes.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7) };
    }
    offset += 2 + length;
  }
  throw new Error("no JPEG start-of-frame found");
}

if (picture[picture.length - 2] !== 0xff || picture[picture.length - 1] !== 0xd9) {
  throw new Error("picture.jpg is truncated: no JPEG end-of-image marker");
}
const { width, height } = jpegSize(picture);
if (width !== 1024 || height !== 1024) throw new Error(`picture is ${width}x${height}, gate wants 1024x1024`);
if (picture.length > 1048576) throw new Error(`picture is ${picture.length} bytes, gate wants at most 1 MiB`);

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), picture);
console.log(`SNOOZE PAW: wrote ${width}x${height} entry.png (${picture.length} bytes) to ${outDir}`);
