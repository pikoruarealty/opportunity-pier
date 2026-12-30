// Tests scripts/check-private-numbers.mjs with made-up lines.   node scripts/test-private-numbers.mjs
import { flagged } from "./check-private-numbers.mjs";

const wrong = [
  "The page had 25 clicks", "1,000 organic impressions", "CTR: 5%", "clicks rose from 25", "| impressions | 1,000 |", "30% increase in clicks",
  "average position 5.5", "ranked at 12", "3 enquiries came from it", "enquiries went up to 14", "sessions: 300", "120 visits from ChatGPT",
];
const fine = [
  "Shown often but rarely clicked", "just off page one", "CTR rewrites for 3 pages", "Offices run from 1,500 to 4,000 sq ft", "The land is leased for 99 years",
  "Title shortened to 60 characters", "Check on: 2027-01-30", "The metro interchange is 1.1 km away", "Parking for 410 cars and 250 two-wheelers",
  "GA4 enquiries on /contact", "Three restaurants on the 17th floor", "2. Click Settings",
];
const failed = [
  ...wrong.filter((line) => !flagged(line)).map((line) => `not noticed: ${line}`),
  ...fine.filter((line) => flagged(line)).map((line) => `wrongly refused: ${line}`),
  ...(flagged("New words. Position 3 on the plan.", "Position 3 on the plan.") ? ["refused text that was already there"] : []),
];
for (const problem of failed) console.error(`FAIL ${problem}`);
console.log(`[test-private-numbers] ${wrong.length + fine.length + 1 - failed.length} of ${wrong.length + fine.length + 1} passed`);
process.exitCode = failed.length ? 1 : 0;
