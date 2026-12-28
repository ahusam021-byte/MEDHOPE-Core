# Reproduction

Run in a clean directory with the documented Node runtime. Install locked test dependencies with `npm ci --ignore-scripts`.

```sh
npm test
npm run fuzz
npm run coverage
```

The coverage command uses POSIX shell quoting. Phase II had 33 passing tests at the merged commit. Phase III runs two test files and expects 36 passing tests; the property suite can also be run separately. Each scenario creates a fresh database. A worker test synchronizes two SQLite connections to a uniquely named temporary database, expects one success and one stale conflict, verifies integrity and removes the temporary directory on normal completion.

Inspect failures before retrying. Preserve only sanitized diagnostics. Review invalid fields, competing writes, assignment scope, conflicts, withdrawal, audit rollback, migration drift and immutable snapshots. Coverage measures app modules only. No browser, hosted service, production identity or live acceptance is exercised.

The original 14 scenarios are followed by 15 regressions. These cover malformed identity and payloads, denied scope changes, removed notices, replay under changed authority, rollback during audit outages, profile locks and migration failure. An additional temporary database tests reopening an unsupported schema without rewriting it. Run on a private Linux filesystem. Windows behavior is unverified.

## Linux automation

The workflow runs on Ubuntu 24.04 x64 with Node.js 24.24.0. In Bash, enable pipefail and compare the demo with the expected output before running the full test command above.

```sh
set -o pipefail
node demo.mjs | diff -u docs/demo-output.txt -
```

An empty diff and exit zero indicate a match. The workflow needs read-only repository contents, npm registry access and no supplied secrets. Review runtime security patches before enabling it. The workflow definition alone provides no evidence of hosted runs.

Run `npm run coverage` for the candidate. CI publishes coverage text in the job summary. A 95% minimum for app lines, branches and functions is enforced by npm run coverage.

Phase II adds a deterministic 256-mutation malformed-input test to the existing suite. Historical total at that phase: 31 tests. This is bounded fuzz-style regression, not continuous coverage-guided fuzzing. CodeQL runs separately.

Phase II follow-up: fast-check generates 512 malformed value cases and 256 missing/extra-field pairs with fixed seeds and automatic shrinking. The tests check absence of case, receipt and submission mutations and confirm valid requests still succeed. The original 256-mutation regression remains. These are bounded property tests, not continuous coverage-guided fuzzing. The merged Phase II total was 33 tests; verify CI at the exact candidate commit.

## Phase III property suite

The two existing fast-check properties are now in `tests/security.property.test.js` (ES module under package.json's type: module), and run in both `npm test` and `npm run coverage`. Three additional properties exercise malformed operation/actor identifiers, stale or unauthorized recusal and valid replay invariants. Fixed seeds and shrinking permit reproduction; 1,408 generated property cases plus the existing 256 seeded mutations are executed per full test invocation (not necessarily unique cases or coverage-guided fuzzing). Use `npm run fuzz` to reproduce just the five properties. Scorecard v5.7.0 scans .js/.jsx for JavaScript property-testing imports, not .mjs; the test-file move preserves actual executed tests, not a marker. Candidate-local Fuzzing recognition is checked independently of the default-branch numeric report.

## Phase IV fast-check API compatibility

The locked fast-check 5.0.1 migration uses a namespace import and awaits every property assertion; asynchronous failure must fail the Node test rather than escape it. Seeds and configured run counts are unchanged. Generated values and shrinking may differ across library major versions; reproduce using the exact package lock and seed/path reported by that version. CI additionally re-tests a committed source archive.

## Phase V code quality and signature verification

Run `npm run lint` after installing locked development dependencies. ESLint recommended JavaScript rules use the Node built-in global environment and fail on any error or warning; the configuration covers source, demo, fixtures and tests. No lint exceptions are provided. The Linux workflow gates on this check, audits locked dependencies at moderate severity or higher, and runs `bash scripts/test-release-signing.sh` to re-test the extracted source archive and verify positive and negative OpenSSH signature cases with a disposable key. It does not sign for the maintainer or upload anything. See [release instructions](RELEASE.md).
