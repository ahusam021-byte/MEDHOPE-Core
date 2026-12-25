# Architecture and invariants

The demo calls fixture helpers and the application service. The service uses a preset bilingual catalog and SQLite store. Three ordered, fingerprint-checked migrations create strict tables, transition guards and audit target attribution. The schema belongs to this example only. Never open an existing installation with it.

## State and retries

A synthetic profile precedes one case per learner. The first write can save a draft or submit complete choices. Draft edits advance the case revision. Submission freezes a snapshot and locks the profile. Withdrawal requires confirmation, advances the revision, removes assignments and ends editing. Reading the current state is distinct from replaying an earlier receipt.

For write operations use the current profile and case versions (pv and cv), case reference (ref) and a fresh UUIDv4 operation ID (op). The initial case has an empty reference and version zero. Profile saves use only pv and the academic fields. For withdrawal replace the assistance fields with confirm set to yes. The per-learner receipt binds action and sorted fields. An identical retry returns the original result. Changed payloads and stale requests fail. New requests must still pass current role and notice checks.

## Review

An active reviewer needs a current notice, a submitted snapshot and assignment matching the current revision, no self-review and no recorded conflict. List and detail use the same query. Recusal records a conflict and removes the assignment. Fixture revocation deactivates a reviewer and clears grants. Previously displayed material cannot be recalled.

## Trust and failure

The synthetic harness supplies actor IDs. No transport, credentials or administrative endpoint exists. Fixtures model policy inputs, never real proof of consent or independence. Server-side rules are illustrated as functions within a trusted Node process.

An immediate SQLite transaction holds checks, effects, receipts and success events together. An audit failure aborts the operation. Handled service denials are recorded separately after rollback. Unexpected database failures propagate. Fixture setup and low-level SQL are trusted test code outside service denial logging. No distributed concurrency or cryptographic audit guarantees are claimed.

## Identity and notice policy

The service and fixture scope helpers call the policy module before starting a transaction. A synthetic actor is a plain object with an own, non-accessor, lowercase UUIDv4 id. Extra role claims confer no authority. Missing actors receive 401, malformed actors 403. Neither supplies a value to a user lookup. An anonymous denial event is the only intended database effect. If logging fails, the error propagates without granting access.

A fixture assignment requires an active non-founder reviewer with the current notice, exactly as review does. The notice check concerns the reviewer receiving access. It does not replace the submission's historical learner notice. Removing the reviewer notice blocks new assignments, reads and self-recusal. It does not delete prior assignments. Restoration of the current notice can restore visibility if the grant is otherwise valid. Use explicit revocation for lasting removal. Revocation never requires the target's notice. A failed revocation must be retried and confirmed before assuming that access ended.

Only the service and the fixture harness are entry points. Internal SQL, policy helpers and caller-controlled JavaScript remain inside the trusted process boundary.

## Logical flow

```mermaid
flowchart TD
  A[Synthetic demo or tests] --> B[Service entry points]
  B --> C[Policy and identity shape]
  B --> D[Preset catalog]
  B --> E[Transactional store]
  C --> E
  E --> F[(SQLite synthetic records)]
```

The caller and database owner remain trusted. The diagram is not a deployment architecture.
