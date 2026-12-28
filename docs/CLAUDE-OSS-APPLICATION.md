# Claude for Open Source — eligibility evidence (draft)

Last checked: 28 December 2026. This worksheet is not an application or acceptance.

The [official Anthropic program](https://claude.com/contact-sales/claude-for-oss) offers six months of Claude Ultra to qualifying open-source contributors. The provider makes the decision; terms and criteria can change.

| Published pathway (paraphrased) | Current verifiable status |
| --- | --- |
| At least 500 dependent repositories, 100 dependent packages or 200,000 monthly registry downloads | Not established; this repository's npm package is private and not distributed through a registry. |
| Named maintainer or committer of a recognized project | Not established from this repository. Owner may supply genuine external evidence. |
| At least 100 merged external PRs authored in the last 12 months | Not established; requires the owner's actual contribution history. |
| At least 20 unique external contributors with merged PRs to an owned repo within 12 months | Not established; MEDHOPE-Core has a sole maintainer. |
| OpenSSF Criticality Score of at least 0.4 | Measured 0.20251/1 after PR #9 merged (below 0.4); see limitations and run link below. |

The program also invites applications from projects on which the ecosystem genuinely depends, even if the listed paths do not fit. No such dependence is asserted for MEDHOPE-Core merely because it is open source or has automated tests.

## Engineering evidence

Refer to [commit-specific results](PROJECT-EVIDENCE.md), the public [repository](https://github.com/ahusam021-byte/MEDHOPE-Core), [security policy](../SECURITY.md), and [AI assistance disclosure](AI-PROVENANCE.md). The observed Scorecard score of 7.2/10 describes security practices; it is **not** Criticality Score (0–1). The separate workflow pins OpenSSF's v2.0.4 CLI and uses its default configuration with deps.dev collection disabled. The output must be interpreted with those limitations; missing measurements are unknown, never zero by default. No score is fabricated, and no criteria are changed to raise the result.

## Actual Criticality Score measurement

[Workflow run 52252229940](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52252229940) reported `default_score: 0.20202` on 28 December 2026 using v2.0.4, the default scoring configuration, and GitHub-only data (deps.dev disabled). This is below 0.4 and does not establish eligibility. The collector reported `legacy.recent_release_count: 60`, but the GitHub Releases API returned no releases and Git refs listed one tag, `v0.1.0`. The [pinned upstream source](https://github.com/ossf/criticality_score/blob/v2.0.4/internal/collector/github/source.go) explains this: when no release count is available, it annualizes Git tag count using repository age. Thus 60 is a derived signal, not 60 real releases. Do not use it as a release or adoption claim. The workflow now reports the raw count separately. The score is time-sensitive, repository-wide, and depends on the official algorithm and available data.

The [post-merge measurement](https://github.com/ahusam021-byte/MEDHOPE-Core/actions/runs/52253014166) returned 0.20251/1 on the same date, with zero actual published releases and one tag. This still does not establish the critical-infrastructure pathway.

## Owner review before submitting

- Confirm the scope and individual contribution description. AI-assisted changes and automated tests do not count as independent reviewers or third-party adoption.
- Gather genuine personal contribution history and any independently documented downstream adoption.
- Recheck the actual Criticality Score measurement and its limitations before applying; do not claim entitlement unless supported.
- Review the program terms and confirm account/region eligibility directly with Anthropic.
- Submit only if comfortable with a truthful application. This document neither submits nor registers a project.

Arabic summary: هذا ملف تحضير فقط. المؤشر الأمني Scorecard ليس Criticality Score. لم يُثبت حتى الآن استيفاء أحد مسارات التأهل، ولا يجوز ادعاء مستخدمين أو مساهمات أو اعتماد غير موجود. يراجع المالك الأدلة والشروط ويقرر التقديم بنفسه.
