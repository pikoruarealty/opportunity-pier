// Pulls search and analytics data for the weekly SEO agent into data/seo/.
// That folder is git-ignored: the data is private and never goes into the repository.
//
// Sources (all read-only):
//   - Google Search Console: queries, pages, query+page and devices for the last
//     28 days and the 28 days before that, so changes can be measured.
//   - Google URL Inspection: whether each page in the live sitemap is indexed.
//   - Google Analytics 4 (Data API): landing pages, sources (including AI
//     assistants), devices, all events, and enquiries (generate_lead) by
//     landing page, page, source and device; WhatsApp clicks and calls
//     by landing page; enquiries by popup or page form, if
//     the event parameter "lead_source" is registered as a custom dimension.
//   - Google Analytics Admin API: whether generate_lead is a key event.
//
// Environment:
//   GOOGLE_SA_KEY     service-account JSON (the whole file contents)
//   GSC_SITE_URL      "https://www.oppier.in/" or "sc-domain:oppier.in"
//   GA4_PROPERTY_ID   numeric GA4 property id, e.g. "412345678"
//
// Any source whose credentials are missing or failing is skipped with a note,
// so the agent can still run code-only audits. No dependencies: Node's crypto.
// The console output says WHETHER things worked, never how many visits or
// enquiries there were.

import { createSign } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT_DIR = "data/seo";
const DAY = 24 * 60 * 60 * 1000;
// Search Console data lags by ~2-3 days; end the window where data is complete.
const LAG_DAYS = 3;
const WINDOW_DAYS = 28;
const ROW_LIMIT = 1000;
const SITEMAP_URL = "https://www.oppier.in/sitemap.xml";
// Both are sent by components/Analytics.tsx: the first after an enquiry was saved. The site shows no
// phone or WhatsApp number yet, so the other two stay empty until it does.
const LEAD_EVENT = "generate_lead";
const CONTACT_EVENTS = ["whatsapp_click", "phone_click"];

// The same Google service account also reads other websites. This script must never
// mix them up, so it refuses a Search Console or GA4 property of any other site.
const DOMAIN = "oppier.in";
const isThisSite = (value) => {
  const host = String(value ?? "").trim().replace(/^sc-domain:/, "").replace(/^https?:\/\//, "").replace(/\/.*$/, "").toLowerCase();
  return host === DOMAIN || host === `www.${DOMAIN}`;
};

const AI_SOURCES =
  /chatgpt|openai|perplexity|gemini|bard|copilot|claude|anthropic|you\.com|phind|deepseek|meta\.ai/i;

const isoDate = (d) => d.toISOString().slice(0, 10);

function windows() {
  const end = new Date(Date.now() - LAG_DAYS * DAY);
  const start = new Date(end.getTime() - (WINDOW_DAYS - 1) * DAY);
  const prevEnd = new Date(start.getTime() - DAY);
  const prevStart = new Date(prevEnd.getTime() - (WINDOW_DAYS - 1) * DAY);
  return {
    current: { startDate: isoDate(start), endDate: isoDate(end) },
    previous: { startDate: isoDate(prevStart), endDate: isoDate(prevEnd) },
  };
}

// Every request has a time limit and one retry, so a stuck connection cannot hold up the run.
async function request(url, options = {}, timeoutMs = 45_000) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs) });
      if (attempt === 2 || (response.status !== 429 && response.status < 500)) return response;
    } catch (error) {
      if (attempt === 2) throw new Error(`${new URL(url).pathname.split("/").slice(-1)[0]} -> ${error.name}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 3_000));
  }
}

const tokens = new Map();
async function accessToken(serviceAccount, scope) {
  if (tokens.has(scope)) return tokens.get(scope);
  const now = Math.floor(Date.now() / 1000);
  const b64 = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const unsigned = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({
    iss: serviceAccount.client_email,
    scope,
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = createSign("RSA-SHA256").update(unsigned).sign(serviceAccount.private_key, "base64url");
  const response = await request("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${signature}`,
    }),
  });
  if (!response.ok) throw new Error(`token request failed: HTTP ${response.status}`);
  const token = (await response.json()).access_token;
  tokens.set(scope, token);
  return token;
}

