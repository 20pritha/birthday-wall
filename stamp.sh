#!/bin/sh
# Run before each release. Ties the pages to the exact files they need, so browsers never mix old and new ones.
cd "$(dirname "$0")" || exit 1
for f in style.css config.js art.js app.js; do
  v=$(git hash-object "$f" | cut -c1-8)
  for page in index.html privacy.html; do
    perl -pi -e "s/\"\Q$f\E(\?v=[0-9a-f]+)?\"/\"$f?v=$v\"/g" "$page"
  done
done
