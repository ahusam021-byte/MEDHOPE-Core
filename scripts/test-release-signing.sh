#!/usr/bin/env bash
# Exercise the actual candidate archive and detached signature with an ephemeral TEST key.
# The key is never a maintainer identity and is not retained or published.
set -euo pipefail
root=$(git rev-parse --show-toplevel)
temp=$(mktemp -d)
trap 'rm -rf -- "$temp"' EXIT
namespace=medhope-core-release-v1
principal=synthetic-release-test
bash "$root/scripts/verify-release-candidate.sh" --output-dir "$temp/candidate"
ssh-keygen -q -t ed25519 -N '' -C 'MEDHOPE-Core disposable signature test' -f "$temp/test-key"
printf '%s %s\n' "$principal" "$(cat "$temp/test-key.pub")" > "$temp/allowed_signers"
cd "$temp/candidate"
ssh-keygen -Y sign -f "$temp/test-key" -n "$namespace" SHA256SUMS
verify_signature() {
  ssh-keygen -Y verify -f "$temp/allowed_signers" -I "$1" -n "$namespace" -s SHA256SUMS.sig < SHA256SUMS
}
verify_signature "$principal"
sha256sum --check --strict SHA256SUMS
if verify_signature 'untrusted-identity'; then
  echo 'Unexpected successful verification with an untrusted signer' >&2
  exit 1
fi
echo 'Correctly rejected untrusted signer'
cp SHA256SUMS "$temp/original-manifest"
printf '\n' >> SHA256SUMS
if verify_signature "$principal"; then
  echo 'Unexpected successful verification of a changed manifest' >&2
  exit 1
fi
echo 'Correctly rejected changed manifest'
mv "$temp/original-manifest" SHA256SUMS
printf '\n' >> MEDHOPE-Core-source.tar.gz
if sha256sum --check --strict SHA256SUMS; then
  echo 'Unexpected successful check of a changed archive' >&2
  exit 1
fi
echo 'Correctly rejected tampered archive digest'
echo 'Ephemeral signature verification tests passed; no real signing identity or release was created.'
