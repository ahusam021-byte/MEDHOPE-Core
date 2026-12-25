# Reproduction

Run in a clean directory with the documented Node runtime.

```sh
node --test --test-isolation=none tests/reference.test.mjs
node --test --test-isolation=none --experimental-test-coverage --test-coverage-include='app/*.mjs' tests/reference.test.mjs
```

The second command uses POSIX shell quoting. The v0.2.0 candidate adds one regression to the 29 baseline scenarios; expect 30 passing tests and exit zero, pending verification. The single test file runs directly to show individual cases. Each scenario creates a fresh database. A worker test synchronizes two SQLite connections to a uniquely named temporary database, expects one success and one stale conflict, verifies integrity and removes the temporary directory on normal completion.

Inspect failures before retrying. Preserve only sanitized diagnostics. Review invalid fields, competing writes, assignment scope, conflicts, withdrawal, audit rollback, migration drift and immutable snapshots. Coverage measures app modules only. No browser, hosted service, production identity or live acceptance is exercised.

The original 14 scenarios are followed by 15 regressions. These cover malformed identity and payloads, denied scope changes, removed notices, replay under changed authority, rollback during audit outages, profile locks and migration failure. An additional temporary database tests reopening an unsupported schema without rewriting it. Run on a private Linux filesystem. Windows behavior is unverified.

## Linux automation

The workflow defines two checks on Ubuntu 24.04 x64 with Node.js 24.24.0. In Bash, enable pipefail and compare the demo with the expected output before running the full test command above.

```sh
set -o pipefail
node demo.mjs | diff -u docs/demo-output.txt -
```

An empty diff and exit zero indicate a match. The workflow needs read-only repository contents and no supplied secrets. Review runtime security patches before enabling it. The workflow definition alone provides no evidence of hosted runs.

Run `npm run coverage` for the candidate. CI publishes coverage text in the job summary. No minimum coverage threshold is imposed until a measured baseline is reviewed.

Phase II adds a deterministic 256-mutation malformed-input test to the existing suite. Expected total: 31 tests, pending CI. This is bounded fuzz-style regression, not continuous coverage-guided fuzzing. CodeQL runs separately.
