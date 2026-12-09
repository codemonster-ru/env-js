# env-js engineering

## Parsing and test data

Preserve the documented lookup order from [README.md](../README.md). For parser or loader changes, test file values, defaults, missing keys and preservation of existing process values. Cover parsing cases affected by the change, such as comments, blank lines, line endings, quotes and equals signs inside values.

Use the tracked synthetic `tests/.env.example` or temporary synthetic fixtures for qualification. Keep local `.env` files, inherited environment values and credentials out of prompts, logs and retained evidence. Isolate tests that change `process.env` and restore affected keys afterward.

## Compatibility checks

Retain the [Tests workflow](../.github/workflows/tests.yml) on Node.js 18, 20 and 22 and the [commit subject check](../.github/workflows/commit-subjects.yml). Run the repository checks in [CONTRIBUTING.md](../CONTRIBUTING.md).

For changes affecting package compatibility, build and pack locally, then verify the installed archive in a clean consumer. Exercise ESM import, CommonJS require and TypeScript declarations through the public package entry point. Record each result by entry point and tested Node.js version. Report existing failures as baseline findings and keep product fixes separate from engineering configuration.

## Release authority

Follow [CONTRIBUTING.md](../CONTRIBUTING.md) and [SECURITY.md](../SECURITY.md). The [release workflow](../.github/workflows/release.yml) starts from a matching `v*` tag on a commit reachable from `main` and publishes with npm provenance. Configuration pull requests leave package versions, release workflows and release tags untouched.
