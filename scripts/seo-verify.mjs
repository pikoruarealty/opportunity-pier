// Every check before a change may go live, in one command: npm run seo:verify
// 1. tests of the checks themselves  2. production build, types included
// 3. SEO audit of every page on a temporary local server  4. private numbers
// Used by .github/workflows/ci.yml and by the weekly SEO agent. Stops at the first failure.

import { spawn, spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";

const PORT = process.env.SEO_VERIFY_PORT ?? "3210";
const LOCAL = `http://localhost:${PORT}`;
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };

function step(label, command, args) {
  console.log(`\n[seo-verify] ${label}`);
  const { status } = spawnSync(command, args, { stdio: "inherit", env });
  if (status !== 0) {
    console.error(`[seo-verify] FAIL: ${label}`);
    process.exit(status ?? 1);
  }
}
const answers = async () => {
  try {
    return (await fetch(`${LOCAL}/robots.txt`)).ok;
  } catch {
    return false;
  }
};

for (const test of readdirSync("scripts").filter((name) => /^test-.*\.mjs$/.test(name)).sort()) step(test, "node", [`scripts/${test}`]);
// The build downloads the two fonts from Google. If only that download fails, try once more.
const build = () => {
  const { status, stdout = "", stderr = "" } = spawnSync("npm", ["run", "build"], { encoding: "utf8", env, maxBuffer: 64 * 1024 * 1024 });
  process.stdout.write(stdout + stderr);
  return { ok: status === 0, fonts: /next\/font|fonts\.(googleapis|gstatic)\.com/.test(stdout + stderr) };
};
console.log("\n[seo-verify] build");
let built = build();
if (!built.ok && built.fonts) {
  console.log("\n[seo-verify] the fonts could not be downloaded, building once more");
  await new Promise((resolve) => setTimeout(resolve, 10_000));
  built = build();
}
if (!built.ok) {
  console.error("[seo-verify] FAIL: build");
  process.exit(1);
}

console.log(`\n[seo-verify] SEO audit on ${LOCAL}`);
if (await answers()) {
  console.error(`[seo-verify] FAIL: something else already runs on port ${PORT}. Set SEO_VERIFY_PORT to a free one.`);
  process.exit(1);
}
const server = spawn("npx", ["next", "start", "-p", PORT], { env, stdio: "ignore", detached: true });
let status = 1;
try {
  for (let i = 0; i < 120 && !(await answers()); i += 1) await new Promise((resolve) => setTimeout(resolve, 500));
  status = spawnSync("node", ["scripts/audit-seo.mjs", LOCAL], { stdio: "inherit", env }).status ?? 1;
} finally {
  try {
    process.kill(-server.pid);
  } catch {
    server.kill();
  }
}
if (status !== 0) {
  console.error("[seo-verify] FAIL: SEO audit");
  process.exit(status);
}
step("private numbers", "node", ["scripts/check-private-numbers.mjs"]);
console.log("\n[seo-verify] PASS");
