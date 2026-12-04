#!/usr/bin/env bash
# Builds the app and uploads dist/ to SiteGround. Used by GitHub Actions and usable from a laptop.
set -euo pipefail

HOST="${DEPLOY_HOST:-siteground-awards}"
SITE="${DEPLOY_SITE:-www/felix.awards.dpdns.org}"

cd "$(dirname "$0")/.."

pnpm build
test -f dist/index.html

# SiteGround's placeholder page is kept as a backup outside public_html.
ssh "$HOST" "if [ -f $SITE/public_html/Default.html ]; then mv $SITE/public_html/Default.html $SITE/Default.html.bak; fi"

# .well-known is used for SSL and must survive --delete.
rsync -az --delete --exclude='/.well-known' dist/ "$HOST:$SITE/public_html/"
