# Security reporting

The sole security contact for v0.1.0 is [@ahusam021-byte](https://github.com/ahusam021-byte). A profile link identifies the contact and is not a confidential inbox.

Invited reviewers should use the established private channel through which the maintainer provided access. If GitHub offers **Security → Report a vulnerability** on the repository, use that private form. If neither route is available, request a private contact method without disclosing the issue. Never send vulnerability details in issues, pull requests or public discussions.

Provide only the version, affected rule, impact and minimal synthetic reproduction. Do not include real records, credentials, database files or raw logs. The maintainer will triage privately, reproduce with synthetic fixtures, prepare regression tests and coordinate disclosure. No guaranteed response time is offered.

## Scope

The exercise trusts the caller, database owner and fixture code. Actor IDs cannot authenticate people. A failed revocation may leave an assignment active. Confirm the retry before assuming access ended. Withdrawal preserves history. Never use this example with real applications or expose it as a hosted service.

## Audit limitations

Coverage is not proof of security. Scorecard assesses repository practices, not application exploitability. The development candidate requires maintainer review; the private reporting route must be confirmed before opening community contributions. Do not use personal access tokens for CI unless separately justified and reviewed.

## Private reporting for the candidate

Use [private vulnerability reporting](https://github.com/ahusam021-byte/MEDHOPE-Core/security/advisories/new) only if enabled and accessible. Otherwise request a confidential channel without technical details. The owner must confirm availability before inviting external reports. Acknowledge, triage, fix and coordinate disclosure privately; no guaranteed SLA. See [owner settings checklist](docs/REPOSITORY-SECURITY.md).

## Triage and evidence

For each actual report, maintain a confidential record of received date, acknowledgement, severity rationale, affected revision, confirmed findings, fix and verification date, and disclosure/release status. Keep sensitive details and credentials out of public logs. Review actual GitHub CodeQL, Dependabot and secret-scanning alerts as well as regression/property-test failures; successful workflow execution is not an alert inventory. If a potentially valid credential is found, revoke or rotate it first, privately assess exposure, and coordinate history remediation with the owner rather than suppressing the finding. See the [maintenance evidence and learning checklist](docs/SECURITY-REVIEW.md). This is a process proposal, not a claim about past reports, a guaranteed response time, or an authorization to release.

## Verified public reporting route

On 2026-12-28 the public [Security overview](https://github.com/ahusam021-byte/MEDHOPE-Core/security) displayed the Report a vulnerability link and no published security advisories. The link leads to the documented private submission form; GitHub authentication may be required. No test report was submitted and private reports, private alert counts and response times were not accessible. Continue to review those separately.
