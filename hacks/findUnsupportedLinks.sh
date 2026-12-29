#!/usr/bin/env bash
#
# Prints the lines of the given link files whose link ends at the unsupported docs site.
#
# Archived docs versions aren't built locally. The redirects in .htaccess send their links to
# https://unsupported.docs.camunda.io, either directly or after other local redirects. Checking these links
# depends on that site's availability, so the build-docs workflow leaves them out of the pull request checks.
# The validate-unsupported-links workflow checks them on a schedule instead. (issue #10127)
#
# Usage: findUnsupportedLinks.sh <local-docs-url> <link-file>...
#
#   <local-docs-url>  A local web server that applies the docs redirects, for example http://127.0.0.1:8888.
#   <link-file>       A file of https://docs.camunda.io links, one per line.
#
# This script only sends requests to the local web server. It never contacts the unsupported docs site.

set -euo pipefail

docs_url="https://docs.camunda.io"
unsupported_url="https://unsupported.docs.camunda.io"
max_redirects=10

local_url="${1%/}"
shift

# Prints the given line if its link ends at the unsupported docs site.
check_line() {
  local line="$1" path url i
  [[ "$line" == *"$docs_url"* ]] || return 0

  # Request the same path on the local web server. The fragment isn't part of the request.
  path="${line#*"$docs_url"}"
  url="${local_url}${path%%#*}"

  # Follow the redirects one at a time, and stop as soon as one leaves the local web server.
  for ((i = 0; i < max_redirects; i++)); do
    # Exit code 255 makes xargs stop, so a web server that doesn't answer fails the whole script.
    url=$(curl --silent --show-error --globoff --max-time 30 --output /dev/null --write-out '%{redirect_url}' "$url") || exit 255
    case "$url" in
      "$unsupported_url"/*)
        printf '%s\n' "$line"
        return 0
        ;;
      "$local_url"/*) ;;
      *) return 0 ;;
    esac
  done
}

export -f check_line
export docs_url unsupported_url max_redirects local_url

# Check the lines in parallel, because the link files hold thousands of links.
cat "$@" | tr '\n' '\0' | xargs -0 -n 1 -P 16 bash -c 'check_line "$1"' _ | sort -u
