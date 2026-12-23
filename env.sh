# shellcheck shell=bash
# Prepara la terminal para compilar Echo. Se usa desde la raíz del proyecto: . ./env.sh
# Pone en el PATH Blood y una LLVM instalada en el directorio de usuario, si existen.
for d in "$HOME/.local/opt/llvm-19/usr/lib/llvm-19/bin" "$HOME/.blood/bin"; do
    [ -d "$d" ] && PATH="$d:$PATH"
done
export PATH
# Para enlazar con SDL2 sin su paquete de desarrollo basta un enlace a la biblioteca del sistema.
sdl=$({ /sbin/ldconfig -p 2>/dev/null || true; } | awk '/libSDL2-2\.0\.so\.0 .*(x86-64|AArch64)/ { print $NF; exit }')
if [ -n "$sdl" ]; then
    mkdir -p build/lib
    ln -sfn "$sdl" build/lib/libSDL2.so
    export LIBRARY_PATH="$PWD/build/lib${LIBRARY_PATH:+:$LIBRARY_PATH}"
fi
unset d sdl
