# Repository security settings (owner action required)

The connector cannot change or verify repository rulesets or private vulnerability reporting. In Settings > Rules > Rulesets create an active branch ruleset targeting main. Block force pushes and deletion, require pull requests and the successful CI check (select the actual linux check from GitHub), and add CodeQL after its first successful run. Keep required independent approvals at zero while there is only one maintainer; add independent review when available. Review bypass permissions explicitly and preserve owner recovery access. Do not claim independent review.

In Settings > Security > Advanced Security (or Code security and analysis), enable private vulnerability reporting and verify the Security tab offers Report a vulnerability. Do not publish test vulnerabilities.

CodeQL is static analysis, not a penetration test. The seeded mutation tests are local fuzz-style tests, not an OSS-Fuzz integration or a guarantee of Scorecard credit.
