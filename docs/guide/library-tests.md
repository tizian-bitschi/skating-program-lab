# Rust library feature tests

[Library guide](library.md) · [Feature inventory](coverage.md)

Each row gives an expected result and the test functions that check it.
Follow a link to the test file. Search for the function name in that file.
Run `cargo test` with the default features to include the optimizer tests.
For the separate solver comparison, use the [comparison instructions](../solver-comparison.md).

## [Select the rules and table](library.md#select-the-rules-and-table)

| Expected result | Tests |
| --- | --- |
| Use the published catalog rows and GOE columns for the selected edition. | [`all_published_numeric_cells_match_the_independent_source_extraction`](../../tests/catalog.rs) |
| Reject an absent code or edition. A table row alone does not permit scoring. | [`exact_lookup_rejects_absent_codes_and_editions_without_fallback`](../../tests/catalog.rs), [`known_catalog_rows_do_not_expand_recognition_or_scoring_support`](../../tests/catalog.rs) |
| Keep the document link specific to its edition. | [`scoring_sources_resolve_exact_official_versions`](../../tests/domain.rs) |
| Use a registered event policy for planning. Reject conflicting replacements and unsupported mechanisms. | [`registered_category_supports_all_four_planning_workflows`](../../tests/registered_planning.rs), [`overrides_are_order_independent_and_conflicts_are_rejected`](../../tests/profiles.rs), [`unsupported_registered_mechanism_never_becomes_infeasibility_or_compliance`](../../tests/registered_planning.rs) |

## [Check a plan](library.md#check-a-plan)

| Expected result | Tests |
| --- | --- |
| Offer only eligible individual codes. Keep the selected code in manual assessment. | [`full_selection_matrix_matches_independent_category_and_catalog_fixtures`](../../tests/element_selection.rs), [`direct_selection_and_manual_assessment_keep_the_exact_code`](../../tests/element_selection.rs) |
| List the permitted combinations and sequences for each profile. Check every connection for the selected rotation preference. | [`public_jump_listing_matches_independent_six_profile_grammar`](../../tests/planned_jump_domain.rs), [`default_selection_checks_every_gap_and_sequence_step`](../../tests/rotation_preference.rs) |
| Apply a personal maximum to the exact spin form and to each jump component. Keep personal conflicts separate from BV and rule findings. | [`selection_caps_exact_spin_abbreviation_including_reduced_variants`](../../tests/personal_limits.rs), [`jump_selection_applies_listed_classes_at_every_position`](../../tests/personal_limits.rs), [`manual_limits_report_components_without_changing_values_or_legality`](../../tests/personal_limits.rs) |
| Keep eligible lower step levels. Respect the step limit during search without changing credit in manual assessment. | [`selection_retains_lower_steps_and_intersects_category_ceiling`](../../tests/step_limits.rs), [`search_caps_steps_with_other_limits_exclusions_and_exact_requirements`](../../tests/step_limits.rs), [`manual_step_cap_preserves_credit_and_category_findings`](../../tests/step_limits.rs) |
| Require a direct step assumption for a jump sequence. | [`assumed_sequence_requires_an_explicit_direct_transition`](../../tests/assumed_recognition.rs) |
| Credit a second Senior solo 4T at 7.60 after the first earns 9.50. Keep unresolved entries separate from the subtotal. | [`senior_uses_the_protocol_scorer_repetition_value_and_keeps_unknown_context_explicit`](../../tests/manual_bv.rs), [`unavailable_selections_keep_indices_values_and_known_violations`](../../tests/manual_bv.rs) |
| Distinguish draft omissions, prohibited choices and inputs that prevent a verdict. | [`draft_omissions_prohibitions_and_unsupported_choices_remain_separate`](../../tests/theoretical_manual_planning.rs), [`complete_planning_verdict_checks_input_before_category_rules`](../../tests/manual_bv.rs) |
| Ignore a Bronze Waltz. Count a downgraded Axel where applicable, even at zero BV. | [`bronze_waltz_is_ignored_and_retains_planned_identity`](../../tests/waltz_planning.rs), [`silver_waltz_repeats_as_single_axel_and_consumes_a_jump_box`](../../tests/waltz_planning.rs), [`called_waltz_satisfies_axel_requirement_and_preserves_clean_axel_identity`](../../tests/waltz_planning.rs) |
| Accept intended levels without execution evidence. Keep structural checks active on a typed plan. | [`gold_selects_published_levels_without_technical_evidence`](../../tests/assumed_recognition.rs), [`structural_violations_remain_under_assumed_recognition`](../../tests/assumed_recognition.rs) |

