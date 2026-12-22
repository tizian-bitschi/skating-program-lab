# Tests for the 2026/27 Free Skating categories

[Category rules](categories.md) · [Feature inventory](coverage.md)

Each link gives the test function and its file. The expected results use the
[Adult announcement](../rules/isu-adult-2026-27.md), [Senior rules](../rules/isu-senior-2026-27.md)
and [construction rules](../specs/planning-compliance.md).

## Read and select a category

| Expected result | Test |
| --- | --- |
| The category list has only the six categories and **×**. The menu opens the Bronze rules. Back returns to the menu button. | [`the category rules open from the program menu and keep the category`](../../web/tests/category-rules.spec.ts) |
| The six summaries show the applicable limits and roles. Bronze permits a change of foot and prohibits a flying entry. | [`six rule summaries distinguish required roles and category exceptions`](../../web/tests/category-rules.spec.ts) |
| With a required `1F` and Lutz off, all eight suggestions at 10.70 BV stay available. Selection of Silver stops the search and disables comparison, exclusion, copying and adoption. The Flip keeps 0.50 BV. | [`reading during a Bronze search preserves the eight optima until Silver is selected`](../../web/tests/category-rules.spec.ts) |
| The list and the Bronze rules fit four screen sizes in German, English and Russian. | [`rule actions fit and return on touch screens in all languages`](../../web/tests/category-rules.spec.ts) |
| For Masters and Senior, the summary identifies `W(1A<<)` as an Axel. The planner cannot classify `W` alone. | [`only an explicit Waltz downgrade meets the Axel requirement in Masters and Senior`](../../web/tests/category-rules.spec.ts) |

## Profiles and base value

| Expected result | Test |
| --- | --- |
| The six complete examples give 5.40, 8.90, 14.30, 15.70, 32.50 and 32.50 BV. Each element has the expected credit. | [`selected_codes_form_category_programs_without_performance_evidence`](../../tests/theoretical_manual_planning.rs) |
| The browser shows the same ordered codes, credited values and totals. All six programs comply without personal conflicts. | [`${category} shows the guide example with the correct credit for each entry`](../../web/tests/product-behavior.spec.ts) |
| Women and Men have separate identities and share technical rules. Unknown editions cannot select a different profile or table. | [`exact_identities_and_shared_technical_definition`](../../tests/senior_profiles.rs), [`unknown_profile_and_table_versions_never_enter_the_planning_workflow`](../../tests/theoretical_manual_planning.rs) |
| Silver gives a single Lutz 0.60 BV. The missing spin changes from a repairable omission to a violation on completion. | [`draft_omissions_prohibitions_and_unsupported_choices_remain_separate`](../../tests/theoretical_manual_planning.rs) |
| A level above the ceiling keeps its table value. Unresolved credit permits only a subtotal. A personal limit leaves the category verdict and credit intact. | [`unavailable_selections_keep_indices_values_and_known_violations`](../../tests/manual_bv.rs), [`manual_limits_report_components_without_changing_values_or_legality`](../../tests/personal_limits.rs) |
| Gold gives two planned spins 6.40 BV before the user supplies a grade. | [`gold_spin_draft_has_base_value_before_a_goe_request`](../../tests/manual_bv.rs) |

## Jump elements and connections

| Expected result | Test |
| --- | --- |
| Each category offers the permitted jump classes and connections. The default and mixed directions produce different sets. | [`public_jump_listing_matches_independent_six_profile_grammar`](../../tests/planned_jump_domain.rs), [`default_selection_checks_every_gap_and_sequence_step`](../../tests/rotation_preference.rs) |
| The Adult jump limits are 4, 4, 5 and 5. A sequence occupies one place. Senior allows six jump elements and eleven total places. | [`category_jump_types_and_element_boundaries`](../../tests/validation.rs), [`sequence_occupies_one_jump_element_slot`](../../tests/validation.rs), [`six_jump_and_eleven_slot_maxima_do_not_require_exact_counts`](../../tests/senior_profiles.rs) |
| Masters accepts an Axel inside a combination or sequence. A pair without an Axel fails. Removing the required Axel also fails in both Senior categories. | [`masters_accepts_an_axel_inside_a_connection`](../../tests/category_features.rs), [`independent_manual_mutations_reject_source_construction_rules`](../../tests/backend_acceptance.rs) |
| Bronze permits one two-jump combination. A second combination, a third listed jump or an Euler violates a rule. | [`combination_rules_have_independent_boundaries`](../../tests/validation.rs), [`planned_euler_does_not_bypass_category_or_program_limits`](../../tests/manual_bv.rs) |
| Check the two-connection limit, the single three-jump allowance and the sequence limit. A separate Euler combination conflicts with a sequence. Quintuples must be solos. | [`compound_and_euler_count_boundaries_are_source_linked`](../../tests/validation.rs), [`senior_compounds_and_euler_have_independent_boundaries`](../../tests/senior_profiles.rs) |
| An Euler adds no BV. It can connect to an Axel in a combination. A sequence needs a separate direct step into an Axel from a listed jump. | [`planned_euler_transitions_need_no_performance_observations`](../../tests/manual_bv.rs), [`euler_sequence_requires_a_separate_qualifying_step`](../../tests/manual_bv.rs) |
| A rotation preference conflict leaves the BV and competition rules unchanged. | [`manual_conflicts_preserve_values_and_rule_findings`](../../tests/rotation_preference.rs) |

## Repetitions and Waltz

