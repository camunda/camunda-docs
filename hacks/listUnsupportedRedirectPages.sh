#!/usr/bin/env bash
#
# Prints the pages on the unsupported docs site that the redirects in the given file point to.
#
# Some redirects in .htaccess send a link straight to one page on https://unsupported.docs.camunda.io. For example,
# this redirect is one line in the file:
#
#   RewriteRule ^docs/next/apis-clients/go-client/$
#     https://unsupported.docs.camunda.io/8.5/docs/apis-tools/go-client/go-get-started/ [R=301,L]
#
# The link files don't use all of these redirects, so the validate-unsupported-links workflow checks every page that
# such a redirect points to. (issue #10127)
#
# A redirect for a whole folder ends in a placeholder such as $1 and doesn't point to one page, so this script leaves
# it out. See listUnsupportedVersionStartPages.sh for those redirects.
#
# Usage: listUnsupportedRedirectPages.sh <redirects-file>
#
#   <redirects-file>  The file with the docs redirects, for example static/.htaccess.
#
# This script only reads the file. It never contacts the unsupported docs site.

set -euo pipefail

redirects_file="${1:?Usage: listUnsupportedRedirectPages.sh <redirects-file>}"
unsupported_url="https://unsupported.docs.camunda.io"

# A redirect has the form: RewriteRule <pattern> <target> <flags>
# Print the targets on the unsupported site that have no placeholder.
awk -v site="$unsupported_url" '
  $1 == "RewriteRule" && index($3, site "/") == 1 && $3 !~ /\$/ { print $3 }
' "$redirects_file" | sort -u
