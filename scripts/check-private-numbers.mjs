// Fails if figures from Search Console or Google Analytics appear in the change log, the
// pull request or the website. They are private: describe the evidence in words instead.
//   node scripts/check-private-numbers.mjs
// Checks the log and the hand-off files completely, and every line that is new since the
// last commit in any other text file. Prints file and line only, never the text.
// Tests: node scripts/test-private-numbers.mjs

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const WHOLE = ["docs/seo-log.md", ".seo-run/pr-title.txt", ".seo-run/pr-body.md", ".seo-run/no-changes.md"];
// Written by people. They explain thresholds such as "position 4 to 20".
const SKIP = /^(?:docs\/SEO_[A-Z_]+\.md|README\.md|scripts\/|\.github\/)/;

const METRIC =
  "(?:clicks?|impressions?|impr|ctr|click-through rate|sessions?|users|visits|visitors|key events?|conversions|enquir(?:y|ies)|leads?|referrals|pageviews?|page views?|downloads)";
// A number that stands alone: not part of a word ("GA4") and not a list marker ("2. Click").
const NUMBER = "(?<![\\w.-])\\d[\\d,]*(?:\\.\\d+)?\\s*[%k]?";
// Words that join a metric to its value; "CTR rewrites for 3 pages" must pass.
const LINK =
  "(?:is|are|was|were|of|at|by|to|from|up|down|rose|fell|grew|dropped|increased|decreased|went|about|around|roughly|only|just|over|under|nearly|now)";
const PATTERNS = [
  // "25 clicks", "5% CTR", "1,000 organic impressions", "3 enquiries"
  new RegExp(`${NUMBER}\\s+(?:[a-z-]+\\s+)?${METRIC}\\b`, "gi"),
  // "CTR: 5%", "clicks rose from 25", "impressions | 1,000"
  new RegExp(`\\b${METRIC}\\b(?:\\s*[:=|(~]\\s*|\\s+(?:${LINK}\\s+){0,3})${NUMBER}`, "gi"),
  // "30% increase in clicks", "20 % more impressions"
  new RegExp(`\\d\\s*%\\s+(?:[a-z]+\\s+){0,3}${METRIC}\\b`, "gi"),
  // "position 5.5", "ranked at 12"
  /\b(?:position|pos|rank(?:s|ed|ing)?)\b\.?(?:\s*[:=|(~]\s*|\s+(?:[a-z]+\s+){0,2})#?\d/gi,
];
/** Whether the line has such a figure that was not in the old version of the file. */
export const flagged = (line, old = "") => PATTERNS.some((pattern) => [...line.matchAll(pattern)].some(([text]) => !old.includes(text)));

function main() {
  const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const list = (...args) => git(...args).split("\0").filter(Boolean);
  const problems = [];
  const check = (file, old) => {
    const known = new Set(old.split("\n"));
    readFileSync(file, "utf8").split("\n").forEach((line, index) => {
      if (!known.has(line) && flagged(line, old)) problems.push(`${file}:${index + 1}`);
    });
  };
  for (const file of WHOLE) if (existsSync(file)) check(file, "");
  const inHead = new Set(list("ls-tree", "-r", "-z", "--name-only", "HEAD"));
  const changed = new Set([...list("diff", "-z", "--no-renames", "--name-only", "HEAD"), ...list("ls-files", "-z", "--others", "--exclude-standard")]);
  for (const file of changed)
    if (existsSync(file) && !WHOLE.includes(file) && !SKIP.test(file) && /\.(?:md|txt|tsx?|m?js|json|css|html|ya?ml)$/i.test(file)) check(file, inHead.has(file) ? git("show", `HEAD:${file}`) : "");

  if (problems.length) {
    console.error(`[private-numbers] FAIL: these lines may hold traffic figures. Say it in words:\n  ${problems.join("\n  ")}`);
    process.exit(1);
  }
  console.log("[private-numbers] PASS");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