## [Check technical evidence](library.md#check-technical-evidence)

| Expected result | Tests |
| --- | --- |
| Keep observations and calls separate from the plan. | [`observed_fall_and_supplied_calls_do_not_change_the_plan`](../../tests/execution.rs) |
| Check jump types, element counts, repetitions, combinations and the Masters Axel requirement. | [`category_jump_types_and_element_boundaries`](../../tests/validation.rs), [`compound_limits_repetitions_and_uncertainty`](../../tests/validation.rs), [`masters_axel_requirement_distinguishes_missing_type_from_rotation`](../../tests/validation.rs) |
| Check spin revolutions, positions on each foot and the target of each item of evidence. | [`independently_transcribed_adult_revolution_and_level_boundaries`](../../tests/spin_validation.rs), [`basic_positions_per_foot_and_no_value_are_conditional_and_distinct_from_prohibition`](../../tests/spin_validation.rs), [`invalid_evidence_targets_duplicates_order_entry_and_foot_change_are_rejected`](../../tests/spin_validation.rs) |
| Check spin roles and apply shared feature credit in program order. | [`counts_abbreviation_duplicates_and_required_roles_use_ordered_program`](../../tests/spin_validation.rs), [`shared_spin_feature_consumption_uses_current_order`](../../tests/assessment.rs) |
| Check the Gold step movement and distinguish the choreographic spin from the choreographic sequence. | [`gold_steps_require_movement_and_ignore_features_three_to_five`](../../tests/program_validation.rs), [`choreographic_families_have_distinct_counts_and_same_foot_recognition`](../../tests/program_validation.rs) |
| Report open rules even when the plan has no known violation. Retain the source and the affected position. | [`full_bronze_plan_has_no_covered_violation_and_retains_open_rules`](../../tests/legality.rs), [`coverage_retains_violation_and_unknown_for_the_same_rule_instance`](../../tests/legality.rs) |
| Keep a prohibited Gold jump visible when the draft still needs a choreographic spin. Report the missing role as conditional. | [`gold_prohibition_survives_missing_content_and_draft_omissions_are_indexed`](../../tests/legality.rs) |
| Report intended BV separately from an optional score. Supplied recognition cannot qualify a planned feature. | [`bronze_and_silver_source_checked_bv_and_missing_goe`](../../tests/assessment.rs), [`absent_zero_and_mixed_goe_are_distinct`](../../tests/assessment.rs), [`explicit_recognition_does_not_fill_missing_plan_qualification`](../../tests/assessment.rs) |

## [Compare score scenarios](library.md#compare-score-scenarios)

| Expected result | Tests |
| --- | --- |
| Keep the same Gold plan at different GOE grades. The two spins score 6.40 at zero and 7.68 at +2. A missing grade differs from zero. | [`gold_spin_preview_uses_published_columns_without_changing_the_plan`](../../tests/goe_scenario.rs) |
| Apply calls and falls at the specified index. A change of jump or level invalidates only the affected score in the Masters example. | [`call_and_fall_constraints_keep_independent_elements_exact`](../../tests/goe_scenario.rs), [`preview_rejects_a_different_jump_or_spin_level_without_losing_other_scores`](../../tests/library_features.rs) |
| Use step-out evidence to score the interrupted combination at 1.89. Keep the spin at 2.80 and the original plan at 6.60. | [`preview_uses_step_out_evidence_only_for_the_interrupted_combination`](../../tests/library_features.rs) |
| Apply an explicit second-half assumption without inferring actual timing. | [`senior_preview_preserves_repeat_credit_and_assumes_second_half_explicitly`](../../tests/goe_scenario.rs), [`planning_boundary_is_optional_and_never_timing_evidence`](../../tests/scoring.rs) |
| Use the marked jump row and enforce the combined GOE reductions. | [`combined_edge_rotation_calls_follow_source_columns_and_cumulative_limits`](../../tests/scoring.rs), [`call_and_fall_limits_are_enforced`](../../tests/scoring.rs) |
| Use one GOE reference for a combination or sequence. Account for an Euler and deleted components. | [`three_jump_combination_sums_components_and_uses_only_one_reference_goe`](../../tests/scoring.rs), [`supplied_euler_and_sequence_units_use_full_source_values_and_one_goe`](../../tests/scoring.rs), [`deleted_component_changes_bv_and_reference_but_keeps_its_execution_calls`](../../tests/scoring.rs) |
| Use published values for reduced spins, steps and choreography. | [`all_planned_combination_v_levels_have_the_published_value_and_named_type`](../../tests/planned_v_spins.rs), [`single_non_jump_scores_match_independent_source_extraction`](../../tests/scoring.rs) |
| Keep TES, fall deductions and time deductions separate. Apply the selected profile duration. | [`program_totals_keep_deductions_separate`](../../tests/scoring.rs), [`scoring_preserves_catalog_values_and_uses_explicit_profile_duration_and_deductions`](../../tests/profiles.rs) |
| Require the cause of an interruption. Preserve program credit and deductions when execution evidence is available. | [`step_out_evidence_enables_interrupted_score_without_changing_legacy_contract`](../../tests/execution_scoring.rs), [`execution_program_and_planning_keep_credit_and_deductions_separate`](../../tests/execution_scoring.rs) |
| Count ignored and no-value elements as zero. Leave TES open for unresolved scores. | [`resolved_zero_and_ignored_elements_do_not_make_tes_incomplete`](../../tests/scoring.rs), [`unresolved_inputs_do_not_yield_exact_tes`](../../tests/scoring.rs) |

