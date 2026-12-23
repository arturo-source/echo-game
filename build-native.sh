#!/usr/bin/env bash
# Compila el ejecutable de escritorio: dist/eco
set -euo pipefail
cd "$(dirname "$0")"
. ./env.sh
mkdir -p dist
blood build eco.native.main --release -o dist/eco
printf 'listo: dist/eco (%s KB)\n' "$(($(wc -c < dist/eco) / 1024))"
