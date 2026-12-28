# Project evidence brief — draft for maintainer review

MEDHOPE-Core is an open-source, Apache-2.0 educational example of a versioned student-assistance workflow. It demonstrates scoped review access, transactional receipts, withdrawal, recusal and audit invariants using Node.js and SQLite. All identities and records are fictional. It is not a hosted or authenticated service, a financial platform or a clinical system.

Public repository: https://github.com/ahusam021-byte/MEDHOPE-Core

## How to reproduce
On Linux x64 with a supported Node.js 24 runtime:
 
```sh
npm ci --ignore-scripts
node demo.mjs
npm test
npm run fuzz
npm run coverage
```

## Verifiable baseline (28 December 2026)
- [Phase III merged PR #8](https://github.com/ahusam021-byte/MEDHOPE-Core/pull/8), main commit `d968d9e91988d7afe68372ef2f8e1c1a1a6f0e84`.
- [GitHub CI](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52251095014): 36/36 tests, 100% app line, branch and function coverage; no known vulnerabilities reported by npm audit.
- [CodeQL security-extended](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52251094950): successful analysis, not proof of absence of vulnerabilities.
- [OpenSSF Scorecard](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52251095025): 7.2/10 (attempt 2), up from 6.6/10. Fuzzing 10/10; score is separate from Criticality Score.
- [AI provenance](AI-PROVENANCE.md), [Best Practices evidence worksheet](BEST-PRACTICES.md), and [Claude for Open Source eligibility worksheet](CLAUDE-OSS-APPLICATION.md).
- Phase IV proposes locked fast-check 5.0.1, awaited assertions, a deterministic source archive re-test and a separate Criticality Score workflow. Verify the exact new commit's CI and actual measurement independently. The first Phase IV [Criticality Score run](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52252229940) returned 0.20202/1 (deps.dev disabled; below the program threshold). See the eligibility worksheet for the tag-based release-signal limitation.

The project owner directs the work. ChatGPT generated and submitted documented development changes and helped review automated evidence; no independent human contributor/reviewer or real adoption is asserted. The owner must verify the final results and describe their individual contribution accurately. No official release, security certification, third-party program eligibility or acceptance is claimed. Review the actual submission program's current requirements before sending any application.

## Verified Phase IV main evidence (28 December 2026)

[PR #9 merged](https://github.com/ahusam021-byte/MEDHOPE-Core/pull/9), commit 5704f1a8787d4e252bf2752cb185168b1da8ab22. [Main CI](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52253014146) passed 36/36 tests with 100% app coverage and no known npm vulnerabilities; [CodeQL](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52253014116) succeeded. [Scorecard](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52253014262) 7.2/10; SAST 8/10. [Criticality Score](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52253014166) 0.20251/1 with v2.0.4 default configuration and deps.dev disabled. No official release, owner signature, badge or eligibility claim. Phase V lint, interface documentation and signature test are separate proposed changes.