## [Replay a Senior protocol](library.md#replay-a-senior-protocol)

| Expected result | Tests |
| --- | --- |
| Convert grades to points before averaging. From five judges, remove one high and one low result. Reject missing marks and panels outside one to nine judges. | [`numerical_mapping_precedes_mean_and_extremes_are_removed_once`](../../tests/panel_scoring.rs), [`missing_and_invalid_grades_never_become_zero_or_a_reduced_panel`](../../tests/panel_scoring.rs) |
| Use printed second-half and repetition credit. Keep BV available without a judge panel. Remove deleted components from the GOE reference. | [`supplied_credit_is_separate_from_table_base_and_from_timing_verification`](../../tests/panel_scoring.rs), [`component_stars_use_only_retained_catalog_rows_for_bv_and_panel_reference`](../../tests/panel_scoring.rs) |
| Reproduce the published TES for twelve programs. Reject changed evidence even if the arithmetic still agrees. | [`all_twelve_official_programs_have_independently_verified_exact_tes`](../../tests/official_replay.rs), [`mutations_cannot_keep_an_exact_total_even_if_arithmetic_is_unchanged`](../../tests/official_replay.rs) |

## [Find the highest credited BV](library.md#find-the-highest-credited-bv)

| Expected result | Tests |
| --- | --- |
| Maximize credited BV across the permitted repertoire. The raw table sum can select a different program. | [`six_category_four_workflow_matrix_has_independent_credited_bounds`](../../tests/backend_acceptance.rs), [`senior_maximizes_credited_value_instead_of_the_raw_catalog_sum`](../../tests/planning_search_senior.rs) |
| Keep each required occurrence with its own identity. A component cannot replace a required solo. | [`silver_preserves_exact_free_placement_and_duplicate_occurrences`](../../tests/planning_search.rs), [`a_required_solo_is_not_satisfied_by_a_compound_component`](../../tests/planning_search.rs) |
| Exclude an exact connection without losing its parts. Keep other spin levels. Apply jump-kind exclusions inside connections. | [`exact_whole_exclusions_preserve_components_and_localize_duplicate_requirements`](../../tests/planning_search.rs), [`exact_exclusions_cover_every_family_without_excluding_other_levels_or_forms`](../../tests/planning_search.rs), [`six_profiles_preserve_required_occurrences_and_global_component_exclusions`](../../tests/planning_readiness.rs) |
| Count different groups of jumps as separate compositions. Return up to five. A proved maximum does not prove that the list is complete. | [`exactly_five_atomic_partitions_are_retained_without_requiring_four_jump_entries`](../../tests/planning_alternatives.rs), [`more_than_five_maxima_match_an_independent_bounded_atomic_oracle`](../../tests/planning_alternatives.rs) |
| Collect results in batches. Check exhaustion separately after a full batch. Resume without duplicates. | [`session_filled_batch_requires_a_separate_exhaustion_proof`](../../tests/planning_alternatives.rs), [`session_pauses_empty_and_interrupted_reconstruction_then_resumes_without_duplicates`](../../tests/planning_alternatives.rs) |
| Keep confirmed results after cancellation. Distinguish invalid inputs, no feasible plan and a unique solution. | [`session_cancellation_is_terminal_and_retains_only_proved_deliveries`](../../tests/planning_alternatives.rs), [`session_distinguishes_invalid_requests_infeasibility_and_single_solution`](../../tests/planning_alternatives.rs) |

