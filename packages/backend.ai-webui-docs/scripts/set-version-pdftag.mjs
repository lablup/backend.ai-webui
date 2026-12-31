#!/usr/bin/env node
// Does nothing on purpose. `docs-version-pdftag-pr.yml` still exists on the
// release branches up to 26.10 and runs this file from `main` on every release;
// with no edit to commit it opens no pull request. The site build resolves the
// versions itself (ADR 0070). Delete this once those branches get no releases.
console.log("no-op: the docs site build resolves versions from the release tags.");