// Error text from Google is shortened so a log line cannot grow into a data dump.
const apiError = async (url, response) =>
  new Error(`${new URL(url).pathname.split("/").slice(-1)[0]} -> HTTP ${response.status} ${(await response.text()).replace(/\s+/g, " ").slice(0, 200)}`);

async function postJson(url, token, body, timeoutMs) {
  const response = await request(url, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  }, timeoutMs);
  if (!response.ok) throw await apiError(url, response);
  return response.json();
}

async function getJson(url, token) {
  const response = await request(url, { headers: { authorization: `Bearer ${token}` } });
  if (!response.ok) throw await apiError(url, response);
  return response.json();
}

async function searchConsole(serviceAccount, siteUrl, range) {
  const token = await accessToken(serviceAccount, "https://www.googleapis.com/auth/webmasters.readonly");
  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`;
  const query = async (dimensions, dates) => {
    const result = await postJson(url, token, { ...dates, dimensions, rowLimit: ROW_LIMIT });
    return (result.rows ?? []).map((row) => ({
      ...Object.fromEntries(dimensions.map((d, i) => [d, row.keys[i]])),
      clicks: row.clicks,
      impressions: row.impressions,
      ctr: Number(row.ctr.toFixed(4)),
      position: Number(row.position.toFixed(1)),
    }));
  };
  return {
    range,
    current: {
      queries: await query(["query"], range.current),
      pages: await query(["page"], range.current),
      queryPages: await query(["query", "page"], range.current),
      devices: await query(["device"], range.current),
    },
    previous: {
      queries: await query(["query"], range.previous),
      pages: await query(["page"], range.previous),
      queryPages: await query(["query", "page"], range.previous),
    },
  };
}

// Index status of every sitemap page. Google allows 2,000 inspections a day, but
// answers them roughly one at a time (about 7 seconds each), so only a few are asked
// at once. Pages left when the time is up are marked as not checked in this run.
const INSPECT_AT_ONCE = 4;
const INSPECT_SECONDS = Number(process.env.SEO_INSPECT_SECONDS) || 600;
async function indexStatus(serviceAccount, siteUrl) {
  const token = await accessToken(serviceAccount, "https://www.googleapis.com/auth/webmasters.readonly");
  const sitemap = await request(SITEMAP_URL);
  if (!sitemap.ok) throw new Error(`sitemap -> HTTP ${sitemap.status}`);
  const urls = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  const deadline = Date.now() + INSPECT_SECONDS * 1000;
  const pages = [];
  for (let i = 0; i < urls.length; i += INSPECT_AT_ONCE) {
    const batch = urls.slice(i, i + INSPECT_AT_ONCE).map(async (inspectionUrl) => {
      if (Date.now() > deadline) return { url: inspectionUrl, error: "not checked in this run (time limit)" };
      try {
        const { inspectionResult } = await postJson(
          "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect",
          token,
          { inspectionUrl, siteUrl },
          90_000,
        );
        const status = inspectionResult.indexStatusResult ?? {};
        return {
          url: inspectionUrl,
          verdict: status.verdict,
          coverage: status.coverageState,
          lastCrawl: status.lastCrawlTime,
          googleCanonical: status.googleCanonical,
          userCanonical: status.userCanonical,
          richResults: inspectionResult.richResultsResult?.verdict,
        };
      } catch (error) {
        return { url: inspectionUrl, error: error.message };
      }
    });
    pages.push(...(await Promise.all(batch)));
  }
  return pages;
}

// Stops before any figure is read if the GA4 property belongs to another website.
async function checkProperty(serviceAccount, propertyId) {
  const token = await accessToken(serviceAccount, "https://www.googleapis.com/auth/analytics.readonly");
  const { dataStreams = [] } = await getJson(`https://analyticsadmin.googleapis.com/v1beta/properties/${propertyId}/dataStreams`, token);
  if (!dataStreams.some((stream) => isThisSite(stream.webStreamData?.defaultUri)))
    throw new Error(`GA4_PROPERTY_ID is not the property of ${DOMAIN}`);
}

