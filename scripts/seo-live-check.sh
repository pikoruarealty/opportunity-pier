#!/usr/bin/env bash
# After a merge: waits until the live website shows the commit, then checks it.
#   bash scripts/seo-live-check.sh <commit>
# Every sitemap page, link, title and canonical (scripts/audit-seo.mjs), plus the enquiry
# form on the home and contact pages and the way to it on key pages.
set -euo pipefail
commit="$1"
repo="${GITHUB_REPOSITORY:-pikoruarealty/opportunity-pier}"
site="https://www.oppier.in"

# Ask the website itself (next.config.ts sends the header). GitHub's "Vercel" status only
# says that something was built, not that the domain shows it.
version=none
live() {
  version="$(curl -fsSI -m 20 "$site/" | tr -d '\r' | awk 'tolower($1) == "x-site-version:" { print $2 }')" || return 1
  [ -n "$version" ] || version=none
  [ "$version" != "$commit" ] || return 0
  # A newer version that contains this commit is fine too.
  [[ "$version" =~ ^[0-9a-f]{40}$ ]] || return 1
  [ "$(gh api "repos/$repo/compare/$commit...$version" --jq .status 2>/dev/null)" = ahead ]
}
# If this repository ever becomes private, Vercel only publishes commits by the GitHub account that is
# connected to the Vercel account. It says no within seconds, and then waiting does not help.
refused() {
  local answer
  answer="$(gh api "repos/$repo/commits/$commit/status" --jq '.statuses[] | select(.context == "Vercel") | "\(.state) \(.description)"' 2>/dev/null)" || return 1
  [[ "$answer" =~ ^(failure|error)\ .*(blocked|must\ have\ access) ]]
}
fail() {
  echo "[live-check] FAIL: $1"
  [ -z "${GITHUB_ACTIONS:-}" ] || echo "::error::$1" >&2
  exit 1
}
published=false
for _ in $(seq 1 "${SEO_TRIES:-90}"); do
  if live; then published=true; break; fi
  if refused; then
    [ -z "${GITHUB_OUTPUT:-}" ] || echo "refused=true" >> "$GITHUB_OUTPUT"
    fail "Vercel refused to publish this version, so the website still shows the one before it. What to do: docs/SEO_AGENT_SETUP.md, part 2."
  fi
  sleep "${SEO_WAIT_SECONDS:-10}"
done
[ "$published" = true ] || fail "The live website does not show this version (it shows: $version)."
sleep "${SEO_SETTLE_SECONDS:-20}"

check() {
  node scripts/audit-seo.mjs "$site" || return 1
  local want path marker html
  for want in '/|id="enquire"' '/contact|class="contact-form"' '/offices|href="/contact"' '/price-and-floor-plans|href="/contact"'; do
    path="${want%%|*}"; marker="${want#*|}"
    html="$(curl -fsS -m 30 "$site$path")" || { echo "$path does not load"; return 1; }
    grep -q -- "$marker" <<< "$html" || { echo "$path lost: $marker"; return 1; }
  done
}
# One more try after a pause, so a hiccup does not take a good change back.
check || { echo "[live-check] trying once more"; sleep "${SEO_RETRY_SECONDS:-30}"; check; } || { echo "[live-check] FAIL"; exit 1; }
echo "[live-check] PASS: the live website shows the new version and works"
