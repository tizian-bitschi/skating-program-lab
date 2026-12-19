use skating_program_lab::*;
use std::collections::BTreeMap;

const RULESET: RulesetId = RulesetId::IsuAdult2026_27July16;

fn masters_plan() -> GoeScenarioPlan {
    let profile = adult_profile(AdultCategory::Masters);
    let request = ManualBvRequest {
        profile: profile.id,
        scoring_table: profile.scoring_table,
        personal_limits: PersonalLimits::default(),
        rotation_preference: RotationPreference::default(),
        submission: SubmissionState::Draft,
        elements: vec![
            AssumedRecognition::new("2Lz+2Lo"),
            AssumedRecognition::new("FSSp2"),
        ],
    };
    GoeScenarioPlan::prepare(&ProfileRegistry::adult(), &request).unwrap()
}

fn recognized(
    index: usize,
    codes: &[&str],
    level: Option<Level>,
    calls: Vec<RecordedCall>,
) -> PanelRecognition {
    let components = codes
        .iter()
        .map(|code| ComponentCode::try_from(*code).unwrap())
        .collect();
    PanelRecognition {
        ruleset: RULESET,
        source: None,
        planned_element: Some(index),
        observed_element: None,
        outcome: RecognitionOutcome::Recognized,
        details: Some(RecognitionDetails::new(components, level, Some(calls)).unwrap()),
    }
}

#[test]
fn preview_rejects_a_different_jump_or_spin_level_without_losing_other_scores() {
    let plan = masters_plan();
    // Communication 2786, BASE columns. 2Lz + 2Lo = 2.10 + 1.70. FSSp2 = 2.80.
    for (index, replacement, unaffected) in [
        (0, recognized(0, &["2Lz", "2T"], None, vec![]), 280),
        (1, recognized(1, &["FSSp"], Some(Level::One), vec![]), 380),
    ] {
        let change = GoeScenarioOverride {
            recognition: Some(replacement),
            fall: Some(false),
            ..Default::default()
        };
        let preview =
            preview_goe_scenario(&plan, Some(0), &BTreeMap::from([(index, change)]), None).unwrap();
        assert_eq!(
            preview.elements[index],
            Err(GoeScenarioElementError::RecognitionMismatch)
        );
        let total = preview.total.unwrap();
        assert_eq!(total.unresolved_indices, [index]);
        assert_eq!(total.resolved_hundredths, unaffected);
        assert_eq!(total.exact_hundredths, None);
    }
}

#[test]
fn preview_uses_step_out_evidence_only_for_the_interrupted_combination() {
    let plan = masters_plan();
    let calls = vec![
        RecordedCall {
            target: CallTarget::BetweenComponents(1),
            call: PanelCall::Combination,
        },
        RecordedCall {
            target: CallTarget::Component(1),
            call: PanelCall::NotCounted,
        },
    ];
    let preview = |execution| {
        let change = GoeScenarioOverride {
            recognition: Some(recognized(0, &["2Lz", "2Lo"], None, calls.clone())),
            final_goe: Some(-1),
            fall: Some(false),
            execution,
        };
        preview_goe_scenario(&plan, Some(0), &BTreeMap::from([(0, change)]), None).unwrap()
    };
    let unknown = preview(None).total.unwrap();
    assert_eq!(unknown.unresolved_indices, [0]);
    assert_eq!(unknown.resolved_hundredths, 280);
    assert_eq!(unknown.exact_hundredths, None);

    // Communication 2788 p. 14 permits -1 after a step-out. Communication 2786
    // gives the retained 2Lz 2.10 - 0.21. The deleted Loop contributes zero.
    let result = preview(Some(ElementExecutionEvidence {
        errors: Some(vec![JumpExecutionError::StepOut { component: 0 }]),
    }));
    assert_eq!(result.total.unwrap().exact_hundredths, Some(189 + 280));
    let clean = preview_goe_scenario(&plan, Some(0), &BTreeMap::new(), None).unwrap();
    assert_eq!(clean.total.unwrap().exact_hundredths, Some(380 + 280));
}
