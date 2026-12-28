# Release candidate 0.2.0-rc.1

Not a published release. Before approving:
- [ ] Review the branch diff and AI provenance.
- [ ] Verify the exact Node 24.x runtime and upstream CI action pins.
- [ ] Run node demo.mjs and compare with docs/demo-output.txt.
- [ ] Run npm ci --ignore-scripts, npm run lint, npm test and npm run coverage; record actual output and commit SHA.
- [ ] Run npm run fuzz and confirm candidate-local Fuzzing recognition separately from the remote default-branch score.
- [ ] Review CodeQL (security-extended) results and confirm required checks before authorizing a release.
- [ ] Review Scorecard output and configuration; do not confuse Scorecard with Criticality Score.
- [ ] Approve community policy and private security reporting route.
- [ ] Review Arabic documentation and license inventory.
- [ ] Approve merge and separately authorize any tag or release.

Linux x64 only until other platforms are verified. No real data, hosted service or financial processing.

## Verified prior candidate evidence

Commit c18c577fbecc4cd0edf70c9feb9bf8588768b498: CI runs 51716437256 and 51716459774 succeeded; app coverage was 100% lines, 99.19% branches, 100% functions. These results apply to that commit only. Recheck CI after workflow changes. Scorecard upstream supports only the default branch; no score is claimed before an actual run. Public Scorecard API publication remains disabled.


## Reproducible source archive check

From a Git checkout of the exact candidate commit on Linux:

```sh
bash scripts/verify-release-candidate.sh
```

This script archives the committed Git tree twice with `git archive` and `gzip -n`, compares the bytes, prints the SHA-256 digest and re-tests the extracted tree (demo plus the complete coverage-gated suite after locked dependency installation). CI runs it inside the existing Linux check. Temporary archives and their extracted contents are deleted on exit by default; the optional local output described below retains only unsigned files. No release, tag, registry upload or artifact publication occurs. Uncommitted work is deliberately excluded. Reproducibility here means the same source commit, Git and gzip toolchain; it does not establish bit-identical npm or runtime binaries across platforms. Record the final main commit's digest separately before any owner-authorized distribution.


## Owner-controlled detached signature (not yet performed)

First review and approve the exact commit. On Linux, from the approved Git checkout, prepare an **unsigned** local source archive and its commit-bound checksum manifest in a new directory outside the repository:

```sh
bash scripts/verify-release-candidate.sh --output-dir "$HOME/medhope-candidate"
cd "$HOME/medhope-candidate"
sha256sum --check --strict SHA256SUMS
cat SOURCE-COMMIT.txt
```

Check the commit against the verified CI result. Then, if the owner explicitly approves signing, use a dedicated owner-controlled OpenSSH signing key. Never send the private key to CI, the repository or the assistant. Replace the key path with a real local key file:

```sh
ssh-keygen -Y sign -f "$HOME/.ssh/medhope-release-signing" \
  -n medhope-core-release-v1 SHA256SUMS
```

Share the public key fingerprint and trusted signer identity by an independently verified channel. The receiving party creates an allowed-signers file using the verified public key and principal, then verifies before trusting an archive:

```sh
ssh-keygen -Y verify -f /path/to/trusted-allowed-signers \
  -I VERIFIED_MAINTAINER_ID -n medhope-core-release-v1 \
  -s SHA256SUMS.sig < SHA256SUMS
sha256sum --check --strict SHA256SUMS
cat SOURCE-COMMIT.txt
```

A matching checksum without a trusted signature does not establish authorship. A signature proves possession of the corresponding key, not security, identity unless independently established, or approval to publish. Verify the exact commit and inspect the code before extraction. The CI test uses a disposable synthetic key and deliberately rejects a changed manifest, untrusted signer and modified archive. It never creates a release signature on behalf of the owner. Do not commit a private key, create or push a tag, or publish signed files until separate approval.
