#!/bin/bash   
set -e

# Before running this script make sure these versions are correct!
NEW_DOCS_VERSION="8.10"
PREVIOUS_DOCS_VERSION="8.9"
NEW_NEXT_DOCS_VERSION="8.11"

# The folders in api/ of the APIs that have a sync workflow. Step 2 creates a spec folder of the new version in each one.
# See howtos/interactive-api-explorers.md.
SYNCED_APIS=(camunda cluster hubsm hubsaas)

# Stop before anything changes if a folder in the list doesn't exist, or if a spec folder of the new version already exists.
for api_name in "${SYNCED_APIS[@]}"; do
  if [ ! -d "api/$api_name" ]; then
    echo "api/$api_name doesn't exist. SYNCED_APIS holds the names of folders in api/."
    exit 1
  fi
  if [ -e "api/$api_name/version-$NEW_DOCS_VERSION" ]; then
    echo "api/$api_name/version-$NEW_DOCS_VERSION already exists. Check the versions at the top of this script."
    echo "If they are correct, remove the folder, then run this script again."
    exit 1
  fi
done

echo "1/5 Creating version $NEW_DOCS_VERSION of main docs..."
npm run docusaurus docs:version $NEW_DOCS_VERSION

echo "2/5 Creating version $NEW_DOCS_VERSION of the API specs..."
# A sync workflow only updates a released version that has a spec folder, api/<apiName>/version-<version>.
# Copy the specs of the next version into it.
for api_name in "${SYNCED_APIS[@]}"; do
  spec_folder="api/$api_name/version-$NEW_DOCS_VERSION"
  mkdir "$spec_folder"
  if [ -d "api/$api_name/v2" ]; then
    cp -R "api/$api_name/v2/." "$spec_folder/"
  else
    # The cluster management API keeps the specs of the next version at the top of its folder.
    cp "api/$api_name"/*.yaml "$spec_folder/"
  fi
done

# commit the big stuff first, so that we can split into two PRs -- a big one, and a reviewable one.
git add versioned_docs versioned_sidebars api/*/"version-$NEW_DOCS_VERSION"
git commit -m "release: the big commit"

# now start committing the small stuff
# if there are uncommitted changes to this file, commit it:
if [ -n "$(git status --porcelain ./hacks/cutNewVersions.sh)" ]; then
  git add ./hacks/cutNewVersions.sh
  git commit -m "chore: update versions in cutNewVersions.sh"
fi

git add versions.json
git commit -m "release: new version number for versions.json"

echo "3/5 Correcting versions.js..."
sed -i '' "s/${PREVIOUS_DOCS_VERSION}/${NEW_DOCS_VERSION}/" ./src/versions.js

git add ./src/versions.js
git commit -m "release: new version number for src/versions.js"

echo "4/5 Correcting current-version redirects..."
sed -i '' "s/docs\/${NEW_DOCS_VERSION}\/(\.\*)/docs\/${NEW_NEXT_DOCS_VERSION}\/(\.\*)/" ./static/.htaccess
sed -i '' "s/docs\/${PREVIOUS_DOCS_VERSION}\/(\.\*)/docs\/${NEW_DOCS_VERSION}\/(\.\*)/" ./static/.htaccess

git add ./static/.htaccess
git commit -m "release: new version numbers for content redirects"

echo "5/5 Correcting check-versions workflow configuration..."
sed -i '' "s/${NEW_DOCS_VERSION}/${NEW_NEXT_DOCS_VERSION}/" ./.github/workflows/check-versions/version-config.json
sed -i '' "s/${PREVIOUS_DOCS_VERSION}/${NEW_DOCS_VERSION}/" ./.github/workflows/check-versions/version-config.json

git add ./.github/workflows/check-versions/version-config.json
git commit -m "release: new version numbers in check-versions workflow"

echo "🎉 Automated steps are complete! Next steps:"
echo "  1. Continue the manual steps defined in howtos/release-procedure.md."
echo "  2. Open a PR with only the first commit in this branch. It's a big one, and reviewing it will crash your browser!"
echo "  3. Open a second PR, into the first PR, with the remaining commits on this branch. These are all the reviewable changes."
