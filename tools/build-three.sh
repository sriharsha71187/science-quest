#!/bin/sh
# Rebuilds js/vendor/three.min.js from the three.js version pinned below,
# keeping only what tools/three-entry.js lists. Run from the repo root.
set -e
VERSION=0.186.1
TMP=$(mktemp -d)
cp tools/three-entry.js "$TMP/entry.js"
(cd "$TMP" && npm init -y >/dev/null && npm i --no-save "three@$VERSION" esbuild@0.25.0 >/dev/null)
"$TMP/node_modules/.bin/esbuild" "$TMP/entry.js" --bundle --minify --format=iife --global-name=THREE \
  --legal-comments=none --target=es2019 --outfile=js/vendor/three.min.js
printf '/* three.js %s (MIT, https://threejs.org), trimmed for Science Quest by tools/build-three.sh */\n' "$VERSION" | cat - js/vendor/three.min.js > "$TMP/out.js"
mv "$TMP/out.js" js/vendor/three.min.js
rm -rf "$TMP"
