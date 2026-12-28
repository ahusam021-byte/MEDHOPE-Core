# Release candidate 0.2.0-rc.1

Not a published release. Before approving:
- [ ] Review the branch diff and AI provenance.
- [ ] Verify the exact Node 24.x runtime and upstream CI action pins.
- [ ] Run node demo.mjs and compare with docs/demo-output.txt.
- [ ] Run npm ci --ignore-scripts, npm test and npm run coverage; record actual output and commit SHA.
- [ ] Run npm run fuzz and confirm candidate-local Fuzzing recognition separately from the remote default-branch score.
- [ ] Review CodeQL (security-extended) results and confirm required checks before authorizing a release.
- [ ] Review Scorecard output and configuration; do not confuse Scorecard with Criticality Score.
- [ ] Approve community policy and private security reporting route.
- [ ] Review Arabic documentation and license inventory.
- [ ] Approve merge and separately authorize any tag or release.

Linux x64 only until other platforms are verified. No real data, hosted service or financial processing.

## Verified prior candidate evidence

Commit c18c577fbecc4cd0edf70c9feb9bf8588768b498: CI runs 51716437256 and 51716459774 succeeded; app coverage was 100% lines, 99.19% branches, 100% functions. These results apply to that commit only. Recheck CI after workflow changes. Scorecard upstream supports only the default branch; no score is claimed before an actual run. Public Scorecard API publication remains disabled.
