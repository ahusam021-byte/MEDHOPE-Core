# Security review and remaining OpenSSF evidence

Date: 2026-12-28. This is a maintainer worksheet, not a certification, a completed human training record, or a statement that vulnerabilities do not exist. See the [official Passing criteria](https://www.bestpractices.dev/en/criteria/0) and [current proposed answers](../.bestpractices.json).

## Evidence to obtain

| Criterion | Evidence/action | Status before owner review |
| --- | --- | --- |
| release_notes_vulns | Review public project advisories and CHANGELOG for previously disclosed project vulnerabilities. GitHub Releases is empty; the historical source tag is not evidence of a signed or approved release. Apply the official N/A rule if no publicly known project vulnerabilities exist. | Not confirmed |
| report_responses, enhancement_responses | Public Issues had no ordinary issue entries on the review date; the project is very young. Check the applicable reporting period, any other channels and actual responses. Do not generate dummy requests. | No response history established |
| vulnerability_report_private | Owner previously indicated private reporting enabled; verify that the [private form](https://github.com/ahusam021-byte/MEDHOPE-Core/security/advisories/new) is actually available and review [SECURITY](../SECURITY.md). Do not file a test vulnerability. | Owner confirmation needed |
| vulnerability_report_response | Review real confidential reports received within the applicable six-month period; compare acknowledgement dates with the 14-day requirement. If none were received, the official guidance allows N/A. | Private records unavailable |
| know_secure_design, know_common_errors | A primary human developer should understand and be able to apply the concepts below. An AI-generated document, generic quiz score or repository ownership is insufficient alone. | Human knowledge not verified |
| vulnerabilities_fixed_60_days, vulnerabilities_critical_fixed | Triage real project vulnerabilities (public disclosure, severity, fix and release date). Check advisory databases, GitHub security dashboards and owner records; a green npm audit does not prove these criteria. | Alert/history review needed |
| no_leaked_credentials | Review full available Git-history scan and actual secret-scanning alerts; rotate any valid exposed credential and track remediation privately. A zero-finding scan is bounded evidence, not a proof of absence. | New candidate scanner, pending results |
| static_analysis_fixed, dynamic_analysis_fixed | Review actual confirmed CodeQL and dynamic-analysis findings and their fix dates; rerun regressions. Workflow success does not establish an empty alert inventory. | Alert/triage history needed |

## Secure design study guide (not an attestation)

Use the [OpenSSF secure development training](https://openssf.org/edx-courses/), [CWE Top 25](https://cwe.mitre.org/top25/), [OWASP Top 10](https://owasp.org/www-project-top-ten/) and the project's [architecture](ARCHITECTURE.md) and [interface](API.md).

| Principle | Application and limitation in this example |
| --- | --- |
| Simplicity | Small local service, policy and store modules; avoid unnecessary services. |
| Deny by default | Reject missing or malformed actors and invalid requests instead of granting access. |
| Mediate every restricted operation | Verify role, notice and assignment at the service boundary even on replay; the trusted database owner is outside that boundary. |
| Open design | Make the policy and documented limits reviewable rather than relying on obscurity. |
| Separate privileges | Require several conditions for reviewer access, such as current notice, assignment, active role and conflict checks. This is not real multifactor authentication. |
| Least privilege | Limit reviewer scope and CI permissions; avoid persistent credentials. |
| Reduce shared mechanisms | Use fresh databases for test cases and avoid shared mutable state where practical. |
| Usability | Document predictable denials, retries and safe error handling; do not make security dependent on guessing. |
| Minimize exposure | No network endpoint, real identity service, real records or hosted deployment. |
| Allowlist valid input | Reject extra fields, accessors, proxies, unsupported identifiers and out-of-catalog selections. |

Common failure modes to explain and mitigate: SQL injection (parameterized statements); command injection (avoid shell interpolation of untrusted inputs); authorization bypass (server-side scope checks); fake identity (real authentication is absent and must not be simulated by a UUID); replay or stale writes (operation binding and revision checks); transaction or race errors (atomic rollback and concurrency tests); unsafe data exposure (synthetic fixtures only and minimal logs); dependency and CI supply-chain compromise (lock integrity, pinned actions/archives, restricted permissions and audit); mishandled secrets (do not commit them, scan and rotate if exposed). Browser injection and memory safety are relevant if a web interface or unsafe native extension is introduced; this repository does not claim to implement or verify those environments.

### Self-check prompts for the primary developer

Explain in your own words why a UUID is not authentication; what prevents a reviewer from reading an unassigned submission; what happens on audit rollback; why parameter binding matters; why a successful scan is not proof of security; and how you would privately respond to a real exposed credential or vulnerability. Then locate the corresponding code and tests and explain how you would verify a fix. Only the human can decide whether their knowledge and familiarity genuinely satisfy the criteria. Do not publish confidential records or answers that misrepresent training.

## عربي — ما يجب على صاحب المشروع التحقق منه

- تأكد من وجود نموذج خاص للإبلاغ عن الثغرات، ولا ترسل بلاغًا تجريبيًا.
- راجع تنبيهات GitHub الفعلية وسجل البلاغات الخاصة والمواعيد، ولا تستنتج غيابها من نجاح CI.
- افهم المبادئ الأمنية أعلاه بنفسك؛ وجود شرح مولّد بالذكاء الاصطناعي لا يثبت معرفة المطور.
- لا تنشر سرًا أو سجلًا خاصًا أو بيانات حقيقية. عند اكتشاف مفتاح صالح، ألغِه أو بدّله قبل معالجة التاريخ.
- لا تنشر إصدارًا أو تدّعِ الحصول على الشارة دون موافقة المالك والأدلة اللازمة.

## Executed candidate evidence

[PR #13 Linux run 52301348093](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52301348093), head 70aa52894f3d892f37fa55811a0aea22eedc9f38: Gitleaks checksum verified, 46 commits scanned, no leaks detected. This supports a provisional repository proposal for no_leaked_credentials, not an assertion about inaccessible private alerts or other repositories/refs. Maintainer review remains required before saving the answer; later commits require their own scan.

## Public evidence follow-up (2026-12-28)

A fresh public view of the [repository Security overview](https://github.com/ahusam021-byte/MEDHOPE-Core/security) visibly displayed the private report link and explicitly stated there were no published security advisories. Repository API metadata confirmed creation on 2026-12-21, no ordinary public issue entries and no published GitHub Releases. A targeted connected-mail search found no matching messages, but cannot establish the history of other accounts or confidential reporting channels. These observations support three provisional answers for private reporting availability, no known publicly disclosed project vulnerabilities to note in release notes, and the narrower 60-day public vulnerability criterion. No claim is made regarding private reports or any undisclosed vulnerabilities. The proposed CodeQL change provides counts of SARIF result entries, without disabling upload or publishing details; counts are not private alert status or historical remediation evidence. Human knowledge, private report history, issue response history and actual remediation records remain unasserted.

The public OpenSSF page for project 18910 showed 82% saved at the observed time. Repository proposals beyond that figure are not saved answers until the project owner reviews and submits them.
