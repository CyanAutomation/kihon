# Agent instructions

## Programmatic capability parity

- For each meaningful user-visible data read or domain action, provide a documented, typed, tested programmatic equivalent where appropriate. Share domain logic, validation, and authorization across callers. Do not weaken authorization, expose privileged operations outside existing authorization/trust boundaries, or add endpoints for presentation-only behavior. New features should demonstrate parity or document a concise rationale.
- This is a UI foundation; visual primitives and presentation controls do not need network endpoints. For future domain actions, document the appropriate shared library or API boundary.

## Changed-code audit

- Install locked development dependencies with `npm ci`.
- Use Node 26 or later and the lockfile-installed Fallow `4.0.1` with `fallow-type-aware@4.0.1`. Verify `./node_modules/.bin/fallow --version`; never use a global or unpinned Fallow copy.
- After staging intended JavaScript or TypeScript changes, run `npm run fallow:changed -- --staged --format json`. Review the actual verdict and introduced findings. A zero-file or invalid report is unverified, not clean. Fix or explain findings in the PR. Report tooling errors as unverified.
- Before declaring a PR ready, set `TARGET_BRANCH` from the actual PR target. Run `git fetch --no-tags origin "refs/heads/$TARGET_BRANCH"`; only after it succeeds, resolve the target with `target_sha="$(git rev-parse --verify 'FETCH_HEAD^{commit}')"`, then `base="$(bash scripts/resolve-fallow-merge-base.sh "$target_sha")"`. Resolve `head="$(git rev-parse --verify 'HEAD^{commit}')"`. The helper uses `git merge-base --all` and requires one full 40-character merge base. Missing refs, failed fetches, invalid SHAs, and ambiguous criss-cross histories are execution errors; do not choose one base arbitrarily.
- Run the full branch audit after staging and committing the changes: capture `npm run --silent fallow:changed -- --base "$base" --format json` and its exit status, then pass the report, status, full base, full head, artifact path, diagnostics path, `4.0.1`, and `enabled` to `scripts/fallow-ci-report.mjs`. Review its validated verdict and artifact. This comparison includes committed changes that the staged audit misses. Keep coverage, type-aware projects, duplication scope, rule severities, architecture checks, and the existing audit gate intact; `.fallow-changed.json` intentionally disables health coverage for this changed-code audit.
- Keep existing tests, typechecking, builds, and security checks. Do not suppress new findings or use a global Fallow installation to make the audit pass. The PR workflow fails closed on version, report, comparison, gate, or artifact errors; valid findings remain advisory while the audit is calibrated.

The changed-code audit uses a coverage-independent config because transient V8 coverage is absent in a clean checkout and baseline snapshots. Existing coverage-based Fallow reports and test coverage remain unchanged.
