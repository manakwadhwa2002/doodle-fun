#!/bin/sh
# Publishes dist/ as a new commit on gh-pages, without switching branches. Run the checks and build first.
set -e
cd "$(dirname "$0")/.."
test -f dist/index.html || { echo "run npm run build first"; exit 1; }
git fetch -q origin gh-pages
parent=$(git rev-parse FETCH_HEAD)
export GIT_INDEX_FILE="$(git rev-parse --absolute-git-dir)/deploy-index"
rm -f "$GIT_INDEX_FILE"
git --work-tree=dist add -A -f .
tree=$(git write-tree)
rm -f "$GIT_INDEX_FILE"
commit=$(git commit-tree "$tree" -p "$parent" -m "Deploy $(git rev-parse --short HEAD)")
git push origin "$commit:refs/heads/gh-pages"
