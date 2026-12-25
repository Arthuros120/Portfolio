#!/bin/sh
# Smoke check of the site's image (issue 47): runs it the way production will (read-only, unprivileged) and checks
# what the node server adds to the static build: cache rules, security headers, error pages, health.
# Usage: scripts/check-image.sh <image>
set -eu
image=$1
port=3999
docker run -d --rm --name portfolio-check --read-only --tmpfs /tmp -p "$port:3000" "$image" >/dev/null
trap 'docker stop portfolio-check >/dev/null' EXIT

# Waits for the server, at most 30 seconds.
tries=0
until curl -sf -o /dev/null "http://127.0.0.1:$port/robots.txt"; do
  tries=$((tries + 1))
  [ "$tries" -lt 30 ] || { echo "server did not start"; docker logs portfolio-check; exit 1; }
  sleep 1
done

failed=0
# Checks that a response header of a path matches a pattern.
expect() {
  headers=$(curl -s -o /dev/null -D - -H 'accept: text/html' -H 'accept-encoding: br, gzip' "http://127.0.0.1:$port$1")
  if printf '%s' "$headers" | grep -qiE "$2"; then echo "ok   $1  $2"; else echo "FAIL $1  $2"; failed=1; fi
}

asset=$(docker exec portfolio-check sh -c 'ls .output/public/_nuxt | grep "\.js$" | head -1')
expect / '^HTTP/1.1 200'
expect / '^cache-control: no-cache'
expect / "^content-security-policy: .*script-src 'self' 'strict-dynamic' 'sha256-"
expect / '^strict-transport-security: max-age=63072000'
expect / '^content-encoding: br'
expect /en/legal-notice '^HTTP/1.1 200'
expect "/_nuxt/$asset" '^cache-control: public, max-age=31536000, immutable'
expect /nope '^HTTP/1.1 404'
expect /nope "^content-security-policy: .*'nonce-"
expect /sitemap_index.xml '^HTTP/1.1 200'
# The CVs are at their public address only while they are offered (Spec 23), and always in the server.
if grep -q '^offered: true' content/cv.yaml; then offered=200; else offered=404; fi
for name in cv-fr cv-en cv-complet-fr cv-full-en cv-ats-fr cv-ats-en cv-ats-complet-fr cv-ats-full-en; do
  expect "/cv/arthur-hamelin-$name.pdf" "^HTTP/1.1 $offered"
done
packed=$(docker exec portfolio-check sh -c 'ls .output/server/chunks/raw | grep -c "^arthur-hamelin-cv.*mjs$" || true')
[ "$packed" -eq 8 ] && echo "ok   the CVs are in the server" || { echo "FAIL $packed CVs in the server, 8 expected"; failed=1; }
[ "$(docker exec portfolio-check id -un)" = node ] || { echo "FAIL runs as root"; failed=1; }
exit "$failed"