async function analytics(serviceAccount, propertyId, range, notes) {
  const token = await accessToken(serviceAccount, "https://www.googleapis.com/auth/analytics.readonly");
  const url = `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`;
  const report = async (dimensions, metrics, dates, dimensionFilter) => {
    const result = await postJson(url, token, {
      dateRanges: [dates],
      dimensionFilter,
      dimensions: dimensions.map((name) => ({ name })),
      metrics: metrics.map((name) => ({ name })),
      limit: ROW_LIMIT,
    });
    return (result.rows ?? []).map((row) => ({
      ...Object.fromEntries(dimensions.map((d, i) => [d, row.dimensionValues[i].value])),
      ...Object.fromEntries(metrics.map((m, i) => [m, Number(row.metricValues[i].value)])),
    }));
  };
  const landingMetrics = ["sessions", "engagedSessions", "keyEvents"];
  const leadsOnly = { filter: { fieldName: "eventName", stringFilter: { matchType: "EXACT", value: LEAD_EVENT } } };
  const contactOnly = { filter: { fieldName: "eventName", inListFilter: { values: CONTACT_EVENTS } } };
  const optional = async (label, run) => {
    try {
      return await run();
    } catch (error) {
      notes.push(`GA4 ${label} skipped: ${error.message}`);
      return null;
    }
  };

  const sources = await report(["sessionSource", "sessionMedium"], landingMetrics, range.current);
  return {
    range,
    current: {
      landingPages: await report(["landingPage"], landingMetrics, range.current),
      sources,
      aiAssistantReferrals: sources.filter((row) => AI_SOURCES.test(row.sessionSource)),
      devices: await report(["deviceCategory"], landingMetrics, range.current),
      events: await report(["eventName", "isKeyEvent"], ["eventCount"], range.current),
      // eventCount counts every enquiry, whether or not it is marked as a key event yet.
      enquiriesByLandingPage: await report(["landingPage"], ["eventCount"], range.current, leadsOnly),
      enquiriesByPage: await report(["pagePath"], ["eventCount"], range.current, leadsOnly),
      enquiriesBySource: await report(["sessionSource", "sessionMedium"], ["eventCount"], range.current, leadsOnly),
      enquiriesByDevice: await report(["deviceCategory"], ["eventCount"], range.current, leadsOnly),
      contactClicksByLandingPage: await report(["landingPage", "eventName"], ["eventCount"], range.current, contactOnly),
      // "popup" or "page". Needs the event parameter "lead_source" registered as an
      // event-scoped custom dimension.
      enquiriesByForm: await optional("enquiries by form", () =>
        report(["customEvent:lead_source"], ["eventCount"], range.current, leadsOnly),
      ),
    },
    previous: {
      landingPages: await report(["landingPage"], landingMetrics, range.previous),
      sources: await report(["sessionSource", "sessionMedium"], landingMetrics, range.previous),
      enquiriesByLandingPage: await report(["landingPage"], ["eventCount"], range.previous, leadsOnly),
      enquiriesBySource: await report(["sessionSource", "sessionMedium"], ["eventCount"], range.previous, leadsOnly),
      contactClicksByLandingPage: await report(["landingPage", "eventName"], ["eventCount"], range.previous, contactOnly),
    },
  };
}

// Whether the enquiry event is configured as a key event (Admin API, read-only).
async function keyEventSetup(serviceAccount, propertyId) {
  const token = await accessToken(serviceAccount, "https://www.googleapis.com/auth/analytics.readonly");
  const result = await getJson(`https://analyticsadmin.googleapis.com/v1beta/properties/${propertyId}/keyEvents`, token);
  const names = (result.keyEvents ?? []).map((event) => event.eventName);
  return { keyEvents: names, leadEventIsKeyEvent: names.includes(LEAD_EVENT) };
}

