#!/usr/bin/env bash
# Decides whether an automatic start of the weekly SEO agent has work to do. Used by
# the `due` job in .github/workflows/seo-agent.yml; writes run=true or run=false.
# Tests: node scripts/test-seo-due.mjs
#
# GitHub can start scheduled runs late or drop them, so the workflow has many start
# times. The first one that arrives from Saturday onwards does the week's work and the
# others stop here. A full run on the Thursday or Friday before counts for that week. A
# failed run counts too: it needs a person, and retrying would use up the Claude plan.
set -euo pipefail

if [ "$GITHUB_EVENT_NAME" != "schedule" ] && [ "${ONLY_IF_DUE:-}" != "true" ]; then
  echo "run=true" >> "$GITHUB_OUTPUT"; exit 0
fi

# The week starts on Saturday 00:00 IST (Friday 18:30 UTC). Second 0 of the Unix clock was
# Thursday 00:00 UTC, so the first such moment was a day, 18 hours and 30 minutes later.
week=604800
first=$((86400 + 18 * 3600 + 1800))
now="${SEO_NOW:-$(date +%s)}"
since=$((first + (now - first) / week * week - 2 * 86400))

api="repos/$GITHUB_REPOSITORY/actions"
from="$(jq -rn "$since | todate")"
ids="$(gh api "$api/workflows/seo-agent.yml/runs?per_page=100&created=%3E%3D$from" \
  --jq '.workflow_runs[] | select(.display_title != "SEO agent (data test only)") | .id')"
for id in $ids; do
  [ "$id" != "$GITHUB_RUN_ID" ] || continue
  # A run that found nothing to do skipped this job; a skipped job has no steps.
  started="$(gh api "$api/runs/$id/jobs" \
    --jq '[.jobs[] | select(.name == "Measure and improve" and (.steps | length) > 0)] | length')"
  if [ "$started" -gt 0 ]; then
    echo "Already done this week: ${GITHUB_SERVER_URL:-https://github.com}/$GITHUB_REPOSITORY/actions/runs/$id"
    echo "run=false" >> "$GITHUB_OUTPUT"; exit 0
  fi
done
echo "No full run since $from: starting"
echo "run=true" >> "$GITHUB_OUTPUT"