## [Search a finite list or keep the existing order](library.md#search-a-finite-list-or-keep-the-existing-order)

| Expected result | Tests |
| --- | --- |
| Generate solos, compounds and Basic spins. Check transitions and personal filters before accepting choices. | [`four_profiles_match_independent_solo_oracle_in_order`](../../tests/candidate_generation.rs), [`sequence_generation_requires_exact_transition_confirmation`](../../tests/candidate_generation.rs), [`automatic_spins_filters_and_missing_qualification_remain_explicit`](../../tests/candidate_generation.rs) |
| Generate from evidence templates or exact selections. Check omissions and capacity separately from an empty domain. | [`movement_templates_are_profile_checked_and_evidence_bound`](../../tests/candidate_generation.rs), [`generation_admits_assumed_gold_levels_and_applies_semantic_filters`](../../tests/candidate_generation.rs), [`caps_empty_domains_errors_and_manual_dedup_are_distinct`](../../tests/candidate_generation.rs) |
| Find the highest unfactored jump BV. A pair uses one place but both jumps count for repetition. Apply custom profile bounds. | [`independently_enumerated_small_domains_match_for_every_category`](../../tests/jump_optimizer.rs), [`combinations_count_as_one_and_components_count_for_repetition`](../../tests/jump_optimizer.rs), [`synthetic_profile_uses_existing_solver_and_preserves_identity_and_bounds`](../../tests/profiles.rs) |
| Keep all optimal orders in a small mixed program. Apply personal limits to optional choices and required groups. | [`competing_feature_mixed_tradeoff_and_all_ordered_ties_match_independent_oracle`](../../tests/program_optimizer.rs), [`personal_maxima_filter_optional_variants_and_required_alternatives`](../../tests/program_optimizer.rs) |
| Optimize exact selections without qualification evidence. Apply Senior repetition credit. | [`optimize_gold_sov_selections_without_spin_or_step_proof`](../../tests/program_optimizer.rs), [`assumed_senior_credited_optima_match_literal_ordered_oracle`](../../tests/program_optimizer.rs) |
| Keep original entries in order. The Silver example has 24 optimal orders and 2.70 original BV plus 0.80 added BV. | [`silver_all_optimal_words_match_independent_oracle_and_assessment`](../../tests/program_completion.rs) |
| Respect insertion gaps, fixed positions, original identities and personal restrictions. | [`boundaries_absolute_positions_and_rebinding_are_zero_based`](../../tests/program_completion.rs), [`completion_filters_additions_under_personal_caps_and_preserves_all_originals`](../../tests/program_completion.rs) |
| Keep supplied recognition for a fixed entry. With assumed recognition, apply the second Axel adjustment in each permitted gap. | [`fixed_underrotated_axel_preserves_recognition_and_reduced_objective`](../../tests/program_completion.rs), [`assumed_senior_completion_credits_the_second_axel_in_each_allowed_gap`](../../tests/program_completion.rs) |
| Respect domain, proposal and slot limits. An interrupted search cannot claim an unproved optimum. | [`proposal_cap_stops_a_large_finite_domain_without_claiming_a_node_budget`](../../tests/program_optimizer.rs), [`finite_infeasibility_interruptions_caps_and_unsupported_inputs_are_conservative`](../../tests/program_optimizer.rs), [`full_eleven_slot_quad_scenario_is_rescored_and_twelfth_slot_rejected`](../../tests/senior_profiles.rs) |
| Compare the Bronze solver with exhaustive enumeration. Two single Lutz jumps give 1.20 BV. | [`reference_has_one_distinct_unfactored_optimum`](../../tests/optimizer.rs), [`pumpkin_matches_distinct_reference_for_all_capacities`](../../tests/optimizer.rs) |
| Check that Pumpkin and Z3 both find the two Lutz jumps. Neither can supply a program when the only jump is excluded. | [`solvers_match_independent_fixtures`](../../solver-comparison/src/main.rs) |
