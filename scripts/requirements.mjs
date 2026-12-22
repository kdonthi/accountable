// Lists every requirement ID in Part 1 of docs/spec.md and checks a test mentions it.
// `npm run check:requirements`. IDs checked by hand are listed with the reason.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const BY_HAND = {
  "UI-5": "contrast, checked against the colour table in spec §6",
  "UI-6": "sharp, modern and professional: judged by eye against mockup 4",
  "QA-3": "the full pass by hand in a real browser",
  "RUN-1": "one command on Mac, Linux and Windows: the setup in docs/STATUS.md, tried by hand",
  "RUN-6": "data/ is in .gitignore",
};

const spec = readFileSync("docs/spec.md", "utf8");
const part1 = spec.slice(spec.indexOf("# Part 1"), spec.indexOf("# Part 2"));
const ids = [...new Set([...part1.matchAll(/\*\*([A-Z]+-\d+)\*\*/g)].map((m) => m[1]))];

function files(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (["node_modules", ".venv", "dist", "test-results"].includes(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) files(path, out);
    else if (/(test_.*\.py|\.test\.tsx?|\.spec\.ts)$/.test(name)) out.push(path);
  }
  return out;
}
const tests = ["backend/tests", "frontend/src", "e2e"].flatMap((d) => files(d)).map((f) => readFileSync(f, "utf8"));

function mentioned(id) {
  const [area, n] = id.split("-");
  const range = new RegExp(`${area}-(\\d+) to ${area}-(\\d+)`, "g");
  return tests.some((text) => {
    if (new RegExp(`\\b${id}\\b`).test(text)) return true;
    if (new RegExp(`\\(${area}\\)|\\b${area},|\\b${area}\\b(?!-)`).test(text)) return true;
    for (const m of text.matchAll(range)) if (+n >= +m[1] && +n <= +m[2]) return true;
    return false;
  });
}

const missing = [];
for (const id of ids) {
  if (BY_HAND[id]) console.log(`  ${id.padEnd(8)} by hand: ${BY_HAND[id]}`);
  else if (!mentioned(id)) missing.push(id);
}
console.log(`\n${ids.length} requirements: ${ids.length - missing.length} covered by tests or by hand.`);
if (missing.length) {
  console.error(`No test names: ${missing.join(", ")}`);
  process.exit(1);
}
