#!/bin/sh
# Run before every push: gives all files a new version, so phones never mix old and new ones.
set -e
cd "$(dirname "$0")"
V=$(date +%Y%m%d%H%M%S)
sed -i.bak -E "s#(\./(config|store|art|ideas|scene|habits)\.js|\./vendor/firebase\.js)(\?v=[0-9]+)?'#\1?v=$V'#g" app.js store.js
sed -i.bak -E "s#(styles\.css|app\.js)(\?v=[0-9]+)?\"#\1?v=$V\"#g" index.html
rm -f app.js.bak store.js.bak index.html.bak
echo "$V" > version.txt
