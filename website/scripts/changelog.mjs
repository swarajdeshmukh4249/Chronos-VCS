// Regenerates src/lib/changelog.json from the merged pull requests on main.
// Run from website/: npm run changelog
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const log = execSync("git log --merges --first-parent main --pretty=%ad%x09%s%x09%b --date=short", { encoding: "utf8" });
const out = [];
for (const line of log.split("\n")) {
  const [date, subject, body] = line.split("\t");
  const m = subject && subject.match(/Merge pull request #(\d+) from [^/]+\/(\S+)/);
  if (!m) continue;
  out.push({ n: +m[1], date, who: /tanishka/i.test(m[2]) ? "Tanishka" : "Swaraj", branch: m[2], title: (body || "").trim() });
}
writeFileSync(new URL("../src/lib/changelog.json", import.meta.url), JSON.stringify(out, null, 1));
console.log(`${out.length} entries`);
