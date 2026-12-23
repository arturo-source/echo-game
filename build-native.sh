#!/usr/bin/env bash
# Compila el ejecutable de escritorio: dist/echo
set -euo pipefail
cd "$(dirname "$0")"
. ./env.sh
mkdir -p dist
blood build echo.native.main --release -o dist/echo
printf 'listo: dist/echo (%s KB)\n' "$(($(wc -c < dist/echo) / 1024))"
