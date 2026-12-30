# The Opportunity Pier

Marketing website for The Opportunity Pier, a commercial development on the Sabarmati Riverfront in Ahmedabad. The site presents its offices, retail spaces, amenities, location, gallery, and enquiry flow.

## Tech stack

- Next.js 16 and React 19
- TypeScript
- GSAP for motion
- React Three Fiber and Three.js for the interactive hero

## Local development

Requirements: Node.js 20 or newer and npm.

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open <http://localhost:4317>.

On macOS or Linux, replace the `Copy-Item` command with:

```bash
cp .env.example .env.local
```

## Environment variables

| Variable | Purpose |
| --- | --- |
| `ENQUIRY_WEBHOOK_URL` | Optional server-side endpoint that receives enquiries. |
| `ENQUIRY_FILE` | Optional local destination for enquiry records. |
| `NEXT_PUBLIC_SITE_URL` | Public site origin used in metadata and the sitemap. |

If both enquiry destinations are configured, the webhook takes precedence. Never commit `.env.local` or submitted enquiry data.

## Analytics

Google Analytics 4 (`components/Analytics.tsx`, ID in `lib/site.ts`) counts visits on the real domain only, and sends `generate_lead` when an enquiry is saved. `/privacy` describes what the site collects: keep it in step with the forms and services.

## Commands

```bash
npm run dev        # Start the development server on port 4317
npm run typecheck  # Run TypeScript validation
npm run build      # Create a production build
npm start          # Serve the production build on port 4318
npm run seo:audit  # Check every page: titles, canonicals, links, structured data (needs npm start)
npm run seo:verify # Everything before a change goes live: tests, build, audit, private numbers
npm run indexnow   # After a deploy: tell Bing and other IndexNow engines about the live pages
```

## Weekly SEO agent

Every Saturday `.github/workflows/seo-agent.yml` measures search and enquiries, improves up to five things, has a second Claude check them and publishes what is approved. Rules: `docs/SEO_AGENT.md`. Setup and off switch: `docs/SEO_AGENT_SETUP.md`. `.github/workflows/ci.yml` builds and audits every pull request, and checks the live website after every merge.

## Production

Set `NEXT_PUBLIC_SITE_URL` to the canonical HTTPS origin and configure at least one enquiry destination before deployment. The application can be deployed on any platform that supports Next.js server routes.
