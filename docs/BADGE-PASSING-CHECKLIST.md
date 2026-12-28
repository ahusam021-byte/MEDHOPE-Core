# OpenSSF Best Practices passing-level evidence map

Reviewed against the [official passing criteria](https://www.bestpractices.dev/en/criteria/0) on 28 December 2026. This is a review worksheet, not registration, verification by OpenSSF or a badge. Criterion identifiers refer to the live form; consult its own detailed guidance and choose its actual answers. "Evidence" means material exists for review, not a certified result. Where information is missing, do not mark the criterion as met automatically.

| Criterion IDs | Project-specific evidence and honest assessment |
| --- | --- |
| description_good, interact, contribution, contribution_requirements | README, API reference, CONTRIBUTING and issue/PR templates provide project scope, obtaining the source, reporting and proposing improvements; confirm actual public access. |
| floss_license, floss_license_osi, license_location | Public repository LICENSE (Apache-2.0); owner should verify rights to original/adapted materials and third-party inventory. |
| documentation_basics, documentation_interface | README, installation and local interface reference; Phase V API reference remains proposed until approved. |
| sites_https, discussion, english | GitHub HTTPS repository, issues and PRs; English and Arabic documentation. Public discussion is for synthetic scenarios only. |
| maintained | Recent real development exists. Project created 21 Dec 2026; durable maintenance history and owner commitment still require assessment. Scorecard's separate Maintained result is zero due to age. |
| repo_public, repo_track, repo_interim, repo_distributed | Public Git history, branches and PRs; AI-generated contributions are transparently labelled, not independent approvals. |
| version_unique, version_semver, version_tags | Package 0.2.0-rc.1 and historical v0.1.0 tag. No official release or new tag. Owner controls final version/tag. |
| release_notes, release_notes_vulns | CHANGELOG is human-readable; final version notes require owner review. No project CVE or release is established; apply official N/A guidance honestly. |
| report_process, report_tracker, report_archive | Public issue templates and URL-addressable issue history for ordinary defects; no confidential information. |
| report_responses, enhancement_responses | Young project; actual qualifying report history must be checked, do not create fake issues or responses. |
| vulnerability_report_process, vulnerability_report_private, vulnerability_report_response | SECURITY policy and private GitHub route; owner previously indicated private reporting enabled; confirm actual availability and response history. Do not claim guaranteed response times or invented reports. |
| build, build_common_tools, build_floss_tools | Interpreted Node.js source; no compiled application or packaged runtime. Document dependency install, demonstration, and archive round trip; consider N/A according to official guidance. |
| test, test_invocation, test_most, test_continuous_integration | Node automated tests, seeded properties, CI and coverage gates; [main CI evidence](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52253014146) at commit 5704f1a8787d4e252bf2752cb185168b1da8ab22: 36 passing, 100% measured app lines, functions and branches. |
| test_policy, tests_are_added, tests_documented_added | CONTRIBUTING calls for regressions for behavior/security changes. Prior PR #8 added property tests and Phase V proposes quality/signature checks. Link concrete diffs after approval. |
| warnings, warnings_fixed, warnings_strict | Phase V proposes locked ESLint recommended rules with zero-warning CI and no suppression. A test-only unused parameter was fixed. Confirm exact candidate's CI before claiming. |
| know_secure_design, know_common_errors | Architecture and tests illustrate authorization, SQL parameterization, replay, validation and rollback. Primary human developer must answer based on actual knowledge; AI assistance is not evidence of that person's knowledge. |
| crypto_published, crypto_call, crypto_floss, crypto_keylength, crypto_working, crypto_weaknesses, crypto_pfs, crypto_password_storage, crypto_random | Node built-in SHA-256 and randomUUID; no passwords, keys or network key agreement handled by app. Source archive signing is separate and owner-controlled. Decide applicable items individually using exact official explanations; no cryptographic implementation or identity certification claimed. |
| delivery_mitm, delivery_unsigned | HTTPS GitHub and npm registry, lock integrity; upstream binaries checksum-pinned, source manifest hash verification. Owner signing not yet performed. Do not claim cryptographic proof of ownership until real signing. |
| vulnerabilities_fixed_60_days, vulnerabilities_critical_fixed | Prior numeric Scorecard and npm audit found zero known vulnerabilities; independent alert review and time-based triage are still required. A scan is not proof of no vulnerabilities. |
| no_leaked_credentials | No secrets are intentionally stored in proposed files; review the entire public history and security alerts. Do not claim a complete credentials audit based on current tree alone. |
| static_analysis, static_analysis_common_vulnerabilities, static_analysis_fixed, static_analysis_often | [CodeQL main run](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52253014116) security-extended succeeded; 13 of 30 historical commits checked according to Scorecard. No hidden findings or claim of all-history coverage. Review actual alerts before release. |
| dynamic_analysis, dynamic_analysis_unsafe, dynamic_analysis_enable_assertions, dynamic_analysis_fixed | Bounded property/negative tests and coverage (JavaScript app, Node and SQLite external prerequisites). No memory-unsafe application source, no production service or continuous coverage-guided fuzzer. Assess N/A and confirmed findings using official definitions. |

## Owner's next decisions

- Confirm the registration identity, source ownership, actual reporting access, applicable security knowledge, and past response and vulnerability records. Registration uses the official [badge site](https://www.bestpractices.dev/); no account or project has been created by this work.
- Review each response on the actual questionnaire before submitting. Do not claim passing/silver/gold, add an earned badge or supply a guessed project ID.
- Obtain a genuine qualified independent reviewer and agree on review process before requiring an approval that would lock a sole maintainer out. Invite only people with relevant interest, no fake accounts or manufactured commits.
- Keep existing strict main checks. Consider requiring the observed CodeQL check after verifying its exact context and GitHub App and testing normal updates; only the owner changes administration settings.
- Approve and sign the exact candidate with an independently controlled key before any separate release decision.

ملخص عربي: هذه خريطة أدلة لمعايير المستوى الأول، وليست شهادة. تُترك المعلومات غير المثبتة للمراجعة، خاصة خبرة المطور البشرية، سجل الاستجابة للتقارير، والمراجعات المستقلة. المالك وحده يراجع الطلب ويسجل المشروع بعد التحقق.

## Follow-up after PR #12

Project 18910 showed 76% in the owner's screenshot after the initial repository proposal import. PR #12 adds four proposals (55/67 total) and changes CodeQL scheduling to daily. This is not confirmation of the live saved percentage. See [remaining evidence and human knowledge checklist](SECURITY-REVIEW.md); do not mark the remaining criteria Met without actual evidence.
