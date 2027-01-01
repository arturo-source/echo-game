#!/usr/bin/env bash
# Compila Blood a WebAssembly y lo empaqueta en un solo archivo: dist/echo.html
set -euo pipefail
cd "$(dirname "$0")"
. ./env.sh
mkdir -p build dist
blood build echo.root --emit cdylib --target wasm32-unknown-unknown -o build/echo.wasm
while IFS= read -r line; do
    case "$line" in
        @@WASM@@) base64 -w 100 build/echo.wasm 2>/dev/null || base64 -b 100 -i build/echo.wasm ;;
        @@NOTICES@@) cat LICENSE; echo; cat THIRD-PARTY-NOTICES.md ;;
        @@ICON@@) printf '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,%s">\n' "$(base64 < assets/icon.svg | tr -d '\n')" ;;
        @@HOST@@) cat web/host.js ;;
        *) printf '%s\n' "$line" ;;
    esac
done < web/index.html > dist/echo.html
printf 'listo: dist/echo.html (%s KB; wasm %s KB)\n' "$(($(wc -c < dist/echo.html) / 1024))" "$(($(wc -c < build/echo.wasm) / 1024))"
