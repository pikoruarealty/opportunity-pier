// Tests scripts/seo-guard.mjs with made-up changes to the real files. The changes look for
// the shape of the code, not for texts, so ordinary edits never break this test.
//   node scripts/test-seo-guard.mjs
import { readFileSync } from "node:fs";
import { guard, isSiteText } from "./seo-guard.mjs";

const read = (file) => readFileSync(file, "utf8");
const FAQ = "lib/content.ts";
const META = "lib/metadata.ts";
const ROUTES = "lib/routes.ts";
const HOME = "components/sections/Static.tsx";
const siteText = [FAQ, META, ROUTES, HOME, "lib/site.ts", "app/offices/page.tsx", "public/llms.txt"].map(read).join("\n");

/** Replaces text in a real file and runs the guard on the result. */
function edit(file, from, to) {
  const before = read(file);
  const after = before.replace(from, to);
  if (after === before) throw new Error(`the test for ${file} changed nothing: ${from}`);
  const old = new Set(before.split("\n"));
  return guard({ before: { [file]: before }, after: { [file]: after }, added: { [file]: after.split("\n").filter((line) => !old.has(line)) }, siteText });
}
const say = (text) => edit(FAQ, "export const faqs = [\n", `export const faqs = [\n  ['New?', '${text}'],\n`);
const touch = (file, before = "old") => guard({ before: { [file]: before }, after: { [file]: "new" }, added: { [file]: ["new"] }, siteText });
function page(text, listed = true) {
  const routes = read(ROUTES);
  const now = listed ? routes.replace("\n]", "\n  { path: '/guides/new', updated: '2099-01-01', priority: 0.6 },\n]") : routes;
  return guard({ before: { [ROUTES]: routes }, after: { [ROUTES]: now, "app/guides/new/page.tsx": text }, added: { "app/guides/new/page.tsx": text.split("\n") }, siteText });
}
const passes = (label, result) => [label, !result.problems.length, result];
const blocks = (label, result, because) => [label, result.problems.some((problem) => problem.includes(because)), result];

const cases = [
  passes("a normal answer", say("Every level overlooks the Sabarmati.")),
  passes("a size that is already on the site", say("Offices start from 1,500 sq ft saleable area.")),
  passes("the total area, which is in lakh sq ft", say("The tower has 11.75 lakh sq ft of saleable area.")),
  passes("an official link", say("Look it up at https://gujrera.gujarat.gov.in.")),
  passes("the riverfront company", say("See https://sabarmatiriverfront.com/the-project.")),
  passes("a new title", edit("app/offices/page.tsx", /title: '[^']*'/, "title: 'A title only this test uses'")),
  passes("a new date in the sitemap", edit(ROUTES, /updated: '[\d-]+'/, "updated: '2099-01-01'")),
  passes("more structured data", edit(META, "    mainEntity: faqs", "    inLanguage: 'en-IN',\n    mainEntity: faqs")),
  passes("a new heading on the home page", edit(HOME, "Built to run a full working day.", "Made for a full working day.")),
  passes("the change log", touch("docs/seo-log.md")),
  passes("a new guide in the shared frame", page("<InfoPage {...meta} />")),
  blocks("a new price", say("Offices start at ₹90 lakh."), "a price"),
  blocks("a budget from the popup is not a price", say("Offices from ₹1 Cr."), "a price"),
  blocks("a price per sq ft", say("Rs 9,500 per sq ft."), "a price"),
  blocks("a RERA number", say("RERA: PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/CAA01234"), "a RERA number"),
  blocks("a possession date", say("Possession is planned by December 2029."), "a possession date"),
  blocks("a phone number", say("Call 98765 43210."), "a phone number"),
  blocks("an email address", say("Write to sales@example.com."), "an email address"),
  blocks("a portal link", say("See https://www.99acres.com/ashram-road."), "not official"),
  blocks("a look-alike official link", say("See https://gujrera.gov.in.example.com/x."), "not official"),
  blocks("an embedded page", say("<iframe src=x>"), "code that loads"),
  blocks("hidden words", page('<InfoPage /><p style={{ display: "none" }}>offices</p>'), "hidden text"),
  blocks("a new page without a way to enquire", page("<main />"), "without a way to enquire"),
  blocks("a new page that no list knows", page("<InfoPage {...meta} />", false), "missing in lib/routes.ts"),
  blocks("a unit size", edit(FAQ, /'1,500–4,000 sq ft'/, "'1,000–4,000 sq ft'"), "only a person"),
  blocks("the table of sizes on a page", edit("app/price-and-floor-plans/page.tsx", "'1,500 to 2,500 sq ft'", "'1,500 to 4,000 sq ft'"), "only a person"),
  blocks("a distance", edit(FAQ, /interchange', [\d.]+/, "interchange', 0.1"), "only a person"),
  blocks("the choices in the form", edit(FAQ, "'Not sure yet'] as const", "'Other'] as const"), "only a person"),
  blocks("the height in structured data", edit(META, /[\d.]+ metres/, "99 metres"), "only a person"),
  blocks("the main address of the pages", edit(META, "canonical: pageUrl(slug)", "canonical: site.url"), "only a person"),
  blocks("the facts table on the home page", edit(HOME, /<dd>Four basements<\/dd>/, "<dd>Five basements</dd>"), "only a person"),
  blocks("what a developer has built", edit(HOME, /\d+\+ projects/, "99+ projects"), "only a person"),
  blocks("a page that disappears", edit(ROUTES, "path: '/retail'", "path: '/shops'"), "would disappear"),
  blocks("a page that loses its enquiry section", edit("app/offices/page.tsx", "<InfoPage", "<main"), "would lose <InfoPage"),
  ...["components/LeadPopup.tsx", "components/ContactForm.tsx", "components/Analytics.tsx", "components/InfoPage.tsx", "lib/site.ts", "lib/enquiry.ts", "lib/useEnquiry.ts", "lib/server/brevo.ts", "app/api/enquiry/route.ts", "app/api/otp/route.ts", "app/layout.tsx", "app/globals.css", "app/privacy/page.tsx", "app/robots.ts", "app/sitemap.ts", "scripts/seo-guard.mjs", "docs/SEO_AGENT.md", ".github/workflows/seo-agent.yml", "package.json", "next.config.ts", "public/other.txt"].map((file) => blocks(file, touch(file), "not allowed to change")),
  blocks("a deleted file", guard({ before: { "app/retail/page.tsx": "x" }, after: {}, added: {}, siteText }), "not allowed to delete"),
  blocks("far too much text", say("word ".repeat(20_000)), "too much text"),
  ["the popup and the code behind the forms are not site text", ["components/LeadPopup.tsx", "lib/server/brevo.ts", "lib/enquiry.ts", "app/api/otp/route.ts"].every((file) => !isSiteText(file)) && isSiteText("app/offices/page.tsx"), { problems: [] }],
  ["a new figure is shown to the reviewer", say("The airport is 42 km away.").notes.some((note) => note.includes("42 km")), { problems: [] }],
  ["a claim is shown to the reviewer", say("The best offices in Gujarat.").notes.some((note) => note.startsWith('claim "best"')), { problems: [] }],
];
const failed = cases.filter(([, ok]) => !ok);
for (const [label, , { problems }] of failed) console.error(`FAIL ${label}: ${JSON.stringify(problems)}`);
console.log(`[test-seo-guard] ${cases.length - failed.length} of ${cases.length} passed`);
process.exitCode = failed.length ? 1 : 0;
