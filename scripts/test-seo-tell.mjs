// Tests scripts/seo-tell.sh with a pretend GitHub: does every way a weekly run can end
// reach the owner with the right message?   node scripts/test-seo-tell.mjs
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const folder = mkdtempSync(join(tmpdir(), "seo-tell-"));
process.on("exit", () => rmSync(folder, { recursive: true, force: true }));
// Writes down every call; answers a list of issues with $OPEN, a new issue with 77, and
// whether the repository is private with $PRIVATE.
writeFileSync(
  join(folder, "gh"),
  `#!/bin/bash
printf '%s\\n' "$*" >> "$CALLS"
case "$*" in *"issues?state=open"*) echo "$OPEN" ;; *"/issues -f title="*) echo 77 ;; *"--jq .private") echo "$PRIVATE" ;; esac
`,
);
chmodSync(join(folder, "gh"), 0o755);

const S = "success";
const good = { DUE: S, AGENT: S, REVIEW: S, VERIFY: S, PROPOSE: S, PUBLISH: S, LIVE: S, UNDO: "skipped", VERDICT: "approve", PR: "9" };
const stopped = { REVIEW: "skipped", VERIFY: "skipped", PROPOSE: "skipped", PUBLISH: "skipped", LIVE: "skipped", PR: "", VERDICT: "" };

function tell(results, open = "", isPrivate = false) {
  const calls = join(folder, "calls");
  writeFileSync(calls, "");
  const run = spawnSync("bash", ["scripts/seo-tell.sh"], {
    encoding: "utf8",
    env: { PATH: `${folder}:${process.env.PATH}`, CALLS: calls, OPEN: open, PRIVATE: String(isPrivate), GH_REPO: "a/b", NOTIFY: "owner", RUN_URL: "https://run", ...good, ...results },
  });
  return run.status === 0 ? readFileSync(calls, "utf8") : `exit ${run.status}: ${run.stderr}`;
}

const cases = [
  ["live", tell({}), ["issues/9/assignees", "issues/9/comments", "@owner", "live now"]],
  ["held by the reviewer", tell({ VERDICT: "hold", PUBLISH: "skipped", LIVE: "skipped" }), ["issues/9/assignees", "waiting for you", "not sure"]],
  ["publishing switched off", tell({ PUBLISH: "skipped", LIVE: "skipped" }), ["waiting for you", "switched off", 'To put it live, press "Merge']],
  ["only the owner can put it live", tell({ PUBLISH: "skipped", LIVE: "skipped" }, "", true), ["waiting for you", 'To put it live, ask **a** to press "Merge']],
  ["approved but not merged", tell({ PUBLISH: "failure", LIVE: "skipped" }), ["waiting for you", "could not be published"]],
  ["refused by Vercel", tell({ LIVE: "failure", REFUSED: "true" }), ["issues/9/assignees", "issues/9/comments", "merged, but not live", "Create Deployment"]],
  ["taken back", tell({ LIVE: "failure", UNDO: S }), ["/issues -f title=", "assignees[]=owner", "taken back automatically"]],
  ["taking back failed", tell({ LIVE: "failure", UNDO: "failure" }), ["look now"]],
  ["the agent failed", tell({ ...stopped, AGENT: "failure" }), ["/issues -f title=", "@owner", "making the changes"]],
  ["the agent ran out of time", tell({ ...stopped, AGENT: "cancelled" }), ["making the changes"]],
  ["the reviewer failed", tell({ ...stopped, REVIEW: "failure" }), ["second Claude"]],
  ["the tests failed", tell({ ...stopped, REVIEW: S, VERIFY: "failure" }), ["final tests"]],
  ["no pull request", tell({ ...stopped, REVIEW: S, VERIFY: S, PROPOSE: "failure", VERDICT: "approve" }), ["opening the pull request"]],
  ["the due check failed", tell({ ...stopped, DUE: "failure", AGENT: "skipped" }), ["next start time"]],
  ["a second failure reuses the open issue", tell({ ...stopped, AGENT: "failure" }, "5"), ["issues/5/comments"]],
  ["nothing to change", tell({ ...stopped }), ["nothing to change", "issues/77 -f state=closed"]],
];
const failed = cases.filter(([, calls, wanted]) => !wanted.every((text) => calls.includes(text)));
for (const [label, calls, wanted] of failed) console.error(`FAIL ${label}: wanted ${JSON.stringify(wanted)}, got:\n${calls}`);
console.log(`[test-seo-tell] ${cases.length - failed.length} of ${cases.length} passed`);
process.exitCode = failed.length ? 1 : 0;