async function main() {
  const range = windows();
  const snapshot = { generatedAt: new Date().toISOString(), leadEvent: LEAD_EVENT, notes: [] };

  let serviceAccount = null;
  if (process.env.GOOGLE_SA_KEY) {
    try {
      serviceAccount = JSON.parse(process.env.GOOGLE_SA_KEY);
    } catch {
      snapshot.notes.push("GOOGLE_SA_KEY is not valid JSON; Google sources skipped.");
    }
  } else {
    snapshot.notes.push("GOOGLE_SA_KEY not set; Google sources skipped.");
  }

  const siteUrl = process.env.GSC_SITE_URL?.trim();
  const propertyId = process.env.GA4_PROPERTY_ID?.trim();
  const collect = async (label, run) => {
    try {
      return await run();
    } catch (error) {
      snapshot.notes.push(`${label} failed: ${error.message}`);
      return undefined;
    }
  };
  const work = [];

  if (serviceAccount && siteUrl && !isThisSite(siteUrl)) {
    snapshot.notes.push(`GSC_SITE_URL is not ${DOMAIN}; Search Console skipped.`);
  } else if (serviceAccount && siteUrl) {
    work.push(
      collect("Search Console", async () => {
        snapshot.searchConsole = await searchConsole(serviceAccount, siteUrl, range);
      }),
      collect("Index status", async () => {
        snapshot.indexStatus = await indexStatus(serviceAccount, siteUrl);
      }),
    );
  } else if (serviceAccount) {
    snapshot.notes.push("GSC_SITE_URL not set; Search Console skipped.");
  }

  if (serviceAccount && propertyId) {
    work.push(
      collect("GA4", async () => {
        await checkProperty(serviceAccount, propertyId);
        snapshot.analytics = await analytics(serviceAccount, propertyId, range, snapshot.notes);
        await collect("GA4 Admin API (key events)", async () => {
          snapshot.keyEventSetup = await keyEventSetup(serviceAccount, propertyId);
        });
      }),
    );
  } else if (serviceAccount) {
    snapshot.notes.push("GA4_PROPERTY_ID not set; GA4 skipped.");
  }
  await Promise.all(work);

  mkdirSync(OUT_DIR, { recursive: true });
  const body = `${JSON.stringify(snapshot, null, 2)}\n`;
  const dated = join(OUT_DIR, `${isoDate(new Date())}.json`);
  writeFileSync(dated, body);
  writeFileSync(join(OUT_DIR, "latest.json"), body);

  // Log: say whether each source worked, never any traffic or enquiry figure.
  console.log(`[seo-data] wrote ${dated} (git-ignored)`);
  console.log(`[seo-data] Search Console: ${snapshot.searchConsole ? "received" : "not available"}`);
  if (snapshot.indexStatus) {
    const failed = snapshot.indexStatus.filter((page) => page.error).length;
    console.log(`[seo-data] URL Inspection: received${failed ? ", some pages could not be inspected" : ""}`);
  }
  console.log(`[seo-data] GA4: ${snapshot.analytics ? "received" : "not available"}`);
  if (snapshot.analytics) {
    const lead = snapshot.analytics.current.events.filter((row) => row.eventName === LEAD_EVENT);
    const marked = snapshot.keyEventSetup?.leadEventIsKeyEvent ?? lead.some((row) => row.isKeyEvent === "true");
    const state = !lead.length
      ? `not received in this period${marked ? " (already marked as a key event)" : ""}`
      : marked
        ? "received, marked as a key event"
        : "received, NOT marked as a key event";
    console.log(`[seo-data] ${LEAD_EVENT}: ${state}`);
    console.log(`[seo-data] Enquiries by form: ${snapshot.analytics.current.enquiriesByForm ? "available" : "not available (register the event parameter 'lead_source' as a custom dimension)"}`);
  }
  for (const note of snapshot.notes) console.log(`[seo-data] note: ${note}`);
}

await main();
