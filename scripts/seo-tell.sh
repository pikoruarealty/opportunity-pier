#!/usr/bin/env bash
# Tells the owner how the weekly SEO run ended. GitHub emails the person who is assigned
# and mentioned. Used by the `tell` job in .github/workflows/seo-agent.yml, which passes
# the result of every job. Tests: node scripts/test-seo-tell.mjs
#   went live             -> comment on the pull request
#   refused by Vercel     -> comment on the pull request
#   waiting for a person  -> comment on the pull request
#   failed or taken back  -> an issue (one open issue is reused)
#   nothing to change     -> an issue that is closed at once
set -euo pipefail
api="repos/$GH_REPO"
hello="@$NOTIFY"

assign() { gh api -X POST "$api/issues/$1/assignees" -f "assignees[]=$NOTIFY" >/dev/null || echo "::warning::Could not assign #$1"; }
comment() { gh api -X POST "$api/issues/$1/comments" -f "body=$2" >/dev/null; }
open_issue() { gh api -X POST "$api/issues" -f "title=$1" -f "body=$2" -f "assignees[]=$NOTIFY" --jq .number; }

failed() {
  local title="The weekly SEO run needs you" number
  local body="$hello $1"$'\n\n'"Run: $RUN_URL"
  number="$(gh api "$api/issues?state=open&creator=github-actions%5Bbot%5D&per_page=100" \
    --jq "[.[] | select(.title == \"$title\")][0].number // empty")"
  if [ -n "$number" ]; then comment "$number" "$body"; else number="$(open_issue "$title" "$body")"; fi
  echo "Told $NOTIFY: failed (issue #$number)"
}
# Anything except success or skipped: failure, cancelled, or a time limit.
broke() { [ "$1" != success ] && [ "$1" != skipped ] && [ -n "$1" ]; }

if broke "$DUE"; then
  failed "The check that decides whether a run is due did not work, so nothing was started. The next start time tries again by itself."
elif [ "${REFUSED:-}" = true ]; then
  assign "$PR"
  comment "$PR" "$hello **Approved and merged, but not live yet.** Vercel refused to publish it, so the website still shows the version before. To publish it now: in Vercel open the project, then **Deployments** > **Create Deployment**, type \`main\` and confirm. To stop this from happening again, do part 2 of docs/SEO_AGENT_SETUP.md. Run: $RUN_URL"
  echo "Told $NOTIFY: refused by Vercel (#$PR)"
elif [ "$UNDO" = success ]; then
  failed "This week's change (#$PR) went live, but the check of the website failed, so it was taken back automatically. The website is on the version before it."
elif broke "$UNDO"; then
  failed "**Please look now.** This week's change (#$PR) went live, the check of the website failed, and taking it back did not fully work. Open pull request #$PR and press Revert, or roll back in Vercel."
elif [ "$PUBLISH" = success ] && [ "$LIVE" = success ]; then
  assign "$PR"
  comment "$PR" "$hello **This is live now.** Every page of the website was checked afterwards and works. You do not need to do anything."
  echo "Told $NOTIFY: live (#$PR)"
elif [ "$PROPOSE" = success ]; then
  why="the second Claude was not sure and has a question for you (see \"Independent review\" above)"
  [ "$VERDICT" != approve ] || why="automatic publishing is switched off"
  ! broke "$PUBLISH" || why="it was approved, but could not be published automatically"
  # Vercel's free plan publishes a private repository only when its owner merges.
  press='press "Merge pull request"'
  [ "$(gh api "$api" --jq .private)" != true ] || press="ask **${GH_REPO%%/*}** to press \"Merge pull request\" (Vercel's free plan refuses everybody else while this repository is private: docs/SEO_AGENT_SETUP.md, part 2)"
  assign "$PR"
  comment "$PR" "$hello **This is waiting for you**, because $why. To put it live, $press. To refuse it, press \"Close pull request\". Run: $RUN_URL"
  echo "Told $NOTIFY: waiting (#$PR)"
elif broke "$AGENT" || broke "$REVIEW" || broke "$VERIFY" || broke "$PROPOSE"; then
  step="making the changes"
  ! broke "$REVIEW" || step="the check by the second Claude"
  ! broke "$VERIFY" || step="the final tests"
  ! broke "$PROPOSE" || step="opening the pull request"
  failed "This week's run stopped at: **$step**. The website was not changed. It does not try again this week by itself. To try again, open the run, press \"Re-run jobs\", then \"Re-run failed jobs\"."
else
  number="$(open_issue "Weekly SEO run: nothing to change this week" "$hello The run finished and found nothing worth changing, so the website stays as it is. You do not need to do anything. Run: $RUN_URL")"
  gh api -X PATCH "$api/issues/$number" -f state=closed >/dev/null
  echo "Told $NOTIFY: nothing to change (issue #$number)"
fi
