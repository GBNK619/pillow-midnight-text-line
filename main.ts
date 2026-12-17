// pillow-midnight-text-line
//
// Emits one fixed line to entry.txt inside the configured output
// directory. There is no input, no randomness, and no clock access:
// every run produces byte-for-byte the same file.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** The single line this entry exists to deliver. */
const LINE: string =
  "You drooled on me, flipped me for the cold side, and still called the mattress supportive.";

/** Inclusive UTF-8 byte budget imposed by the bounty gate. */
const MIN_BYTES: number = 1;
const MAX_BYTES: number = 140;

type Rule = {
  readonly label: string;
  readonly passes: (candidate: string) => boolean;
};

const encoder: TextEncoder = new TextEncoder();

/**
 * Gate rules, evaluated in order. Each rule is independent so a
 * failure message can name exactly which condition broke.
 */
const RULES: readonly Rule[] = [
  {
    label: `UTF-8 length within ${MIN_BYTES}-${MAX_BYTES} bytes`,
    passes: (candidate: string): boolean => {
      const size: number = encoder.encode(candidate).length;
      return size >= MIN_BYTES && size <= MAX_BYTES;
    },
  },
  {
    label: "no internal line breaks",
    passes: (candidate: string): boolean => !/[\r\n]/.test(candidate),
  },
  {
    label: "no leading or trailing whitespace",
    passes: (candidate: string): boolean => candidate === candidate.trim(),
  },
  {
    label: "final character is a full stop",
    passes: (candidate: string): boolean =>
      candidate.charAt(candidate.length - 1) === ".",
  },
];

function assertGate(candidate: string): void {
  for (const rule of RULES) {
    if (!rule.passes(candidate)) {
      throw new Error(`gate failed: ${rule.label}`);
    }
  }
}

function resolveOutputDirectory(): string {
  const configured: string | undefined = process.env.MAKEFUN_OUTPUT_DIR;
  return configured === undefined ? "/output" : configured;
}

function main(): void {
  assertGate(LINE);
  const directory: string = resolveOutputDirectory();
  mkdirSync(directory, { recursive: true });
  // Exactly one trailing newline terminates the file.
  writeFileSync(join(directory, "entry.txt"), LINE + "\n", {
    encoding: "utf8",
  });
}

main();