| Expected result | Test |
| --- | --- |
| The third Bronze toe loop loses 0.40. A fourth toe loop across classes in Gold or Masters loses its own value. | [`bronze_excess_jump_loses_only_its_own_credit`](../../tests/manual_bv.rs), [`adult_inherits_all_singles_kind_cap`](../../tests/manual_bv.rs) |
| Adult counts an exact jump inside a combination towards its two uses. A fourth jump of one kind fails even if each rotation class occurs only twice. | [`bronze_combination_and_repetition_boundaries`](../../tests/validation.rs), [`gold_counts_jump_kinds_across_classes_and_inside_combinations`](../../tests/category_features.rs) |
| The second jump of a third repeated triple type or a second repeated quad type has an excess mark. | [`senior_excess_starts_at_the_second_execution_of_the_third_repeated_type`](../../tests/senior_profiles.rs) |
| The service identifies the exact jump, the jump kind and the number of repeated types separately. | [`senior_repetition_keys_distinguish_the_three_rule_612_limits`](../../service/tests/manual.rs) |
| Both Senior categories give 32.50 BV with two solo 3A. Only the second solo shows **Second solo 3A · 80% of 8.00 = 6.40**. A connection with 3A removes the reason in both orders. | [`${category} explains the 80 percent credit only on the second solo 3A`](../../web/tests/product-behavior.spec.ts) |
| The assessment response gives the reason for the second identical solo only. Three identical triples have no reason. | [`only_the_second_identical_senior_solo_reports_a_reduced_credit`](../../service/tests/manual.rs) |
| Senior counts singles, doubles, advanced jumps and repeated advanced types separately. Only the second of two identical advanced solos receives 80%. | [`repetition_counts_kinds_doubles_and_advanced_types_separately`](../../tests/senior_profiles.rs), [`second_advanced_solo_receives_eighty_percent_but_compound_occurrence_does_not`](../../tests/senior_profiles.rs) |
| Bronze ignores the Waltz for counts and BV. Search preserves required occurrences. Ignored optional movements do not create extra results. | [`bronze_waltz_is_ignored_and_retains_planned_identity`](../../tests/waltz_planning.rs), [`ignored_waltz_preserves_exact_required_multiplicity_and_identity`](../../tests/waltz_planning.rs), [`ignored_waltz_has_one_empty_zero_optimum`](../../tests/waltz_planning.rs) |
| Silver and Gold count the Waltz as a zero-value jump element. Silver counts it towards single Axel repetitions. The toe loop alone gives the pair 0.40 BV. | [`silver_and_gold_count_a_waltz_as_one_jump_element`](../../tests/category_features.rs), [`silver_waltz_repeats_as_single_axel_and_consumes_a_jump_box`](../../tests/waltz_planning.rs), [`declared_called_waltz_compounds_have_zero_component_value_and_axel_semantics`](../../tests/waltz_planning.rs) |
| The declared downgrade meets the Axel requirement at 0.00 BV. A bare Waltz in Senior gives no verdict. | [`called_waltz_satisfies_axel_requirement_and_preserves_clean_axel_identity`](../../tests/waltz_planning.rs), [`explicit_waltz_is_zero_credit_but_meets_the_senior_axel_requirement`](../../tests/category_features.rs) |

## Spins and sequences

| Expected result | Test |
| --- | --- |
| Adult eligibility depends on the spin type, entry and change of foot. The regular spin ceilings are 1, 2, 3 and 4. | [`all_twenty_spin_abbreviations_use_profile_roles`](../../tests/spin_validation.rs), [`independently_transcribed_adult_revolution_and_level_boundaries`](../../tests/spin_validation.rs) |
| A second level or a V suffix cannot create a new abbreviation. Gold credits 3.60 for CCoSp3 and 2.70 for CCoSp3V. | [`counts_abbreviation_duplicates_and_required_roles_use_ordered_program`](../../tests/spin_validation.rs), [`full_and_v_cannot_disguise_a_repeated_spin_abbreviation`](../../tests/planned_v_spins.rs), [`planned_v_spins_keep_published_values_and_spin_roles`](../../tests/planned_v_spins.rs) |
| Silver accepts a single regular spin. ChSp1 uses the optional second place. Gold and Masters require the specified spin roles. | [`silver_choreographic_spin_is_optional_and_uses_the_second_place`](../../tests/category_features.rs), [`independent_manual_mutations_reject_source_construction_rules`](../../tests/backend_acceptance.rs) |
| Both Senior categories need a separate flying spin even with a flying combination. Missing required spins or sequences cause violations in a complete plan. | [`senior_requires_a_separate_flying_spin_even_with_a_flying_combination`](../../tests/category_features.rs), [`complete_skeleton_roles_levels_and_draft_obligations`](../../tests/senior_profiles.rs) |
| Gold permits one step sequence through level 2. It needs a skating movement. Features 3–5 give no credit. | [`gold_step_level_and_sequence_count_are_independent`](../../tests/category_features.rs), [`gold_steps_require_movement_and_ignore_features_three_to_five`](../../tests/program_validation.rs) |
| A choreographic spin needs three consecutive revolutions on one foot. A choreographic sequence needs two different movements. Silver permits one such sequence. Gold excludes it. | [`choreographic_families_have_distinct_counts_and_same_foot_recognition`](../../tests/program_validation.rs) |

The planner assumes recognition for each selected code. For Silver ChSp1, this includes
four total revolutions and two revolutions in a basic position. The tests of the code
check selection and counting. They cannot establish that a skater performed those revolutions.
