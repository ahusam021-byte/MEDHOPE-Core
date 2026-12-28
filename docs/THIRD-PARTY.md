# Third-party inventory

The candidate declares no npm runtime packages. Test-only fast-check 5.0.1 and its transitive pure-rand 8.4.2 (MIT licenses) are locked with integrity hashes. Their upstream license files accompany installed packages; no dependency source is distributed in this repository. Node.js and its built-in SQLite are external prerequisites. No runtime, SQLite binary, fonts, media or third-party source bundle is distributed. Consult the applicable runtime distribution's LICENSE and bundled notices before any repackaging.

The original source, examples, tests and documentation distributed here are covered by the repository license. No trademark permission is implied.

## CI-only tooling

The Linux workflow references GitHub's [checkout](https://github.com/actions/checkout) v7.0.1 and [setup-node](https://github.com/actions/setup-node) v7.2.0 by commit. Their code and hosted runner are external prerequisites for CI only. Review their upstream licenses and notices before repackaging. The runner supplies diff.

Scorecard workflow uses ossf/scorecard-action v2.6.0 and github/codeql-action v4.39.7 by full commit SHA, with the CodeQL pin resolved from the upstream v4.39.7 annotated tag. These are CI-only tools; no bundled code is distributed.

The Criticality Score workflow obtains OpenSSF criticality_score v2.0.4 for Linux x64 from its upstream release and pins the SHA-256 from the upstream checksum file. No CLI binary is committed or distributed here.

Phase V adds development-only ESLint 10.17.0, @eslint/js 10.0.1 and globals 17.15.1, with all transitive dependencies and their integrity hashes in package-lock.json. No runtime packages were added. Installed dependencies are not included in the source archive; consult their individual license files before redistributing separately. OpenSSH ssh-keygen and GNU coreutils, Git and gzip are local/CI prerequisites; the disposable signature test uses no persistent key.

Phase VIII proposes Gitleaks v8.30.1 as a CI-only history scanner. The Linux x64 archive is downloaded over HTTPS from the official [upstream release](https://github.com/gitleaks/gitleaks/releases/tag/v8.30.1), with its SHA-256 pinned to the release asset digest. Only the scanner is extracted to a disposable directory. No binary or secret report is committed or distributed.
