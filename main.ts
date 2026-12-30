import fs from 'node:fs';
import path from 'node:path';

const INPUT_DIR = '/input';
const OUTPUT_DIR = '/output';

function main() {
  const entries = fs.readdirSync(INPUT_DIR);
  if (entries.length !== 1) {
    throw new Error(`expected exactly one file in ${INPUT_DIR}, found ${entries.length}`);
  }

  const id = entries[0];
  const inputPath = path.join(INPUT_DIR, id);
  const outName = id.endsWith('.in') ? `${id.slice(0, -3)}.out` : `${id}.out`;
  const outputPath = path.join(OUTPUT_DIR, outName);

  const input = fs.readFileSync(inputPath);
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  if (input.length === 0) {
    fs.writeFileSync(outputPath, input);
    return;
  }

  let lfCount = 0;
  for (let i = 0; i < input.length; i++) {
    if (input[i] === 0x0a) lfCount++;
  }

  const hasTrailingLF = input[input.length - 1] === 0x0a;
  const lineCount = hasTrailingLF ? lfCount : lfCount + 1;
  const lfPos = new Uint32Array(lfCount);
  for (let i = 0, j = 0; i < input.length; i++) {
    if (input[i] === 0x0a) lfPos[j++] = i;
  }

  const out = Buffer.allocUnsafe(input.length + (hasTrailingLF ? 0 : 1));
  let w = 0;
  for (let line = lineCount - 1; line >= 0; line--) {
    const start = line === 0 ? 0 : lfPos[line - 1] + 1;
    const end = line < lfCount ? lfPos[line] : input.length;
    input.copy(out, w, start, end);
    w += end - start;
    out[w++] = 0x0a;
  }

  fs.writeFileSync(outputPath, out);
}

main();
