#!/usr/bin/env bash
# Run from any directory. Download and compile an independent enumerator in
# a fresh directory. The source archive and intermediate results stay there.
set -euo pipefail
source_dir="$(cd "$(dirname "$0")" && pwd)"
build_dir="$(mktemp -d)"
cd "$build_dir"
curl -fsSL --retry 3 https://pallini.di.uniroma1.it/nauty2_9_3.tar.gz -o nauty.tar.gz
echo '9fc4edae04f88a0f5883985be3b39cf7f898fd6cc96e96b9ee25452743cc1b5b  nauty.tar.gz' | sha256sum -c -
tar -xzf nauty.tar.gz
cd nauty2_9_3
./configure > configure.log
make -j2 geng > build.log
gcc -O3 -I. -DMAXN=WORDSIZE -DWORDSIZE=32 -DPRUNE=grid_prune \
    geng.c "$source_dir/grid_prune.c" gtoolsW.o nautyW1.o nautilW1.o \
    naugraphW1.o schreierW.o naurng.o -o gridg
for spec in '9 71790' '10 55158' '11 4518' '12 0'; do
    read -r order count <<< "$spec"
    ./gridg "$order" "$build_dir/critical$order.g6"
    test "$(wc -l < "$build_dir/critical$order.g6")" -eq "$count"
done
echo "Verified all four counts. Files: $build_dir"
