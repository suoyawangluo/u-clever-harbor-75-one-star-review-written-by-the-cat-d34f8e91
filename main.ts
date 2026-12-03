import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";

// One-Star Review, Written by the Cat (make.fun).
// The review is assembled from named parts so each beat of the joke is
// visible: the rating, the offence, and the punchline.
//
// Comic idea: the cat does not merely crash the meetings — it sits on the
// keyboard through every call, so as far as it is concerned it IS the
// meeting. Grievance (stolen sunny spot, MY keyboard), concrete home-office
// detail (standing desk, keyboard, calls), feline voice throughout, and the
// punchline lands on the last three words.
const RATING = "One star.";
const OFFENCE =
  "He stole my sunny spot for a standing desk and typed on MY keyboard during every call.";
const PUNCHLINE = "I am the meeting.";

function buildLine(): string {
  return [RATING, OFFENCE, PUNCHLINE].join(" ");
}

const LINE = buildLine();

// Gate from the competition brief: /output/entry.txt must be UTF-8 text
// of 1 to 130 characters, not only white space.
interface GateReport {
  codePoints: number;
}

function validateEntry(text: string): GateReport {
  const codePoints = [...text].length;
  if (codePoints < 1 || codePoints > 130) {
    throw new Error(`gate: ${codePoints} code points, need 1-130`);
  }
  if (text.trim().length === 0) {
    throw new Error("gate: entry is only white space");
  }
  return { codePoints };
}

// Read-back verification: the file on disk must hold exactly the line
// (ignoring the single trailing newline the file ends with), and the whole
// file — newline included — must still fit the 1 to 130 character gate.
function verifyWritten(path: string, expected: string): string {
  const back = readFileSync(path, "utf8");
  if (back.trim() !== expected) {
    throw new Error("verification: file content does not match the line");
  }
  const totalCodePoints = [...back].length;
  if (totalCodePoints < 1 || totalCodePoints > 130) {
    throw new Error(
      `gate: file is ${totalCodePoints} code points with newline, need 1-130`,
    );
  }
  return createHash("sha256").update(back).digest("hex");
}

// The harness runs the program with /output as the output directory; a
// local run may point elsewhere with MAKEFUN_OUTPUT_DIR.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const gate = validateEntry(LINE);
const entryPath = `${outDir}/entry.txt`;
writeFileSync(entryPath, LINE + "\n", "utf8");
const hash = verifyWritten(entryPath, LINE);
console.log(
  `wrote ${outDir}/entry.txt (${gate.codePoints} code points, sha256 ${hash}), verified: ${JSON.stringify(LINE)}`,
);
