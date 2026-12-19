//! Complete plans from the 2026/27 Adult announcement (pp. 8–11) and
//! Sports Rules, Rule 612 (pp. 70–72). Each pair changes one planning choice.
use skating_program_lab::*;

fn assess(registry: &ProfileRegistry, profile: &RuleProfile, codes: &[&str]) -> ManualBvAssessment {
    let elements = codes
        .iter()
        .map(|code| {
            let mut element = AssumedRecognition::new(*code);
            element.direct_transitions_assumed = code.ends_with("+SEQ");
            element
        })
        .collect();
    assess_manual_bv(
        registry,
        &ManualBvRequest {
            profile: profile.id.clone(),
            scoring_table: ScoringTableId::Isu2786June2_2026,
            submission: SubmissionState::Complete,
            personal_limits: PersonalLimits::default(),
            rotation_preference: RotationPreference::default(),
            elements,
        },
    )
    .unwrap()
}

fn check_pair(
    registry: &ProfileRegistry,
    profile: &RuleProfile,
    valid: &[&str],
    invalid: &[&str],
    rule: &str,
) {
    let good = assess(registry, profile, valid);
    assert_eq!(
        good.planning_compliance(),
        Ok(PlanningCompliance::Compliant),
        "{valid:?}"
    );
    let bad = assess(registry, profile, invalid);
    assert_eq!(
        bad.planning_compliance(),
        Ok(PlanningCompliance::Noncompliant),
        "{invalid:?}"
    );
    let findings = &bad.legality.validation.validation.findings;
    assert!(
        findings
            .iter()
            .any(|f| f.kind == FindingKind::Violation && f.rule_id == rule),
        "{invalid:?} must violate {rule}: {findings:?}"
    );
}

#[test]
fn gold_counts_jump_kinds_across_classes_and_inside_combinations() {
    // Both plans have four jump elements. Neither repeats an exact jump
    // more than twice. Only the second plan uses four Toe loops.
    let spins = ["CCoSp3", "FSSp3", "ChSp1"];
    let mut codes = vec!["1Lz+1T", "1T", "2T", "2S"];
    codes.extend(spins);
    let mut excess = codes.clone();
    excess[3] = "2T";
    check_pair(
        &ProfileRegistry::adult(),
        &adult_profile(AdultCategory::Gold),
        &codes,
        &excess,
        "isu-sports-2026-all-singles-kind-repetition",
    );
}

#[test]
fn silver_and_gold_count_a_waltz_as_one_jump_element() {
    let registry = ProfileRegistry::adult();
    for (category, mut codes) in [
        (AdultCategory::Silver, vec!["SSp2", "1F", "1Lo", "1Lz", "W"]),
        (
            AdultCategory::Gold,
            vec!["CCoSp3", "FSSp3", "ChSp1", "1F", "1Lo", "1Lz", "2S", "W"],
        ),
    ] {
        let profile = adult_profile(category);
        let with_waltz = assess(&registry, &profile, &codes);
        let without = assess(&registry, &profile, &codes[..codes.len() - 1]);
        assert!(without.total.exact_hundredths.is_some());
        assert_eq!(
            with_waltz.total.exact_hundredths,
            without.total.exact_hundredths
        );
        let valid = codes.clone();
        codes.push("1T");
        check_pair(
            &registry,
            &profile,
            &valid,
            &codes,
            "isu-adult-2026-27-jump-element-count",
        );
    }
}

#[test]
fn gold_step_level_and_sequence_count_are_independent() {
    let registry = ProfileRegistry::adult();
    let profile = adult_profile(AdultCategory::Gold);
    let valid = ["CCoSp3", "FSSp3", "ChSp1", "StSq2"];
    check_pair(
        &registry,
        &profile,
        &valid,
        &["CCoSp3", "FSSp3", "ChSp1", "StSq3"],
        "program-step-level-cap",
    );
    check_pair(
        &registry,
        &profile,
        &valid,
        &["CCoSp3", "FSSp3", "ChSp1", "StSq2", "StSqB"],
        "program-family-cap",
    );
}

#[test]
fn masters_accepts_an_axel_inside_a_connection() {
    let registry = ProfileRegistry::adult();
    let profile = adult_profile(AdultCategory::Masters);
    for connection in ["1A+1T", "2F+1A+SEQ", "2F+Eu+1A"] {
        check_pair(
            &registry,
            &profile,
            &[connection, "CoSp4", "FSSp4", "ChSp1"],
            &["2F+1T", "CoSp4", "FSSp4", "ChSp1"],
            "isu-adult-2026-27-masters-axel-required",
        );
    }
}

#[test]
fn senior_requires_a_separate_flying_spin_even_with_a_flying_combination() {
    let registry = ProfileRegistry::senior();
    for category in [SeniorCategory::Women, SeniorCategory::Men] {
        let profile = senior_profile(category);
        check_pair(
            &registry,
            &profile,
            &["1A", "FCoSp4", "FSSp4", "ChSp1", "StSq4", "ChSq1"],
            &["1A", "FCoSp4", "ChSp1", "StSq4", "ChSq1"],
            "spin-required-role",
        );
    }
}

#[test]
fn explicit_waltz_is_zero_credit_but_meets_the_senior_axel_requirement() {
    // Rule 612, TP Handbook pp. 28–30 and Communication 2786 pp. 3, 7–8, 14.
    // CoSp4 (p. 8, row 40) earns 3.60 without a change of foot.
    let registry = ProfileRegistry::senior();
    for category in [SeniorCategory::Women, SeniorCategory::Men] {
        let profile = senior_profile(category);
        let mut plan = ["W(1A<<)", "CoSp4", "FSSp2", "ChSp1", "StSq4", "ChSq1"];
        let called = assess(&registry, &profile, &plan);
        assert_eq!(
            called.planning_compliance(),
            Ok(PlanningCompliance::Compliant)
        );
        assert_eq!(
            called.total.exact_hundredths,
            Some(360 + 280 + 350 + 410 + 350)
        );
        plan[0] = "W";
        let unsupported = assess(&registry, &profile, &plan);
        assert_eq!(unsupported.total.unresolved_indices, [0]);
        assert!(unsupported.planning_compliance().is_err());
    }
}

#[test]
fn silver_choreographic_spin_is_optional_and_uses_the_second_place() {
    let registry = ProfileRegistry::adult();
    let profile = adult_profile(AdultCategory::Silver);
    let one = assess(&registry, &profile, &["SSp2"]);
    assert_eq!(one.planning_compliance(), Ok(PlanningCompliance::Compliant));
    check_pair(
        &registry,
        &profile,
        &["SSp2", "ChSp1"],
        &["SSp2", "ChSp1", "CSp2"],
        "spin-count",
    );
}
