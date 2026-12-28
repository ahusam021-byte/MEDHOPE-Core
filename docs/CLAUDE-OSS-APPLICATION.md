# Claude for Open Source — eligibility evidence (draft)

Last checked: 28 December 2026. This worksheet is not an application or acceptance.

The [official Anthropic program](https://claude.com/contact-sales/claude-for-oss) offers six months of Claude Ultra to qualifying open-source contributors. The provider makes the decision; terms and criteria can change.

| Published pathway (paraphrased) | Current verifiable status |
| --- | --- |
| At least 500 dependent repositories, 100 dependent packages or 200,000 monthly registry downloads | Not established; this repository's npm package is private and not distributed through a registry. |
| Named maintainer or committer of a recognized project | Not established from this repository. Owner may supply genuine external evidence. |
| At least 100 merged external PRs authored in the last 12 months | Not established; requires the owner's actual contribution history. |
| At least 20 unique external contributors with merged PRs to an owned repo within 12 months | Not established; MEDHOPE-Core has a sole maintainer. |
| OpenSSF Criticality Score of at least 0.4 | Not yet verified; see the separate workflow in this candidate. |

The program also invites applications from projects on which the ecosystem genuinely depends, even if the listed paths do not fit. No such dependence is asserted for MEDHOPE-Core merely because it is open source or has automated tests.

## Engineering evidence

Refer to [commit-specific results](PROJECT-EVIDENCE.md), the public [repository](https://github.com/ahusam021-byte/MEDHOPE-Core), [security policy](../SECURITY.md), and [AI assistance disclosure](AI-PROVENANCE.md). The observed Scorecard score of 7.2/10 describes security practices; it is **not** Criticality Score (0–1). The separate workflow pins OpenSSF's v2.0.4 CLI and uses its default configuration with deps.dev collection disabled. The output must be interpreted with those limitations; missing measurements are unknown, never zero by default. No score is fabricated, and no criteria are changed to raise the result.

## Owner review before submitting

- Confirm the scope and individual contribution description. AI-assisted changes and automated tests do not count as independent reviewers or third-party adoption.
- Gather genuine personal contribution history and any independently documented downstream adoption.
- Obtain an actual Criticality Score measurement and link its run; do not claim entitlement unless supported.
- Review the program terms and confirm account/region eligibility directly with Anthropic.
- Submit only if comfortable with a truthful application. This document neither submits nor registers a project.

Arabic summary: هذا ملف تحضير فقط. المؤشر الأمني Scorecard ليس Criticality Score. لم يُثبت حتى الآن استيفاء أحد مسارات التأهل، ولا يجوز ادعاء مستخدمين أو مساهمات أو اعتماد غير موجود. يراجع المالك الأدلة والشروط ويقرر التقديم بنفسه.
