#!/usr/bin/env bash
# Re-test the source archive for HEAD. Optionally retain local unsigned files.
# No tagging, uploading or publication.
set -euo pipefail
output_dir=''
if (( $# > 0 )); then
  if [[ $# != 2 || $1 != --output-dir || -z $2 ]]; then
    echo 'Usage: bash scripts/verify-release-candidate.sh [--output-dir NEW_DIRECTORY]' >&2
    exit 2
  fi
  output_dir=$(realpath -m -- "$2")
  if [[ -e $output_dir || -L $output_dir ]]; then
    echo 'Output directory already exists; refusing to overwrite it.' >&2
    exit 2
  fi
fi
repo_root=$(git rev-parse --show-toplevel)
commit=$(git -C "$repo_root" rev-parse --verify 'HEAD^{commit}')
temp=$(mktemp -d)
trap 'rm -rf -- "$temp"' EXIT

make_archive() {
  git -C "$repo_root" archive --format=tar --prefix=MEDHOPE-Core/ "$commit" | gzip -n
}
make_archive > "$temp/MEDHOPE-Core-source.tar.gz"
make_archive > "$temp/repeated.tar.gz"
cmp "$temp/MEDHOPE-Core-source.tar.gz" "$temp/repeated.tar.gz"
echo "Verified byte-identical source archives for commit $commit"
printf '%s\n' "$commit" > "$temp/SOURCE-COMMIT.txt"
(
  cd "$temp"
  sha256sum MEDHOPE-Core-source.tar.gz SOURCE-COMMIT.txt > SHA256SUMS
  sha256sum --check --strict SHA256SUMS
  cat SHA256SUMS
)
tar -xzf "$temp/MEDHOPE-Core-source.tar.gz" -C "$temp"
(
  cd "$temp/MEDHOPE-Core"
  node demo.mjs | diff -u docs/demo-output.txt -
  npm ci --ignore-scripts
  npm run lint
  npm run coverage
)
echo 'Extracted archive passed the demo, lint, regression tests and coverage gates; no release published.'
if [[ -n $output_dir ]]; then
  mkdir -- "$output_dir"
  cp -- "$temp/MEDHOPE-Core-source.tar.gz" "$temp/SOURCE-COMMIT.txt" "$temp/SHA256SUMS" "$output_dir/"
  echo "Unsigned local candidate saved in $output_dir; owner signature still required."
fi
