#!/usr/bin/env bash
# Generate and re-test the source archive for HEAD. No tag, upload or publication.
set -euo pipefail
repo_root=$(git rev-parse --show-toplevel)
commit=$(git -C "$repo_root" rev-parse --verify 'HEAD^{commit}')
temp=$(mktemp -d)
trap 'rm -rf -- "$temp"' EXIT

make_archive() {
  git -C "$repo_root" archive --format=tar --prefix=MEDHOPE-Core/ "$commit" | gzip -n
}
make_archive > "$temp/candidate.tar.gz"
make_archive > "$temp/repeated.tar.gz"
cmp "$temp/candidate.tar.gz" "$temp/repeated.tar.gz"
echo "Verified byte-identical source archives for commit $commit"
echo "SHA-256 (candidate.tar.gz): $(sha256sum "$temp/candidate.tar.gz" | cut -d ' ' -f1)"
tar -xzf "$temp/candidate.tar.gz" -C "$temp"
cd "$temp/MEDHOPE-Core"
node demo.mjs | diff -u docs/demo-output.txt -
npm ci --ignore-scripts
npm run coverage
echo "Extracted archive passed the demo, regression tests and coverage gates; no release published."
