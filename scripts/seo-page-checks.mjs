// Compares our key pages with the pages that compete for the same searches, and
// measures our mobile speed with Lighthouse. Public pages only, no credentials.
//
// Writes data/seo/competitors.json and data/seo/speed.json (git-ignored).
// A page that blocks us or times out is recorded as an error, never fatal.
// Rival lists come from the research on 2026-12-30; the agent may suggest new
// rivals in its PR, but this file is only changed by a human.

import { execFile } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const OUT_DIR = "data/seo";
const SITE = "https://www.oppier.in";
const LIGHTHOUSE = "lighthouse@13.9.1";
const SPEED_PAGES = ["", "/offices", "/price-and-floor-plans"];

// Rivals per search topic. Add pages found during research when they rank above us.
const TOPICS = [
  {
    topic: "The project name (The Opportunity Pier, Oppier)",
    ours: ["", "/price-and-floor-plans", "/about", "/location"],
    rivals: [
      "https://deshgujarat.com/2024/10/29/srfdcl-auctions-development-rights-for-riverfront-plot-for-rs-156-crore",
      "https://www.realestateindia.com/projects/sun-westbank-by-sun-builders-group-in-ashram-road-ahmedabad-pjid-33536/",
    ],
  },
  {
    topic: "Offices on the riverfront, Ashram Road and in Ahmedabad",
    ours: ["/offices", "/corporate-offices"],
    rivals: [
      "https://www.realestateindia.com/ahmedabad-property/office-space-for-sale.htm",
      "https://www.realestateindia.com/ahmedabad-property/office-space-for-sale-in-ashram-road-price-1-crore-to-2-crores.htm",
      "https://www.squareyards.com/ashram-road-in-ahmedabad-overview-79457",
    ],
  },
  {
    topic: "Shops, showrooms and restaurant space",
    ours: ["/retail", "/restaurant-space"],
    rivals: [
      "https://www.squareyards.com/sale/commercial-properties-in-paldi-ahmedabad",
      "https://www.realestateindia.com/ahmedabad-property/showroom-for-sale.htm",
      "https://houssed.com/property/commercial-restaurant-space-for-resale-in-ashram-road-ellisbridge-ahmedabad-45762",
    ],
  },
  {
    topic: "The Sabarmati Riverfront as a business address",
    ours: ["/location", "/guides/leasehold-vs-freehold-office"],
    rivals: [
      "https://www.squareyards.com/blog/sabarmati-riverfront-ahmedabad-real-estate",
      "https://housivity.com/blog/sabarmati-riverfront-and-metro-phase-2-transforming-urban-living-in-ahmedabad",
      "https://www.nbmcw.com/news/sabarmati-riverfront-phase-ii-gets-180-high-rises.html",
    ],
  },
];

const strip = (html) =>
  html
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const count = (html, pattern) => (html.match(pattern) ?? []).length;

async function outline(url) {
  try {
    const response = await fetch(url, {
      headers: { "user-agent": "Mozilla/5.0 (compatible; seo-page-check/1.0)", accept: "text/html" },
      signal: AbortSignal.timeout(25_000),
    });
    if (!response.ok) return { url, error: `HTTP ${response.status}` };
    const html = await response.text();
    const text = strip(html);
    const schema = new Set();
    for (const [, json] of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi))
      for (const [, type] of json.matchAll(/"@type"\s*:\s*"([^"]+)"/g)) schema.add(type);
    return {
      url,
      title: strip(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? ""),
      words: text.split(" ").length,
      images: count(html, /<img\b/gi),
      tables: count(html, /<table\b/gi),
      faqItems: count(html, /<details\b/gi) + count(html, /"@type"\s*:\s*"Question"/g),
      showsPrices: /₹\s?\d|Rs\.?\s?\d|\d\s?(?:cr|crore|lakh)\b/i.test(text),
      mentionsRera: /\bRERA\b/i.test(text),
      mentionsPossession: /possession/i.test(text),
      mentionsCarpetArea: /carpet area/i.test(text),
      schema: [...schema],
      headings: [...html.matchAll(/<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/gi)]
        .map(([, level, heading]) => `h${level}: ${strip(heading)}`)
        .slice(0, 60),
    };
  } catch (error) {
    return { url, error: error.cause?.code ?? error.message };
  }
}

async function speed(path) {
  const file = join(OUT_DIR, "lighthouse.tmp.json");
  try {
    await run(
      "npx",
      [
        "--yes",
        LIGHTHOUSE,
        `${SITE}${path}`,
        "--quiet",
        "--chrome-flags=--headless=new --no-sandbox",
        "--only-categories=performance,accessibility,seo,best-practices",
        "--output=json",
        `--output-path=${file}`,
      ],
      { timeout: 150_000 },
    );
    const { categories, audits } = JSON.parse(readFileSync(file, "utf8"));
    return {
      path,
      scores: Object.fromEntries(Object.values(categories).map(({ id, score }) => [id, Math.round(score * 100)])),
      largestContentfulPaint: audits["largest-contentful-paint"].displayValue,
      layoutShift: audits["cumulative-layout-shift"].displayValue,
      blockingTime: audits["total-blocking-time"].displayValue,
      failedAudits: Object.values(audits)
        .filter((audit) => audit.score !== null && audit.score < 0.5)
        .map((audit) => audit.title),
    };
  } catch (error) {
    // The first line only repeats the command; the reason is in what Lighthouse printed.
    const reason = String(error.stderr ?? "").split("\n").find((line) => /error|unable|failed/i.test(line) && !/^\s*at /.test(line));
    return { path, error: (reason ?? String(error.message).split("\n")[0]).trim().slice(0, 200) };
  } finally {
    rmSync(file, { force: true });
  }
}

mkdirSync(OUT_DIR, { recursive: true });
const topics = await Promise.all(
  TOPICS.map(async ({ topic, ours, rivals }) => ({
    topic,
    ours: await Promise.all(ours.map((path) => outline(`${SITE}${path}`))),
    rivals: await Promise.all(rivals.map(outline)),
  })),
);
writeFileSync(join(OUT_DIR, "competitors.json"), `${JSON.stringify(topics, null, 2)}\n`);

// One at a time: parallel runs slow each other down and distort the scores.
const speeds = [];
if (process.env.SKIP_LIGHTHOUSE !== "1") for (const path of SPEED_PAGES) speeds.push(await speed(path));
writeFileSync(join(OUT_DIR, "speed.json"), `${JSON.stringify(speeds, null, 2)}\n`);

const pages = topics.flatMap(({ ours, rivals }) => [...ours, ...rivals]);
console.log(`[seo-pages] compared ${pages.filter((page) => !page.error).length} of ${pages.length} pages`);
console.log(`[seo-pages] speed measured on ${speeds.filter((page) => !page.error).length} of ${speeds.length} pages`);
for (const page of [...pages, ...speeds].filter((item) => item.error))
  console.log(`[seo-pages] skipped ${page.url ?? page.path}: ${page.error}`);
