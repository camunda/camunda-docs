#!/usr/bin/env bash
#
# Prints the start page of each docs version on the unsupported docs site that a redirect for a whole folder points to.
#
# The redirects in .htaccess send every page of an archived docs version to https://unsupported.docs.camunda.io,
# for example:
#
#   RewriteRule ^docs/8.7/(.*)$ https://unsupported.docs.camunda.io/8.7/docs/$1 [R=301,L]
#
# The placeholder $1 stands for the rest of the requested path, so the redirect doesn't point to one page. Without
# the placeholder, the target is a folder that has no page of its own, and the unsupported site returns 403 for it.
# The validate-unsupported-links workflow checks the start page of the docs version instead, for example
# https://unsupported.docs.camunda.io/8.7/. This shows that the archived version is still available. (issue #10127)
#
# Usage: listUnsupportedVersionStartPages.sh <redirects-file>
#
#   <redirects-file>  The file with the docs redirects, for example static/.htaccess.
#
# This script only reads the file. It never contacts the unsupported docs site.

set -euo pipefail

redirects_file="${1:?Usage: listUnsupportedVersionStartPages.sh <redirects-file>}"
unsupported_url="https://unsupported.docs.camunda.io"

# A redirect has the form: RewriteRule <pattern> <target> <flags>
# Take the targets on the unsupported site that have a placeholder. The docs version is the first folder of the
# target, which is the fourth part when the target is split at the slashes.
awk -v site="$unsupported_url" '
  $1 == "RewriteRule" && index($3, site "/") == 1 && $3 ~ /\$/ {
    split($3, part, "/")
    if (part[4] != "" && part[4] !~ /\$/) print site "/" part[4] "/"
  }
' "$redirects_file" | sort -u
