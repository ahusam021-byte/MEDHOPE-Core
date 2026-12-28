# Repository security settings (owner action required)

On 2026-12-28 the GitHub API confirmed active ruleset 30476470 for the default branch: no bypass actors, no force push/deletion, PR required, resolved review threads and strict linux check. Classic branch protection is not the mechanism used. Private reporting was enabled by the owner; this connector cannot independently read its status. In Settings > Rules > Rulesets create an active branch ruleset targeting main. Block force pushes and deletion, require pull requests and the successful CI check (select the actual linux check from GitHub), and add CodeQL after its first successful run. Keep required independent approvals at zero while there is only one maintainer; add independent review when available. Review bypass permissions explicitly and preserve owner recovery access. Do not claim independent review.

In Settings > Security > Advanced Security (or Code security and analysis), enable private vulnerability reporting and verify the Security tab offers Report a vulnerability. Do not publish test vulnerabilities.

CodeQL is static analysis, not a penetration test. The seeded mutation tests and fast-check properties are bounded fuzz-style tests, not an OSS-Fuzz integration or a guarantee of Scorecard credit.
