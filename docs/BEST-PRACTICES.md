# OpenSSF Best Practices readiness — maintainer worksheet

This is an evidence inventory, not a completed OpenSSF application, independent audit or badge. Review the current [OpenSSF criteria](https://www.bestpractices.dev/en/criteria) and answer each applicable criterion truthfully. The maintainer must decide whether to register a project and confirm claims; do not submit on their behalf without authorization.

| Area | Evidence available in this repository | Remaining verification or owner decision |
| --- | --- | --- |
| Project purpose and documentation | README.md, README.ar.md, docs/ARCHITECTURE.md, docs/INSTALLATION.md | Confirm supported environment and limitations. |
| Licensing and contributions | LICENSE, CONTRIBUTING.md, GOVERNANCE.md, docs/THIRD-PARTY.md | Verify rights and policy before distribution. The project has one maintainer. |
| Change tracking and release process | Git history, CHANGELOG.md, docs/RELEASE.md | No official v0.2.0 release or signing claim; owner must authorize and verify release artifacts. |
| Testing and CI | npm test, npm run fuzz, npm run coverage, .github/workflows/ci.yml | Record actual successful runs for exact release commit, including reproduction commands. |
| Static and dynamic analysis | .github/workflows/codeql.yml, tests/security.property.test.js | Review extended CodeQL results and actual property tests; coverage and analyzer success are not a security guarantee. |
| Vulnerability reporting | SECURITY.md, docs/REPOSITORY-SECURITY.md | Confirm private reporting access, establish practical response expectations and demonstrate ongoing triage. |
| Secure design and threat model | docs/ARCHITECTURE.md, SECURITY.md | Synthetic local library only; caller and database owner are trusted. No authentication or production deployment claim. |
| Independent review / ongoing maintenance | PR history and owner ruleset | No fabricated reviewers, activity, organizations or adoption. Obtain genuine review and maintain the project over time. |
| Cryptographic and transport practices | Node built-in SHA-256 for fingerprints and random UUIDs; HTTPS for dependency retrieval | Explain which requirements apply to this local-only example. Hashes are not signatures or authentication. |

## Verified baseline, 28 December 2026

- Default-branch commit `e252148d298055854718e50bd21309b799697d88`: [Scorecard numeric report](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52246134032) 6.6/10 (OpenSSF Scorecard v5.7.0, attempt 2). [CodeQL](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52246133889) succeeded; [CI](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52246133971) passed 33 tests, 100% line/function and 99.21% branch coverage; npm audit reported zero known vulnerabilities.
- The default-branch ruleset was observed as active with no bypass actors, required pull requests and strict linux status checks. Independent approvals are not required while only one maintainer is available.
- Phase III evidence is pending verification on its exact candidate commit. Scorecard's repository score and the local Fuzzing detector are separate; neither demonstrates compliance with every Best Practices criterion.

## Registration checklist

- [ ] Maintainer confirms identity, project URL, scope and licensing.
- [ ] Review all current passing-level criteria, including those not covered in this inventory.
- [ ] Link public evidence only where it directly supports the answer; mark unknown or unmet accurately.
- [ ] Where not applicable, explain why rather than taking automatic credit.
- [ ] Maintainer registers/submits the project and verifies its current public badge status.
- [ ] Update evidence after real changes, and never claim passing/silver/gold until awarded.

Arabic summary: هذه قائمة أدلة للتحضير وليست شهادة أو تسجيلًا. يراجع المالك المعايير الحالية ويتحقق من الأدلة ويصرّح بالإجابات قبل تقديمها. لا تُختلق مراجعات بشرية أو إصدارات أو نتائج.
