# MEDHOPE-Core — Educational assistance workflow

[العربية](README.ar.md) · [Architecture](docs/ARCHITECTURE.md) · [Release candidate checklist](docs/RELEASE.md) · [Verified project evidence](docs/PROJECT-EVIDENCE.md)

**Development candidate 0.2.0-rc.1 (unreleased):** AI-assisted changes; verify the exact commit before distribution.

What happens when a learner submits twice, an assigned reviewer discovers a conflict, or a withdrawal fails halfway through? This small Node.js and SQLite example lets you trace those decisions from a request to the database and verify them with regression tests.

Use it to study versioned forms, assignment-scoped access and transactional audit records. All identities and applications are fictional. The example runs locally without a web server, external accounts or npm runtime dependencies. Tests require locked development packages.

## Run the example

Use Linux x64 and a security-patched Node.js 24 LTS release from 24.24.0 onward within that line. Run from the extracted project root.

```sh
node --version
node demo.mjs
npm ci --ignore-scripts
npm run lint
npm test
npm run fuzz
```

The demo starts fresh each time. Expected output

```text
Synthetic draft revision 1
Assigned after retry 1
After recusal 0
Final state withdrawn
```

| Step in [the demo](demo.mjs) | What to look for |
|---|---|
| Save a partial draft | The learner can resume it at revision 1. |
| Submit the same operation twice | The retry returns the original receipt. The reviewer sees one application. |
| Record recusal | The reviewer loses access. A separate reviewer is assigned and then revoked. |
| Withdraw | The request becomes terminal. Its original submission remains in the local history until the exercise ends. |

**Try a failure case.** Run the focused test below. It forces the audit insert to fail and checks that the original assignment is still present before the learner retries successfully.

```sh
node demo.mjs | diff -u docs/demo-output.txt -
node --test --test-isolation=none --test-name-pattern='withdrawal outage' tests/reference.test.mjs
```

## Explore the code

See the [local function interface reference](docs/API.md) for arguments, return values and error behavior.

- [Service](app/service.mjs) handles case versions, replay receipts, withdrawal and review.
- [Policy](app/policy.mjs) checks actor shape, current roles and notice revisions.
- [Store](app/store.mjs) applies [SQL migrations](migrations/) and controls transactions.
- [Tests](tests/reference.test.mjs) exercise concurrent writes, conflicts and rollback. [Property tests](tests/security.property.test.js) exercise malformed inputs, authorization and replay invariants. [Fixtures](tests/fixtures.mjs) simulate enrollment and access changes.

## Safe use

The caller controls the synthetic identities. Validating an ID cannot establish who supplied it. Never connect this code to real records, expose it as an authenticated service or use it to decide eligibility. The demo uses memory. Two database tests use temporary local files.

Linux x64 is the supported target. Windows and macOS are untested. See [installation](docs/INSTALLATION.md), [architecture](docs/ARCHITECTURE.md) and [testing](docs/TESTING.md).

## Project policies

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Governance](GOVERNANCE.md) · [Conduct](CODE_OF_CONDUCT.md) · [Roadmap](ROADMAP.md) · [Changes](CHANGELOG.md) · [Best practices evidence](docs/BEST-PRACTICES.md)

## License and maintenance

The project is licensed under [Apache-2.0](LICENSE). See the [third-party inventory](docs/THIRD-PARTY.md). The license covers the materials distributed in this repository. It grants no rights to separate systems, data or trademarks.

[@ahusam021-byte](https://github.com/ahusam021-byte) is the sole maintainer, security contact and release owner. No independent human approval was obtained for v0.1.0. The development candidate is not an approved release.

## Coverage and contributions

Run `npm run coverage` on the documented Linux runtime. See [CI](https://github.com/ahusam021-byte/MEDHOPE-Core/actions) for actual results. See [verified historical results](docs/PROJECT-EVIDENCE.md) for commit-specific metrics; no adoption metric or independent certification is claimed. See [contribution policy](CONTRIBUTING.md) and [AI provenance](docs/AI-PROVENANCE.md).
