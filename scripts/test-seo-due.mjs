// Tests scripts/seo-due.sh with a pretend clock and a pretend GitHub: does an
// automatic start of the weekly agent go ahead or stop?   node scripts/test-seo-due.mjs
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const folder = mkdtempSync(join(tmpdir(), "seo-due-"));
process.on("exit", () => rmSync(folder, { recursive: true, force: true }));
// Answers like `gh api <address> --jq <filter>`, from the runs below.
writeFileSync(
  join(folder, "gh"),
  `#!/bin/bash
case "$2" in
  *workflows/seo-agent.yml/runs*) from=$(sed 's/.*%3E%3D//' <<< "$2"); jq --arg f "$from" '{workflow_runs: [.[] | select(.created_at >= $f)]}' "$RUNS" | jq -r "$4" ;;
  *) id=$(sed -E 's|.*/runs/([0-9]+)/jobs|\\1|' <<< "$2"); jq --argjson i "$id" '{jobs: [.[] | select(.id == $i) | .job]}' "$RUNS" | jq -r "$4" ;;
esac
`,
);
chmodSync(join(folder, "gh"), 0o755);

const run = (id, createdIst, worked = true, title = "SEO agent (weekly)") => ({
  id,
  created_at: new Date(`${createdIst}+05:30`).toISOString().replace(".000", ""),
  display_title: title,
  job: { name: "Measure and improve", steps: worked ? [{}] : [] },
});

function due(nowIst, runs = [], { event = "schedule", onlyIfDue = "" } = {}) {
  const output = join(folder, "output");
  const list = join(folder, "runs.json");
  writeFileSync(output, "");
  writeFileSync(list, JSON.stringify(runs));
  const result = spawnSync("bash", ["scripts/seo-due.sh"], {
    encoding: "utf8",
    env: {
      PATH: `${folder}:${process.env.PATH}`,
      RUNS: list,
      GITHUB_OUTPUT: output,
      GITHUB_EVENT_NAME: event,
      ONLY_IF_DUE: onlyIfDue,
      GITHUB_REPOSITORY: "a/b",
      GITHUB_RUN_ID: "99",
      SEO_NOW: String(Date.parse(`${nowIst}+05:30`) / 1000),
    },
  });
  return readFileSync(output, "utf8").trim() || `error ${result.stderr}`;
}

// 9 January 2027 is a Saturday.
const lastWeek = run(1, "2027-01-02T09:00:00");
const thisWeek = run(2, "2027-01-09T09:01:00");
const cases = [
  ["Saturday, nothing yet", due("2027-01-09T09:00:00", [lastWeek]), "run=true"],
  ["Saturday, one minute after the week begins", due("2027-01-09T00:01:00", [lastWeek]), "run=true"],
  ["Friday, one minute before", due("2027-01-08T23:59:00", [lastWeek]), "run=false"],
  ["first run ever", due("2027-01-09T09:00:00"), "run=true"],
  ["a backup after a good start", due("2027-01-09T10:17:00", [lastWeek, thisWeek]), "run=false"],
  ["a start that found nothing to do does not count", due("2027-01-09T10:17:00", [run(3, "2027-01-09T09:00:00", false)]), "run=true"],
  ["a data test does not count", due("2027-01-09T10:17:00", [run(4, "2027-01-09T09:00:00", true, "SEO agent (data test only)")]), "run=true"],
  ["its own run does not count", due("2027-01-09T09:00:00", [run(99, "2027-01-09T09:00:00")]), "run=true"],
  ["a full run by hand on Friday covers Saturday", due("2027-01-09T09:00:00", [run(5, "2027-01-08T15:00:00")]), "run=false"],
  ["a run by hand on Tuesday does not", due("2027-01-09T09:00:00", [run(6, "2027-01-05T15:00:00")]), "run=true"],
  ["Monday after a good Saturday", due("2027-01-11T14:00:00", [thisWeek]), "run=false"],
  ["Friday after a good Saturday", due("2027-01-15T14:00:00", [thisWeek]), "run=false"],
  ["Sunday catches up a missed Saturday", due("2027-01-10T14:00:00", [lastWeek]), "run=true"],
  ["a start by hand always goes ahead", due("2027-01-11T09:00:00", [thisWeek], { event: "workflow_dispatch" }), "run=true"],
  ["another computer stops when it is done", due("2027-01-09T11:00:00", [thisWeek], { event: "workflow_dispatch", onlyIfDue: "true" }), "run=false"],
];
const failed = cases.filter(([, got, wanted]) => got !== wanted);
for (const [label, got, wanted] of failed) console.error(`FAIL ${label}: got "${got}", wanted "${wanted}"`);
console.log(`[test-seo-due] ${cases.length - failed.length} of ${cases.length} passed`);
process.exitCode = failed.length ? 1 : 0;
