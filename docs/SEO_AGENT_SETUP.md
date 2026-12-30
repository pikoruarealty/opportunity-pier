# Weekly SEO agent: setup

Every **Saturday** the agent reads Search Console and Google Analytics, compares our pages with the pages that rank above them, makes up to five improvements, and lets a second Claude check every line. If all checks pass, it opens a pull request. While automatic publishing is on, an approved change then goes live by itself, the live website is checked, and the change is taken back if that check fails.

**Off switch:** GitHub > Settings > Secrets and variables > Actions > **Variables** > `SEO_AUTO_PUBLISH`. Only the value `on` publishes by itself. With anything else the pull request waits for a person.

The agent's rules are in [SEO_AGENT.md](SEO_AGENT.md), the reviewer's in [SEO_REVIEW.md](SEO_REVIEW.md), the history in [seo-log.md](seo-log.md).

Paste keys and tokens **only** into GitHub's secret form or the command in part 5. Never into a chat, an email or a file here. **This repository is public: everything in it, and every line an Action prints, can be read by anybody.**

## 1. GitHub: allow it to open pull requests (as `pikoruarealty`)

1. Open the repository and click **Settings** > **Actions** > **General**.
2. Under **Workflow permissions** choose **Read and write permissions**.
3. Tick **Allow GitHub Actions to create and approve pull requests**.
4. Click **Save**.

## 2. Vercel

Vercel puts every merge into `main` live by itself. While this repository is public, it does not matter who merges, so nothing has to be set up.

**If the repository is ever made private,** Vercel's free plan publishes only commits by the GitHub account that is connected to the Vercel account. The agent then needs a key by that account: a fine-grained token for this repository only, with **Contents** and **Pull requests** set to "Read and write", saved as the secret `SEO_MERGE_TOKEN`. Without it the agent leaves its pull requests open.

**When Vercel has refused a version:** in Vercel, open the project > **Deployments** > **Create Deployment**, type `main` and confirm.

## 3. Google Search Console

The property is `https://www.oppier.in/`. The gsc-reader robot has **Restricted** access under **Settings** > **Users and permissions**.

## 4. Google Analytics

1. The Measurement ID is `ga4` in `lib/site.ts`. The gsc-reader robot is **Viewer** under **Property access management**.
2. **Admin** > **Custom definitions** > **Create custom dimension**: name `Lead source`, scope **Event**, event parameter `lead_source`. This shows whether an enquiry came from the popup or a page.
3. After the first real enquiry: **Admin** > **Events**, and mark `generate_lead` as a key event.

## 5. The secrets

| Name | Value |
| --- | --- |
| `CLAUDE_CODE_OAUTH_TOKEN` | Printed by `claude setup-token` in Terminal, signed in to the Claude account that pays for the runs. Valid for one year. Make a separate one for this site |
| `GOOGLE_SA_KEY` | The whole JSON key of the gsc-reader robot |
| `GSC_SITE_URL` | `https://www.oppier.in/`, with the slash at the end |
| `GA4_PROPERTY_ID` | The digits under **Admin** > **Property details** |

In Terminal, `gh secret set NAME -R pikoruarealty/opportunity-pier` asks for the value and does not show it. Without the Google secrets the agent still works, from research and the site itself. Without the Claude token it cannot start.

## 6. First runs

1. **Actions** > **SEO agent (weekly)** > **Run workflow**, tick **data_only**, **Run workflow**. When it has finished, open the step "Pull Search Console, URL Inspection and GA4 data": every source should say "received".
2. Start it again without the tick. This is a full run of up to two hours. It ends with a pull request or "nothing to change".

After that it starts by itself every Saturday between 00:53 IST and the afternoon. GitHub's timer is often hours late, so there are many start times and only the first one each week does the work; Sunday to Wednesday catch up a missed Saturday. A run started by hand on a Thursday or Friday counts for that week.

GitHub switches the timer off after 60 days without any commit. It sends an email first; one click under **Actions** switches it on again.

## 7. How you hear about each run

GitHub emails the person named as `NOTIFY` in `seo-agent.yml`: "This is live now", "This is waiting for you" or "Approved and merged, but not live yet" on the pull request, or an issue "The weekly SEO run needs you" or "nothing to change this week". If nothing has come by Sunday evening, look under **Actions**.

## When you check a pull request

- Every fact is already on the website or in the approved facts. Nothing from brokers or portals.
- **Needs from the team** goes to the sales team and the boss.
- "Build and check" does not start on a pull request by the agent. That is normal: the run has done the same checks.
