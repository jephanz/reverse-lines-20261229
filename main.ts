// Reverse the lines of a file, byte for byte.
//
// The grader starts this program with no arguments. The single input file
// sits in the input directory as <id>.in and the answer goes to the output
// directory as <id>.out. Locally those directories arrive through the
// MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR environment variables; on the
// grader they are simply /input and /output.
//
// Only LF (byte 0x0A) ends a line. A CR, a NUL, a byte-order mark and every
// other byte belong to their line and are written back untouched, so the
// whole job is done on raw bytes and the text is never decoded. A newline
// at the end of the file ends its last line (no empty line follows it),
// while a last line without a newline still counts and gains one in the
// answer. An empty file gives an empty answer, which is still written.
//
// Method: one backward scan over the bytes. Walking from the end, every LF
// found closes the line on its right, and that line is copied straight
// into a pre-sized output buffer followed by its LF. That is linear work,
// no list of lines, and one synchronous write at the end, so files of a
// million lines finish far inside their time caps.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LF = 10;

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const inputName = readdirSync(inputDir).find((name) => name.endsWith(".in"));
if (!inputName) {
  throw new Error("no .in file in the input directory");
}
const id = inputName.slice(0, -3);
const data = readFileSync(join(inputDir, inputName));

let answer: Buffer;
if (data.length === 0) {
  answer = Buffer.alloc(0);
} else {
  const endsWithLf = data[data.length - 1] === LF;
  // The answer holds every input byte plus one LF when the last line had
  // none of its own.
  answer = Buffer.allocUnsafe(data.length + (endsWithLf ? 0 : 1));
  let writeAt = 0;
  // Copy one line into the answer and terminate it with LF. Short lines
  // (the common case, empty ones included) are copied byte by byte here:
  // a Buffer.copy call per line costs more than the bytes it moves, and a
  // million-line file is mostly short lines. Long lines still go through
  // Buffer.copy, which moves them in bulk.
  const emitLine = (start: number, stop: number): void => {
    const len = stop - start;
    if (len <= 24) {
      for (let j = 0; j < len; j++) answer[writeAt + j] = data[start + j];
    } else {
      data.copy(answer, writeAt, start, stop);
    }
    writeAt += len;
    answer[writeAt++] = LF;
  };
  // Exclusive end of the line currently being closed, scanning backwards.
  let lineEnd = endsWithLf ? data.length - 1 : data.length;
  for (let i = lineEnd - 1; i >= 0; i--) {
    if (data[i] === LF) {
      emitLine(i + 1, lineEnd);
      lineEnd = i;
    }
  }
  // Whatever remains before the first LF is the file's first line, which
  // becomes the answer's last line.
  emitLine(0, lineEnd);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, id + ".out"), answer);
