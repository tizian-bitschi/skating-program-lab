# Skating Program Lab

Plan singles Free Skating programs with the browser application or the Rust library.
The 2026/27 categories are Adult Bronze, Silver, Gold and Masters, Senior Women and Senior Men.
The tool checks planned content. It cannot give an official score.

## User guide

- [Start the application and choose a task](docs/guide/README.md)
- [Generate a repeatable step pattern for practice](docs/guide/steps.md)
- [Set limits, enter a program and correct a violation](docs/guide/program.md)
- [Check the rules and example programs for all six categories](docs/guide/categories.md)
- [Find, compare and adopt programs with the highest base value](docs/guide/suggestions.md)
- [Use the Rust library for technical evidence, scoring and ordered completion](docs/guide/library.md)
- [Find screenshots and feature coverage](docs/guide/coverage.md)
- [Find the expected results and named tests for each feature](docs/guide/coverage.md#find-the-test-for-a-feature)

## Current capabilities

The following sections describe the Rust library. See the [browser guide](docs/guide/README.md) for the controls available in the application.

With the default `optimizer` feature, `search_maximum_bv` proves the best
theoretical Adult Bronze, Silver, Gold, Masters or Senior Women/Men composition
from complete profile- and preference-selected choices,
exact required occurrences and semantic exclusions. It runs until proof or
cooperative cancellation. It returns up to five equally optimal whole-element compositions, with
separate maximum-proof and alternative-exhaustion status. `PlanningSearchSession`
adds uncapped collection in caller-sized batches, with cooperative pause/resume
and explicit exhaustion in the same open session. See the
[planning-search contract](docs/specs/planning-search.md) and the
[session acceptance evidence](docs/planning-session-acceptance.md).

Complete category construction verdicts are available through
`ManualBvAssessment::planning_compliance()` with a
[positive source inventory](docs/specs/planning-compliance.md).

For theoretical program construction, use `assess_manual_bv` to calculate
base value from ordered SOV codes and check composition without supplying
spin or step feature evidence. See the [assumed-recognition API](docs/specs/assumed-recognition.md).
Planned Adult Waltz intentions, source-specific counting and zero-value alternatives are
documented in the [Waltz contract](docs/specs/waltz-planning.md).
`selectable_jump_elements` lists profile- and preference-permitted atomic jump
code intentions, including sequences and Euler connections, with no
1,000-variant cap. `RotationPreference::default()` restricts each compound to
same-direction connections; `AllowMixedDirections` explicitly opts into the
broader theoretical repertoire. Manual assessment preserves BV and reports
personal conflicts separately from rule findings. See the
[rotation preference](docs/specs/rotation-preference-proposal.md) and
[planned jump grammar](docs/specs/planned-jump-domain.md).
`PersonalLimits` caps each exact regular-spin abbreviation at Basic or level 1–4
and each jump kind at a listed rotation class (Single through Quintuple).
Selection, generation, optimization and immutable completion share these limits;
manual assessment reports personal conflicts separately from BV and competition
legality. Empty limits preserve existing behavior. See the
[personal limits contract](docs/specs/personal-limits.md).
`selectable_elements_with_step_limit`, `search_maximum_bv_with_step_limit` and
`assess_manual_bv_with_step_limit` add an optional Basic–4 step-sequence ceiling
while preserving existing request layouts and category-rule findings.
The [manual category workflow](docs/manual-category-planning.md) explains selection,
credited values and the distinction between drafts, violations and unsupported choices.
Prepare a `GoeScenarioPlan` from the selected codes to run
`preview_goe_scenario` with a uniform final GOE and individual overrides.
The [BV-first acceptance matrix](docs/milestone-89.md) covers Adult and Senior
manual BV, composition, full optimization and locked completion.

The [Senior Grand Prix integration audit](docs/milestone-75.md) maps the six
workstreams to parent acceptance evidence and a source-ordered eleven-slot
conditional completion scenario.

The [Senior Grand Prix benchmark report](docs/senior-grand-prix-benchmarks.md)
records offline source-derived domains, independent optimum/tie oracles and native
Debug/Release limits for full optimization and immutable completion.

The [official Grand Prix replay report](docs/grand-prix-2026-27-replay.md)
records exact TES parity for twelve source-verified programs and explicit
manual-assessment evidence gaps.

Senior numerical scoring also supports triple/quad calls and explicitly supplied
judge panels. [Protocol replay](docs/specs/senior-protocol-scoring.md) separates
printed official credit from timing verification and legacy hypothetical GOE.

- **Legality coverage:** `assess_program_legality` reports individual evaluated,
  conditional, missing, unsupported and nonapplicable rules, with source editions
  and event replacements. Draft omissions are indexed separately from final
  violations. See the [profile matrix and coverage contract](docs/specs/legality-coverage-proposal.md).

- **Locked completion:** `complete_program` inserts finite supported additions
  around immutable original entries, with explicit insertion boundaries, full
  ordered validation, provenance, BV subtotals and bounded equal-optimum proof.
  See the [completion contract](docs/specs/bounded-program-optimizer.md#immutable-ordered-completion-66).

- **Domain model:** Ordered programs with planned jumps, combinations, sequences and spin structures; versioned ruleset/table identities; and separately supplied execution observations, panel recognition and technical calls.
- **Validation:** Additive, profile-selected regular-spin plan checks with typed evidence and explicit family coverage, plus partial, source-linked jump checks for all four Adult categories, including jump eligibility, jump-element limits, combinations/sequences, Euler, repetitions and the Masters Axel requirement. Unresolved transitions and other missing information remain explicit; an empty finding list **does not** prove full program compliance.
- **Scoring:** Versioned base values and hypothetical final single-judge GOE for the twelve clean single and double jumps (1T through 2A) and supported technical-call variants, including cumulative error limits and supplied single-jump +REP. A limited set of recognized two- and three-jump combinations, supplied Euler/sequence units and component stars, all representable regular/V spins and levels, StSq, ChSq1, ChSp1 and selected zero-value outcomes are supported. Additive `*_with_execution` entry points accept separately supplied error evidence for verified interrupted-unit scenarios. Program scenarios can report TES and separate deductions where the required inputs and rules are supported; an optional second-half boundary is only a hypothetical planning assumption.
- **Candidate generation:** `generate_program_candidates` builds a deterministic finite supported domain from exact Adult profiles, jump selections, Basic-spin abbreviations, explicit evidence templates and personal filters. Its audit separates declared-domain completeness from solver proof; see the [contract](docs/specs/bounded-program-optimizer.md#finite-candidate-generation-65).
- **Optimization:** `optimize_program` handles finite ordered mixed-element Single Free Skating scenarios with explicit recognition assumptions, shared profile validation, personal exclusions and catalog scoring; see the [mixed-program contract](docs/specs/bounded-program-optimizer.md). `optimize_jumps` uses Pumpkin to maximize **unfactored jump base value** within an explicitly supplied finite jump-only domain for Bronze, Silver, Gold or Masters. It supports user exclusions, clean solo jumps and explicitly listed supported two-jump combinations. Results distinguish proven optimality, infeasibility, incomplete searches and completeness of equal-optimum enumeration. The earlier `optimize_bronze` and exhaustive reference remain limited 1Lz examples.

**Current limits:** Difficult-variation categories, some feature prerequisites, Euler consequences and full execution/panel recognition remain unmodeled. The mixed-program optimizer rejects unsupported variants and retains explicit proof limits. Optimization results are maxima only within their stated candidate domains, **not** official or global program maxima. For planned regular-spin checks, see the [supported-case matrix](docs/specs/regular-spin-validation.md). For exact coverage and limitations, see [implementation status](docs/implementation-status.md).

## Documentation

- Current complete backend planning acceptance and native baseline comparison:
  [#132/#138 readiness report](docs/milestone-132.md).

- Complete six-profile theoretical planning acceptance and repeated native Release
  evidence: [#117/#125 readiness report](docs/milestone-117.md).

- Controlled optimizer integration acceptance: [#104 report](docs/milestone-104.md),
  with identical-request repeated benchmarks, native observations and remaining limits.

- Manual program entry point: `assess_manual_program` returns intended BV,
  independent optional GOE scenarios and indexed validation for one ordered plan.
  See the [assessment contract](docs/specs/manual-program-assessment-proposal.md)
  for missing-GOE, draft/completion and partial-coverage semantics.

- Product scope and stages: [requirements](docs/requirements.md).
- Module boundaries and data flow: [architecture](docs/architecture.md). Current support and tests: [implementation status](docs/implementation-status.md).
- Cross-workstream coverage, compatibility and remaining limits: [foundation milestone #44](docs/milestone-44.md).
- Four backend workflows, merged workstreams and acceptance evidence: [product milestone #63](docs/milestone-63.md).
- Domain work: [Adult rules](docs/rules/isu-adult-2026-27.md), [source editions and open questions](docs/rule-sources.md), and [source review](docs/rule-review.md).
- Feature work: [scoring](docs/specs/scoring.md) and [optimization](docs/specs/optimization.md), including the [category-aware jump optimizer](docs/specs/optimization.md#category-aware-jump-optimizer). Solver evidence: [Pumpkin ADR](docs/adr/0001-pumpkin.md) and [comparison](docs/solver-comparison.md).
- Coding agents: [AGENTS.md](AGENTS.md).

## Development

Install Rust with `rustup`; the repository selects the toolchain, `rustfmt` and `clippy`. Run:

```sh
cargo build
cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo test
cargo test --no-default-features
```

Check the guide references with Python 3.9 or later. Run the HTTP tests
and build the two local services before the browser tests. Playwright starts
both services offline. The local browser tests use Chrome by default.
CI uses Chromium and divides the browser tests into eight parallel jobs.
Each job has its own services and one browser worker to keep searches independent.
Before you run the commands, set `CARGO_PROFILE_TEST_OPT_LEVEL=1` and
`CARGO_PROFILE_DEV_OPT_LEVEL=1` in your shell to match CI.
An unoptimized Senior search can exceed the HTTP test time limit.

```sh
python tools/check_guide_tests.py
cargo test --manifest-path service/Cargo.toml --locked
cargo build --manifest-path service/Cargo.toml --locked --bins --examples
npm ci --prefix web
npm run build --prefix web
npm test --prefix web -- --workers=1
```

Find fresh browser captures in `web/test-results/`. The guide keeps the
[historical screenshots](docs/guide/coverage.md#screenshots) separately.

The [solver comparison](docs/solver-comparison.md) has separate checks. Licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE). Commercial use is not permitted.


## C2 browser application

The [alternative adoption workflow](docs/c2-adoption.md) replaces interchangeable
content and keeps required occurrences. Each adoption uses one step in the program history.
On the [start page](docs/guide/README.md#choose-a-task), select **Program planner** or **Step generator**.
The planner opens **My programs**. The [planning areas](docs/c2-panels.md) of a program are **Program**, **Ability** and **Suggestions**.
Open **Ability** to change limits or exclusions. In **Suggestions**, check the settings before you start a calculation.

The Vue/TypeScript application and native Axum/Tokio service now expose real
profile/repertoire selection on one local origin. See the
[run instructions and #155 acceptance evidence](docs/c2-repertoire.md).
The [ability controls](docs/c2-ability.md) show switches or sliders for the forms that the category permits.
The editor identifies personal conflicts and keeps all entries.
The [manual program editor](docs/c2-manual.md) supports real whole elements,
stable occurrences and automatic shared-core assessment. The [local workspace](docs/c2-workspace.md) saves current inputs automatically and restores ordinary assessment without starting a search. Search workflows are
available through explicit calculation. The [integrated continuation journeys](docs/c2-continuation.md)
cover exclusion, adoption, undo and reload in the redesigned workspace.

The [exact connection controls](docs/c2-exclusions.md) exclude and restore whole
jump connections while preserving their components, longer wholes and saved
constraints across category changes.
