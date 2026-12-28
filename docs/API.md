# Local interface reference

The public exercise entry points are synchronous functions, not network endpoints. Node.js 24.x on Linux x64; data is fictional. The caller, JavaScript process, fixture setup and database owner are trusted. A syntactically valid UUID does not authenticate anyone.

| Function | Input | Successful result |
| --- | --- | --- |
| `open(path = ':memory:')` in app/store.mjs | String path to a new or compatible exercise SQLite database | Open DatabaseSync; caller closes it in finally |
| `write(db, actor, action, input)` | Open database, synthetic actor, operation name, exact input object below | String `saved`, `submitted` or `withdrawn` |
| `own(db, actor)` | Database and active student with current notice | Object with profile and application; each null if absent |
| `assigned(db, actor, ref = null)` | Database, active non-founder reviewer with current notice, optional canonical case UUID | Array of currently assigned submitted snapshots, with id, revision, submitted timestamp; empty for no assignments |
| `recuse(db, actor, ref, revision)` | Database, authorized reviewer, case UUID and positive safe integer revision | Undefined; records conflict and deletes current grant in transaction |

An actor must be a plain non-proxy object with an own, non-accessor, lowercase UUIDv4 string id. Role and current notice are read from the database; extra role claims have no authority. Do not open real records or trust IDs provided by a real user.

## Write payloads

All fields must be own enumerable data properties on an ordinary non-proxy object, with string values no longer than 64 characters. Extra/missing fields, accessors and non-string inputs fail. Field values use catalog keys, not translated display text; see app/catalog.mjs.

| Action | Required fields | Semantics |
| --- | --- | --- |
| profile | pv, country, campus, subject, degree | pv is current profile version as decimal string (0 initially); no editing after submission |
| draft | op, pv, cv, ref, term, reason, scope | Current profile/case versions, empty ref and cv 0 initially, new UUIDv4 op. Assistance selections may be empty |
| submit | op, pv, cv, ref, term, reason, scope | Complete valid selections; creates immutable snapshot on submission |
| withdraw | op, pv, cv, ref, confirm | confirm must be yes; requires submitted case; removes assignment and retains history |

An identical authorized operation retry returns the original receipt. A changed retry or stale revision fails; authorization and notice are checked even on replay. Catalog example: XA/island/other/ug for a profile, first/gap/part for assistance. Call `own` or the trusted fixture `form` to read current state; do not guess revision numbers.

## Error handling and audit

Expected denials throw `Stop` from app/store.mjs, with message/code, numeric status and fields array. Status is an illustrative application value, not an HTTP response. 400 malformed payload/identifier, 401 missing actor, 403 invalid identity or forbidden role, 404 inaccessible/missing assignment, 409 stale or locked state or missing notice, 422 incomplete/invalid choice. The transaction rolls back denied changes; an audit denial is attempted separately. Unexpected database failures propagate; do not assume success if audit or transaction completion fails. No access grant or receipt is guaranteed on failure, and previously disclosed data cannot be recalled.

## Example

```js
import {open} from './app/store.mjs'
import {own, write} from './app/service.mjs'
import {fixtures, enroll, form} from './tests/fixtures.mjs'

const db = open()
try {
  const {learner} = fixtures(db)
  enroll(db, learner)
  const result = write(db, learner, 'submit', form(db, learner))
  console.log(result, own(db, learner).application.state)
} finally {
  db.close()
}
```

Expected: `submitted submitted`. Fixture helpers are trusted educational setup, not administrative interfaces. See [architecture](ARCHITECTURE.md) and [testing](TESTING.md) for invariants and supported environment.

ملخص عربي: هذه دوال داخل عملية Node.js موثوقة وليست API شبكية. جميع البيانات اصطناعية. يجب تمرير الحقول المحددة وإصدارات السجلات الحالية، مع مراجعة الأخطاء وعدم اعتبار UUID مصادقة حقيقية.
