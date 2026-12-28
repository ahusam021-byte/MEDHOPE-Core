# Local installation

Extract the entire source archive into a new private directory. Keep the migrations and tests in place. Use a supported, security-patched 24.x Node.js distribution with built-in SQLite, at least 24.24.0. Check upstream patches before reuse. Linux x64 is supported. Windows and macOS are untested.

From the folder containing package.json run

```sh
node -p "process.version + ' / SQLite ' + process.versions.sqlite"
node demo.mjs
```

No npm install or environment file is needed for the demo. For tests, run `npm ci --ignore-scripts` first. If SQLite is missing, check the runtime build. If a migration fingerprint fails, isolate the copy and verify the original archive rather than editing the hash. The demo uses memory. The concurrent and schema reopen tests need a writable private temporary directory. No process listens on a port.
