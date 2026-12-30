import fs from 'node:fs';
import path from 'node:path';

const INPUT_DIR = '/input';
const OUTPUT_DIR = '/output';

const inputName = fs.readdirSync(INPUT_DIR).find((name) => name.endsWith('.in'));
if (!inputName) process.exit(1);

const id = inputName.slice(0, -3);
const inputPath = path.join(INPUT_DIR, inputName);
const outputPath = path.join(OUTPUT_DIR, `${id}.out`);

const data = fs.readFileSync(inputPath);
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

if (data.length === 0) {
  fs.writeFileSync(outputPath, data);
  process.exit(0);
}

const lines: Buffer[] = [];
let start = 0;
for (let i = 0; i < data.length; i++) {
  if (data[i] === 0x0a) {
    lines.push(data.subarray(start, i));
    start = i + 1;
  }
}
if (start < data.length) {
  lines.push(data.subarray(start, data.length));
}

lines.reverse();

const endsWithNewline = data[data.length - 1] === 0x0a;
const out = Buffer.allocUnsafe(data.length + (endsWithNewline ? 0 : 1));
let offset = 0;
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  line.copy(out, offset);
  offset += line.length;
  out[offset++] = 0x0a;
}

fs.writeFileSync(outputPath, out);
