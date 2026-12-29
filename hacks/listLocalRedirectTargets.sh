#!/usr/bin/env bash
#
# Prints the local targets of the redirects in the given file as links to the docs site.
#
# Some redirects in .htaccess send a link to a page of a docs version, for example:
#
#   RewriteRule ^docs/guides/orchestrate-microservices/?$ /docs/8.7/guides/orchestrate-microservices/ [R=301,L]
#
# If that docs version is archived, a second redirect sends the target on to https://unsupported.docs.camunda.io.
# The first redirect doesn't mention the unsupported site, so only following its target shows where the link ends.
# The validate-unsupported-links workflow gives the output of this script to findUnsupportedLinks.sh, which follows
# every link and keeps the ones that end at the unsupported site. (issue #10127)
#
# A redirect for a whole folder ends in a placeholder such as $1 and doesn't point to one page, so this script leaves
# it out.
#
# Usage: listLocalRedirectTargets.sh <redirects-file>
#
#   <redirects-file>  The file with the docs redirects, for example static/.htaccess.
#
# This script only reads the file. It doesn't send any request.

set -euo pipefail

redirects_file="${1:?Usage: listLocalRedirectTargets.sh <redirects-file>}"
docs_url="https://docs.camunda.io"

# A redirect has the form: RewriteRule <pattern> <target> <flags>
# A local target starts with a slash. Print it as a link to the docs site, which is the form that the link files use.
awk -v docs="$docs_url" '
  $1 == "RewriteRule" && $3 ~ /^\// && $3 !~ /\$/ { print docs $3 }
' "$redirects_file" | sort -u
