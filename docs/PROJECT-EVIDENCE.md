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
- [Phase II merged PR](https://github.com/ahusam021-byte/MEDHOPE-Core/pull/4)
- [GitHub CI](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52246133971): 33/33 tests, 100% lines/functions and 99.21% branches in app modules, no known vulnerabilities reported by npm audit.
- [CodeQL](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52246133889): successful analysis.
- [OpenSSF Scorecard](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52246134032): 6.6/10 on main at commit e252148d298055854718e50bd21309b799697d88. The pending Phase III work has not been included in that official remote score.
- [AI provenance](AI-PROVENANCE.md) and [Best Practices evidence worksheet](BEST-PRACTICES.md).

The project owner directs the work. ChatGPT generated and submitted documented development changes and helped review automated evidence; no independent human contributor/reviewer or real adoption is asserted. The owner must verify the final results and describe their individual contribution accurately. No official release, security certification, third-party program eligibility or acceptance is claimed. Review the actual submission program's current requirements before sending any application.
