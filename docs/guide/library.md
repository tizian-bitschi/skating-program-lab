# Plan and score programs with the Rust library

[User guide](README.md) · [Category rules](categories.md) · [Feature coverage](coverage.md) · [Feature tests](library-tests.md)

The browser uses the library to select elements, assess a plan and search for
programs with the highest base value (BV). Use Rust directly for the additional
tasks below. The browser has no controls for judge grades, execution evidence,
event rule changes or fixed insertion positions.

| Question | Use | Result |
| --- | --- | --- |
| What does the published table list? | [Catalog lookup](#select-the-rules-and-table) | Source row and numerical values |
| Does my planned content meet the category rules? | [Manual BV assessment](#check-a-plan) | Credited BV and a separate construction verdict |
| Does the evidence support the planned features? | [Detailed validation](#check-technical-evidence) | Findings and coverage for each rule |
| How does a change in grade affect the score? | [Score preview](#compare-score-scenarios) | Hypothetical element scores and totals |
| Can I reproduce a published technical score? | [Protocol replay](#replay-a-senior-protocol) | Numerical result from supplied panel data |
| Which elements give the highest BV? | [Planning search](#find-the-highest-credited-bv) | A maximum and alternative compositions |
| Which additions fit between my existing elements? | [Ordered completion](#search-a-finite-list-or-keep-the-existing-order) | A completed order and separate BV subtotals |

## Select the rules and table

1. Select the 2026/27 singles Free Skating profile. Use `adult_profile` for
   Bronze, Silver, Gold or Masters. Use `senior_profile` for Women or Men.
2. Select the matching registry and Scale of Values (SOV).
   The supported table is `ScoringTableId::Isu2786June2_2026`.
3. For an exact published code, use `catalog_row`. For the BV of a supplied
   recognition, use `lookup_base_value`. Check category eligibility separately.

The [catalog](../catalog.md) also contains rows for pairs. The library cannot
score a pairs program. Use `SourceReference::official_url` to get a document
link for a known edition. Keep the document version and location with the result.

For an event with different rules, register a separate profile with source
references and explicit rule replacements. Use
`ProfileRegistry::register_with_program_policy` for a program policy.
The caller must verify the event rules. Unknown versions, conflicting rules
and unsupported mechanisms cannot select a default Adult policy.
See the [profile design](../adr/0002-rule-profiles-proposal.md) and
[registered profile examples](../../tests/registered_planning.rs).

## Check a plan

1. Use `selectable_elements` for individual table choices. Use
   `selectable_jump_elements` for whole jumps, combinations and sequences.
   For one code, use `check_selectable_element`.
2. Apply [personal limits](../specs/personal-limits.md) and the
   [rotation preference](../specs/rotation-preference-proposal.md).
   The default permits only same-direction connections. For a step sequence
   ceiling, use the selection, assessment and search functions with the
   `_with_step_limit` suffix.
3. Put the selections in skating order in `ManualBvRequest`. Use
   `AssumedRecognition` for each selection. For a sequence, include the
   [direct-step assumption](../specs/planned-jump-domain.md).
4. Call `assess_manual_bv`. Compare the table BV with the credited BV.
   For example, a repeated Senior solo jump can receive reduced credit.
   If any credit is unresolved, use `resolved_hundredths` only as a subtotal.
5. For a draft, check `repairable_absences`. For a complete plan, read
   `planning_compliance()`. An error means that the library cannot give a
   verdict. Check personal conflicts separately.

An element with zero BV can use a jump slot. For example, Bronze ignores
`W`. Silver and Gold count `W` as a downgraded single Axel. Use
`W(1A<<)` to specify that classification explicitly, including in Masters
and Senior. See [Waltz counting](../specs/waltz-planning.md).

For a typed `ProfileProgram`, use
`assess_manual_program_with_assumed_recognition` or
`assess_program_legality_with_assumed_recognition`. These checks assume
recognition of the selected levels. See the [construction rules](../specs/planning-compliance.md)
and [six category examples](../../tests/theoretical_manual_planning.rs).

## Check technical evidence

Keep the intended plan, observed execution and Technical Panel recognition
separate. The library cannot infer a call from the movement plan.

| Task | Function and scope |
| --- | --- |
| Check jumps | `validate_program` or `validate_profile_program` checks supported eligibility, counts, repetitions, connections and category obligations. |
| Check regular spins | The `_with_evidence` versions also check indexed spin evidence. Supply the positions, feet, revolutions and other known facts. |
| Check the program in order | `validate_supported_program` checks family limits, spin roles, step and choreographic evidence, and feature use across elements. Order can change which spin receives credit. |
| Inspect rule coverage | `assess_program_legality` identifies evaluated, conditional, missing, unsupported and inapplicable rules. Check the source and the affected element or component. |
| Combine checks and scores | `assess_manual_program` returns the intended BV, indexed findings and optional scoring scenarios. Supplied calls do not fill gaps in the planned feature evidence. |

Missing evidence can leave a rule open even when there are no violations.
Some difficult variations, feature prerequisites and transitions remain
unsupported. See [spin checks](../specs/regular-spin-validation.md),
[coverage examples](../../tests/legality.rs) and
[manual assessment examples](../../tests/assessment.rs).

## Compare score scenarios

1. Prepare a `GoeScenarioPlan` from the manual BV request with
   `GoeScenarioPlan::prepare`.
2. Call `preview_goe_scenario` with a hypothetical final grade of execution
   (GOE) from −5 to +5. Use the same plan for each comparison.
3. To change one element, supply a `GoeScenarioOverride` at its zero-based
   index. You can change the grade, recognition, fall or execution evidence.
   The recognized components and level must match the selection.
4. To simulate second-half credit, specify the index of the first element
   in the second half. The preview assumes this boundary and omits deductions.

For example, the [Gold spin example](../../tests/goe_scenario.rs) uses
`CCoSp3` and `FSSp2` with clean execution. At GOE 0, the sum is 6.40.
At GOE +2, the table adds 0.72 and 0.56. The sum is 7.68.
If you omit all grades, the preview has no score total.

For supplied recognition, use [these scoring functions](../specs/scoring.md).

- `score_element` uses the recognized code, calls, annotations, final
  single-judge grade and fall information. Supported cases include marked
  jumps, combinations, sequences, Euler connections, reduced-value spins
  (`V`), step sequences and choreographic elements. Check the supported
  variants for each family. A call alone cannot determine a final grade.
- `score_planning_scenario` evaluates an ordered scenario without timestamps.
  Use `score_program` for Adult timing and falls or `score_profile_program`
  for the selected profile. Read the technical element score (TES), fall
  deduction and time deduction separately. TES excludes deductions and
  program component scores.
- For additional evidence, use `score_element_with_execution`,
  `score_planning_scenario_with_execution` or `score_program_with_execution`.
  Supply the cause and location of supported errors, such as a step-out
  in an interrupted combination. See [execution examples](../../tests/execution_scoring.rs).

An ignored element and a confirmed no-value element each contribute zero.
An unresolved score prevents an exact TES. Keep the individual results to
identify the cause.

## Replay a Senior protocol

1. Supply typed recognition, calls, printed second-half credit (`x`),
   source references and judge positions for each row.
2. Use `aggregate_panel_goe` to check a grade calculation. Supply one to
   nine grades for a valued row. The library converts each grade to points.
   For five or more grades, it removes one lowest and one highest value.
   It rounds the mean of the remaining points to hundredths.
3. Use `score_protocol_program` for the whole program. For BV alone, omit
   the panel. Keep missing grades distinct from zero grades.

Replay uses printed credit, including supplied `+REP` and deleted components
(`*`). It cannot verify the jump start time or the panel decision.
The caller supplies the rows. There is no PDF import.
See [protocol inputs and errors](../specs/senior-protocol-scoring.md) and
the [twelve Grand Prix replays](../grand-prix-2026-27-replay.md).

## Find the highest credited BV

Keep the default Cargo feature `optimizer` enabled for search, generation
and completion. Search maximizes BV without GOE or timing bonuses.

Use `search_maximum_bv` for the full selected repertoire. Give each required
occurrence a distinct ID. Two required copies need two matches. Their input
order does not fix their positions. An exact whole-element exclusion leaves
its components available elsewhere. A jump-kind exclusion also checks each
component. Use `selectable_elements_with_exclusions` and
`selectable_jump_elements_with_exclusions` to inspect the filtered choices.

The function returns up to five equally good compositions. Reordering the
same whole elements does not create another composition. Check proof of the
maximum and exhaustion of alternatives separately.

For more results, use a `PlanningSearchSession`. Collect results in batches.
After a pause, continue in the same session. A full batch can contain the
last result. Continue until `Exhausted` to verify that no alternatives remain.
Use either the returned batches or the full `confirmed()` list. Cancellation
ends the search. Closing the session releases its state.
See the [search contract](../specs/planning-search.md) and
[session example](../../examples/planning_sessions.rs).

## Search a finite list or keep the existing order

Use these functions when the available choices or permitted placements
are part of the question.

| Task | Input and output |
| --- | --- |
| [Generate candidates](../../tests/candidate_generation.rs) | Give `generate_program_candidates` jump selections, confirmed transitions, Basic spin choices, evidence templates or manual variants. Check exclusions, omitted variants and the candidate and expansion limits in the audit. |
| [Optimize jumps](../../tests/jump_optimizer.rs) | Give `optimize_jumps` or `optimize_profile_jumps` the allowed jumps and explicit supported two-jump combinations. The objective is unfactored jump BV. |
| [Optimize an order](../../tests/program_optimizer.rs) | Give `optimize_program` a finite list of variants with evidence and recognition assumptions. Set count limits, exclusions and required groups of alternatives. Different orders can give distinct results. |
| [Complete a program](../../tests/program_completion.rs) | Give `complete_program` the original entries and permitted additions. Specify insertion gaps relative to the original list. Set absolute positions if necessary. Check original IDs, placements and the original, added and total BV. |

Completion keeps **every** original entry in relative order, including
unlocked entries. In the browser, only required occurrences must survive
adoption. Their positions can change.

Generation, mixed-program optimization and completion also have
`_with_assumed_recognition` versions. Use them for explicit SOV selections
without detailed feature evidence. For completion, the detailed version
maximizes unfactored catalog BV. The assumed version maximizes credited BV.

The [bounded mixed search and completion](../specs/bounded-program-optimizer.md)
allow up to 1,000 definitions, 100,000 validation proposals and 11 slots
for Senior Rule 612 profiles or 10 for other supported profiles.
Check the generation audit, solver termination and enumeration of ties
separately. A proof covers only the supplied choices. A time limit can
leave the maximum unknown.

For a small reference case, compare `optimize_bronze` with
`enumerate_bronze_reference`. Both use only the single Lutz (`1Lz`).
The [solver comparison](../solver-comparison.md) is a separate executable.
