# Fallow 4.0.1 adoption

Kihon pins `fallow@4.0.1` and `fallow-type-aware@4.0.1` exactly. The official
Fallow release is the signed `v4.0.1` tag at commit
`e36b983adf074a1382fb1041fa1a40068986a69d`; the npm package integrity is
`sha512-LcfTW4CIIZmfN3usIu3lkBIACM5D1ulbJmt/B/GRSDCnGqO8Ryd2gTZrcSBpxbZssvjetI058KbUwhWco8X3NQ==`.
CI checks both installed versions and the reporter rejects any audit version
other than the exact expected version. See the [official v4.0.1 release notes](https://github.com/fallow-rs/fallow/releases/tag/v4.0.1).

## Preserved project policy

The preview from `fallow migrate v4 --preserve-v3-defaults` was reviewed before
applying it. It kept Kihon's entry and support paths, all four TypeScript
projects, best-effort type-aware mode, and `coverage/v8` input. The migration
renamed `duplicates` to `duplication` and explicitly retained the v3 test-file
duplication scope, including the existing `src/js/**` ignore. The changed-code
config still sets health coverage to `null`; the normal health command still
reads V8 coverage.

The migrated root config records the v3 rule severities. The changed-code config
also explicitly retains the existing error gates for duplicate exports,
unresolved imports, complexity, route conflicts, and related checks because v4
lowers their defaults. Fallow 4 moved cycle, boundary, and policy findings out
of `dead-code`, so Kihon has a separate `fallow:architecture` command. The
changed-code audit runs Fallow's architecture analysis with the rest of its
default audit profile.

Kihon had no separate enforced v3 health job to keep on a legacy binary. The
v4 health command keeps its configured coverage input. The reporter still has
a strict v3 adapter for regression fixtures; CI accepts only v4 protocol 1,
schema 1, and version `4.0.1`.

## Reporter and CI checks

Fallow 3.59.1 audit JSON used schema 15; Fallow 4.0.1 uses protocol 1 and
schema 1. The reporter validates exact version and schema, complete analysis
sections and finding counts, attribution, diagnostics, exit status, gate
outcomes, changed-file count, and exact base/head references. Empty v4
`workspace_diagnostics` may be omitted by the CLI; a malformed or degraded
diagnostic list remains an execution error. CSS is required for Kihon's enabled
styling profile, and the core complexity and vital-sign sections are always
required. Artifacts contain only bounded, sanitized finding identities.

The workflow verifies one full merge base from `git merge-base --all` and
rejects an ambiguous criss-cross result. It validates the checked-out head SHA,
passes the exact version and styling profile to the reporter, and retains the
validated artifact for seven days. Reporter fixtures exercise both schemas,
real locked Fallow 4.0.1 clean/warning/finding/error results, invalid and
missing sections, exit mismatches, and the merge-base resolver's single-base
and criss-cross cases.

The migration follows the reviewed
[Testacoda PR #64](https://github.com/CyanAutomation/testacoda/pull/64) and
[Budokon PR #313](https://github.com/CyanAutomation/budokon/pull/313) patterns
while retaining Kihon's own config, test scope, coverage behavior, and rule
severities.
