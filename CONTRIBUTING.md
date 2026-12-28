# Contributing

Focused external proposals for the development candidate are welcome under maintainer review. No contribution is accepted or merged automatically. Authorized reviewers should follow the [code of conduct](CODE_OF_CONDUCT.md) and use [private reporting](SECURITY.md) for security issues.

Run `npm run lint` with no warnings and the [demo](README.md) and [tests](docs/TESTING.md) on Linux x64 with patched Node 24.x starting at 24.24.0. Use synthetic data only. Record minimal steps, expected behavior, actual results and test omissions. Never share databases, secrets or personal records.

Keep proposed changes focused. Include a regression test for the affected rule, including denied actions, retries and audit rollback where relevant. Preserve migration fingerprints. Document dependencies, provenance, AI assistance and permission to contribute under Apache-2.0. The sole maintainer decides whether to accept changes.

## Community workflow

Start with a public issue describing a synthetic educational use case. Fork, create a branch, run `npm ci --ignore-scripts`, `npm run lint`, `npm test` and `npm run coverage`, then submit a pull request. Add regression tests for behavior changes and security fixes, and reproduce reported failures with synthetic inputs only. Include reproduction steps, test output and AI assistance disclosure. Never submit private records or security details. Maintainer approval is required before merge; no independent review is implied. See [Arabic guide](README.ar.md).

Prefer explicit input types and allowlists, parameterized SQL, narrowly scoped transactions, and tests for negative cases. Never weaken a test or suppress a linter warning just to obtain a passing result. The maintainer must confirm any genuine exception, with a documented reason.

English and Arabic contributions are welcome, including bug reports, improvement requests and code review comments. Use the documented private reporting route for vulnerabilities; do not put sensitive details in public issues.
