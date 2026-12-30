// Blocks changes the weekly SEO agent is not allowed to make (docs/SEO_AGENT.md).
//   node scripts/seo-guard.mjs        run from the repository root
//
// Compares the working tree with HEAD. Fails when a file outside the permitted area was
// touched, when a fact, a contact detail, a web address or the way to enquire was changed
// or removed, when too much changed at once, or when the site would gain a price, a RERA
// number, a phone number or an outside link that it does not have yet.
// Writes .seo-run/review-notes.md: new figures, claims and links the reviewer has to look at.
// Tests: node scripts/test-seo-guard.mjs

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const ALLOWED =
  /^(?:docs\/seo-log\.md|public\/llms\.txt|lib\/(?:content|metadata|routes)\.ts|components\/sections\/Static\.tsx|app\/(?:page\.tsx|(?!api\/|privacy\/)[\w-]+\/(?:[\w-]+\/)?page\.tsx))$/;
const MAX_FILES = 20;
const MAX_ADDED = 80_000; // characters; a long guide is about 8,000

const linesWith = (pattern) => (text) => text.split("\n").filter((line) => pattern.test(line)).join("\n");
/** The parts of permitted files that only a person changes. */
const FROZEN = [
  ["lib/content.ts", "sizes, amenities, distances and pictures", (text) => text.split("export const faqs")[0]],
  ["lib/content.ts", "the choices in the enquiry form", (text) => text.split("export const interests")[1]],
  ["lib/metadata.ts", "main addresses, project facts and profiles", linesWith(/site\.|_ID|canonical|PostalAddress|metres|description: '/)],
  ["components/sections/Static.tsx", "project facts, developers, footer and legal text", linesWith(/<dt>|<dd>|site\.|dangerously|E-City|Suncity|million|architectural|href="\/#|className="legal"|data-counter/)],
];
/** Parts a page may gain but not lose. */
const PARTS = /<(?:InfoPage|ContactForm|JsonLd|InnerHeader|Breadcrumb|Footer|Enquire|LeadPopup|StickyCta|Faq|Project|Plan)\b|\bhref="\/(?:contact|privacy|#enquire)"/g;
/** What makes a new page able to bring an enquiry: InfoPage ends with the enquiry strip. */
const ENQUIRE = ["<InfoPage", "<ContactForm", 'href="/contact"'];
const URLS = /\b(?:path|slug): '\/?([^']+)'/g;

const OFFICIAL = /(?:^|\.)(?:gov\.in|nic\.in|rbi\.org\.in|sabarmatiriverfront\.com|oppier\.in)$/;
const host = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\.|\.$/g, "");
  } catch {
    return url;
  }
};
const digits = (text) => text.replace(/\D/g, "").slice(-10);
const plain = (text) => text.toLowerCase().replace(/[\s,]+/g, "");
/** [what it is, how it looks, how two of them are compared]. Text that is already on the site passes. */
const BLOCKED = [
  ["a price", /(?:₹|\bRs\.?|\bINR)\s?\d[\d,]*(?:\.\d+)?(?:\s*(?:crores?|cr|lakhs?|lacs?)\b)?|\b\d[\d,]*(?:\.\d+)?\s*(?:crores?|cr|lakhs?|lacs?)\b/gi, plain],
  ["a price in structured data", /\b(?:price|lowPrice|highPrice)["']?:\s*["']?\d[\d.]*/gi, plain],
  ["a RERA number", /\b(?:PR|MAA|CAA|RAA|AG)\s?\/\s?GJ\s?\/[^\s"'`]*/gi, plain],
  ["a possession date", /\b(?:possession|handover|completion|ready)\b[^."'`\n]{0,40}\b20\d\d\b/gi, plain],
  ["a phone number", /(?:\+?91[\s\u00a0-]?|\b0)?\b[6-9]\d{4}[\s\u00a0-]?\d{5}\b/g, digits],
  ["an email address", /[\w.+-]+@[\w-]+\.[a-z][\w.-]*/gi, plain],
  ["a link to a website that is not official", /https?:\/\/[^\s"'`)<>\]]+/g, host, (url) => OFFICIAL.test(host(url))],
  ["code that loads or runs something", /<iframe\b|<script\b|\beval\(|\bfetch\(|\bprocess\.env\b|\bjavascript:|\buse client\b|\bdangerouslySetInnerHTML\b|\bimport\(/gi, plain],
  ["hidden text", /\bdisplay:\s*["']?none|\bvisibility:\s*["']?hidden|\bfontSize:\s*["']?0\b/gi, plain],
];
const NOTES = [
  ["figure", /\d+(?:[.,]\d+)*\s*(?:%|per ?cent|km|kilomet\w+|minutes?|mins?|acres?|keys|rooms?|seats?|months?|years?|sq\.?\s*(?:ft|feet|m|yd|yards?)|floors?|cars?|lakh|crore)\b/gi],
  ["claim", /\b(?:guarantee\w*|assured|appreciat\w+|yield|returns?|tax[- ]free|exempt\w*|best|largest|biggest|first|only|award\w*|approved|clear title)\b/gi],
  ["link", /https?:\/\/[^\s"'`)<>\]]+/g],
];

/**
 * Text that counts as "already on the site". The budgets in the popup are choices, not prices, and the
 * code behind the forms holds an inbox and test numbers: neither may ever reach a page.
 */
export const isSiteText = (file) =>
  file === "public/llms.txt" || (/^(?:app|lib|components)\/.*\.tsx?$/.test(file) && !/^(?:app\/api\/|lib\/server\/|lib\/(?:enquiry|useEnquiry)\.ts|components\/(?:LeadPopup|OtpStep|ContactForm)\.tsx)/.test(file));

/** before and after: file -> whole text (no entry when the file does not exist). added: file -> added lines. */
export function guard({ before, after, added, siteText }) {
  const problems = [];
  const notes = [];
  const files = [...new Set([...Object.keys(before), ...Object.keys(after)])];
  for (const file of files) {
    if (!ALLOWED.test(file)) problems.push(`not allowed to change: ${file}`);
    else if (after[file] === undefined) problems.push(`not allowed to delete: ${file}`);
  }
  for (const [file, what, part] of FROZEN)
    if (before[file] !== undefined && after[file] !== undefined && part(before[file]) !== part(after[file])) problems.push(`only a person may change this in ${file}: ${what}`);

  const tables = (text) => [...text.matchAll(/const (?:specs|sizes)\b[\s\S]*?\] as const/g)].map(([table]) => table).join("\n");
  for (const file of files.filter((name) => name.startsWith("app/")))
    if (before[file] !== undefined && after[file] !== undefined && tables(before[file]) !== tables(after[file])) problems.push(`only a person may change this in ${file}: the table of sizes and specifications`);

  for (const file of files.filter((name) => /^(?:app|components)\/.*\.tsx$/.test(name) && after[name] !== undefined)) {
    const tally = (text = "") => [...text.matchAll(PARTS)].reduce((all, [part]) => ({ ...all, [part]: (all[part] ?? 0) + 1 }), {});
    const now = tally(after[file]);
    for (const [part, times] of Object.entries(tally(before[file]))) if ((now[part] ?? 0) < times) problems.push(`${file} would lose ${part}`);
    if (file.startsWith("app/") && before[file] === undefined && !ENQUIRE.some((part) => now[part])) problems.push(`${file} is a new page without a way to enquire`);
  }
  const urls = (texts) => new Set(Object.values(texts).flatMap((text) => [...text.matchAll(URLS)].map(([, url]) => url)));
  const kept = urls(after);
  for (const file of files) {
    const path = before[file] === undefined && file.match(/^app\/(.+)\/page\.tsx$/)?.[1];
    if (path && !(after["lib/routes.ts"] ?? "").includes(`path: '/${path}'`)) problems.push(`${file} is a new page that is missing in lib/routes.ts`);
  }
  for (const url of urls(before)) if (!kept.has(url)) problems.push(`the address ${url} would disappear`);

  if (files.length > MAX_FILES) problems.push(`too many files changed at once (more than ${MAX_FILES})`);
  const known = new Map(BLOCKED.map(([label, pattern, same]) => [label, new Set([...siteText.matchAll(pattern)].map(([text]) => same(text)))]));
  const knownText = plain(siteText);
  let length = 0;
  for (const [file, lines] of Object.entries(added)) {
    if (file === "docs/seo-log.md") continue;
    for (const line of lines) {
      length += line.length;
      for (const [label, pattern, same, fine] of BLOCKED)
        for (const [text] of line.matchAll(pattern))
          if (!known.get(label).has(same(text)) && !fine?.(text)) problems.push(`${file} would add ${label}: "${text.trim().slice(0, 80)}"`);
      for (const [label, pattern] of NOTES)
        for (const match of line.matchAll(pattern)) {
          const around = line.slice(Math.max(0, match.index - 80), match.index + 120).trim();
          if (!knownText.includes(plain(label === "claim" ? around : match[0]))) notes.push(`${label} "${match[0].trim()}" in ${file}: ${around}`);
        }
    }
  }
  if (length > MAX_ADDED) problems.push(`too much text changed at once (more than ${MAX_ADDED} characters)`);
  return { problems: [...new Set(problems)], notes: [...new Set(notes)] };
}

function main() {
  const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const list = (...args) => git(...args).split("\0").filter(Boolean);
  const untracked = list("ls-files", "-z", "--others", "--exclude-standard");
  const tracked = list("diff", "-z", "--no-renames", "--name-only", "HEAD");
  const inHead = new Set(list("ls-tree", "-r", "-z", "--name-only", "HEAD"));
  const before = {};
  const after = {};
  const added = {};
  for (const file of new Set([...tracked, ...untracked])) {
    const text = existsSync(file) ? readFileSync(file, "utf8") : undefined;
    if (inHead.has(file)) before[file] = git("show", `HEAD:${file}`);
    if (text !== undefined) after[file] = text;
    if (text === undefined) continue;
    const old = new Set((before[file] ?? "").split("\n"));
    added[file] = text.split("\n").filter((line) => !old.has(line));
  }
  const siteText = [...inHead]
    .filter(isSiteText)
    .map((file) => git("show", `HEAD:${file}`))
    .join("\n");
  const { problems, notes } = guard({ before, after, added, siteText });
  if (existsSync(".seo-run") || notes.length) {
    mkdirSync(".seo-run", { recursive: true });
    writeFileSync(".seo-run/review-notes.md", notes.map((note) => `- ${note}\n`).join(""));
  }
  if (problems.length) {
    console.error(`[seo-guard] FAIL\n  ${problems.join("\n  ")}`);
    process.exit(1);
  }
  console.log(`[seo-guard] PASS: ${Object.keys(after).length} changed file(s), ${notes.length} thing(s) for the reviewer`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
