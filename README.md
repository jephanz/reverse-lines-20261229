# reverse-lines-20261229

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/jephanz/reverse-lines-20261229/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/leaderboard)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/jephanz/reverse-lines-20261229/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

Entry for the make.fun bounty "First to pass: reverse the lines of a file":
https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c

The program writes the lines of a text file in reverse order, byte for
byte. Only LF ends a line; a carriage return, a byte-order mark, NUL and
every other byte stay inside their line exactly as they were. A trailing
newline ends the last line without adding an empty one after it, a last
line with no newline gains one in the answer, and an empty file gives an
empty answer.

## How it runs

`main.ts` at the repository root is the whole program (Node.js 22, no
dependencies):

```sh
node main.ts
```

It is started with no arguments. It reads the single `<id>.in` file from
the input directory (`MAKEFUN_INPUT_DIR`, default `/input`) and writes the
reversed lines to `<id>.out` in the output directory
(`MAKEFUN_OUTPUT_DIR`, default `/output`).

## Method

One backward scan over the raw bytes: walking from the end of the file,
each LF closes the line on its right, and that line is copied straight
into a pre-sized output buffer followed by its LF. Short lines are copied
byte by byte inline, long lines with `Buffer.copy`. The work is linear,
nothing is decoded as text, and the answer goes out in one synchronous
write, so a million-line file finishes well inside its time cap.
