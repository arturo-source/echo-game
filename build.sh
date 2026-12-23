#!/usr/bin/env bash
# Compila Blood a WebAssembly y lo empaqueta en un solo archivo: dist/eco.html
set -euo pipefail
cd "$(dirname "$0")"
. ./env.sh
mkdir -p build dist
blood build eco.root --emit cdylib --target wasm32-unknown-unknown -o build/eco.wasm
while IFS= read -r line; do
    case "$line" in
        @@WASM@@) base64 -w 100 build/eco.wasm 2>/dev/null || base64 -b 100 -i build/eco.wasm ;;
        @@NOTICES@@) cat LICENSE; echo; cat THIRD-PARTY-NOTICES.md ;;
        @@HOST@@) cat web/host.js ;;
        *) printf '%s\n' "$line" ;;
    esac
done < web/index.html > dist/eco.html
printf 'listo: dist/eco.html (%s KB; wasm %s KB)\n' "$(($(wc -c < dist/eco.html) / 1024))" "$(($(wc -c < build/eco.wasm) / 1024))"
