//! SOV selections for hypothetical recognition in program construction.
use crate::program_validation::EvaluationScope;
use crate::*;

/// Exact published notation selected for an intended element. The request's
/// profile and scoring table determine where the selection is evaluated.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AssumedRecognition {
    pub code: String,
    /// Caller assumption for a direct step into the Axel in a jump sequence.
    pub direct_transitions_assumed: bool,
}

pub(crate) fn spin_abbreviation(code: &str) -> Option<SpinAbbreviation> {
    let reduced = code.ends_with('V');
    let code = code.strip_suffix('V').unwrap_or(code);
    let (code, _) = code.split_at_checked(code.len().checked_sub(1)?)?;
    let (entry, code) = match code.strip_prefix('F') {
        Some(code) => (SpinEntry::Flying, code),
        None => (SpinEntry::NonFlying, code),
    };
    let change_foot = matches!(code, "CCSp" | "CCoSp" | "CSSp" | "CUSp" | "CLSp");
    let kind = match if change_foot { &code[1..] } else { code } {
        "CSp" => RegularSpinKind::Camel,
        "SSp" => RegularSpinKind::Sit,
        "USp" => RegularSpinKind::Upright,
        "LSp" => RegularSpinKind::Layback,
        "CoSp" => RegularSpinKind::Combination,
        _ => return None,
    };
    // Planned V denotes two basic positions only for combination spins.
    if reduced && kind != RegularSpinKind::Combination {
        return None;
    }
    Some(SpinAbbreviation {
        kind,
        entry,
        change_foot,
    })
}

/// Values and diagnostics for one ordered plan under hypothetical recognition.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AssumedProgramAssessment {
    pub program: ProfileProgram,
    pub recognition: Vec<AssumedRecognition>,
    pub submission: SubmissionState,
    /// Exact SOV rows in plan order, before program-context credit.
    pub unfactored_base: Vec<BaseValue>,
    /// Program BV after supported contextual credit, absent for a violation or unresolved rule.
    pub total_base_hundredths: Option<u32>,
    pub legality: ProgramLegalityReport,
}

impl AssumedRecognition {
    pub fn new(code: impl Into<String>) -> Self {
        Self {
            code: code.into(),
            direct_transitions_assumed: false,
        }
    }

    pub(crate) fn resolve(
        &self,
        table: ScoringTableId,
        element: &PlannedElement,
        ruleset: RulesetId,
        supplied: Option<&ElementPlanEvidence>,
    ) -> Option<(ElementPlanEvidence, BaseValue)> {
        let sequence = matches!(element, PlannedElement::Jump(JumpElement::Sequence(_)));
        if self.direct_transitions_assumed && !sequence {
            return None;
        }
        if matches!(
            element,
            PlannedElement::Jump(JumpElement::Combination(_) | JumpElement::Sequence(_))
        ) {
            let evidence = ElementPlanEvidence::Jump {
                direct_transitions_assumed: sequence
                    && (self.direct_transitions_assumed
                        || matches!(
                            supplied,
                            Some(ElementPlanEvidence::Jump {
                                direct_transitions_assumed: true
                            })
                        )),
            };
            let details = crate::plan_recognition::intended_details(element, &evidence)?;
            let scoring_code = self
                .code
                .split('+')
                .map(|part| {
                    if matches!(part, "W" | "W(1A<<)") {
                        "1A<<"
                    } else {
                        part
                    }
                })
                .collect::<Vec<_>>()
                .join("+");
            let value = crate::scoring::assumed_jump_unit_value(
                table,
                &details,
                &scoring_code,
                ruleset == RulesetId::IsuSenior2026_27June12,
            )?;
            return Some((evidence, value));
        }
        if matches!(self.code.as_str(), "W" | "W(1A<<)")
            && matches!(element, PlannedElement::Jump(JumpElement::Solo(j)) if j.kind == Some(JumpKind::Waltz) && j.rotations == Some(1))
        {
            let row = catalog_row(table, "1A<<")?;
            return Some((
                ElementPlanEvidence::Jump {
                    direct_transitions_assumed: false,
                },
                BaseValue {
                    hundredths: 0,
                    table,
                    notation: self.code.clone(),
                    source: row.source.reference("1A<<"),
                },
            ));
        }
        let row = catalog_row(table, &self.code)?;
        resolve_individual_row(row, element, supplied)
    }
}

pub(crate) fn resolve_individual_row(
    row: &CatalogRow,
    element: &PlannedElement,
    supplied: Option<&ElementPlanEvidence>,
) -> Option<(ElementPlanEvidence, BaseValue)> {
    if row.discipline != CatalogDiscipline::SingleAndPair {
        return None;
    }
    let evidence = match (row.family, element) {
        (CatalogFamily::Jump, PlannedElement::Jump(JumpElement::Solo(jump)))
            if crate::plan_recognition::jump_component(jump)?.as_str() == row.notation =>
        {
            ElementPlanEvidence::Jump {
                direct_transitions_assumed: false,
            }
        }
        (CatalogFamily::Spin, PlannedElement::RegularSpin(_)) => ElementPlanEvidence::Spin {
            spin: RegularSpinEvidence {
                abbreviation: Some(spin_abbreviation(row.notation)?),
                planned_level: Some(row.level?),
                ..RegularSpinEvidence::default()
            },
            local_feature_qualification_assumed: false,
        },
        (CatalogFamily::StepSequence, PlannedElement::StepSequence) => ElementPlanEvidence::Step {
            level: row.level?,
            clean_difficult_turns: None,
            full_ice_coverage: None,
            movement: None,
            qualified_features: None,
            qualification_assumed: false,
        },
        (CatalogFamily::ChoreographicSequence, PlannedElement::ChoreographicSequence { .. })
            if row.notation == "ChSq1" =>
        {
            ElementPlanEvidence::ChoreographicSequence {
                movements: match supplied {
                    Some(ElementPlanEvidence::ChoreographicSequence { movements, .. }) => {
                        movements.clone()
                    }
                    _ => None,
                },
                clearly_visible: None,
            }
        }
        (CatalogFamily::ChoreographicSpin, PlannedElement::ChoreographicSpin)
            if row.notation == "ChSp1" =>
        {
            ElementPlanEvidence::ChoreographicSpin {
                consecutive_revolutions_per_foot: None,
            }
        }
        _ => return None,
    };
    Some((
        evidence,
        BaseValue {
            hundredths: row.base_hundredths,
            table: row.source.table,
            notation: row.notation.into(),
            source: row.source.reference(row.notation),
        },
    ))
}

/// Evaluate construction and list source-backed unfactored BV under the exact
/// assumptions supplied for the ordered plan.
pub fn assess_manual_program_with_assumed_recognition(
    registry: &ProfileRegistry,
    program: &ProfileProgram,
    recognition: &[AssumedRecognition],
    policy: &ProgramPolicy,
    submission: SubmissionState,
) -> Result<AssumedProgramAssessment, ProfileSelectionError> {
    assess_assumed_program(registry, program, recognition, policy, submission, true)
}

fn assess_assumed_program(
    registry: &ProfileRegistry,
    program: &ProfileProgram,
    recognition: &[AssumedRecognition],
    policy: &ProgramPolicy,
    submission: SubmissionState,
    check_selection: bool,
) -> Result<AssumedProgramAssessment, ProfileSelectionError> {
    let profile = registry.resolve(&program.profile, program.scoring_table)?;
    let invalid = |reason: String| ProfileSelectionError {
        profile: program.profile.clone(),
        kind: ProfileErrorKind::Invalid,
        reason,
    };
    if program.elements.len() != recognition.len() {
        return Err(invalid("Supply one SOV selection per element.".into()));
    }
    let selection = check_selection
        .then(|| {
            crate::selection::Selection::for_policy(
                registry,
                profile,
                program.scoring_table,
                policy,
            )
        })
        .transpose()?;
    let (evidence, unfactored_base): (Vec<_>, Vec<_>) = program
        .elements
        .iter()
        .zip(recognition)
        .enumerate()
        .map(|(index, (element, assumption))| {
            if let Some(selection) = &selection {
                selection
                    .check_assumption(element, assumption)
                    .map_err(|error| {
                        invalid(format!(
                            "Element {index}: {}",
                            error.reason(&assumption.code)
                        ))
                    })?;
            }
            assumption
                .resolve(
                    program.scoring_table,
                    element,
                    profile.scoring.recognition_ruleset,
                    None,
                )
                .ok_or_else(|| {
                    invalid(format!(
                        "Element {index}: SOV code {:?} is unsupported or does not match the plan.",
                        assumption.code
                    ))
                })
        })
        .collect::<Result<Vec<_>, _>>()?
        .into_iter()
        .unzip();
    let request = ManualProgramRequest {
        personal_limits: PersonalLimits::default(),
        rotation_preference: RotationPreference::default(),
        profile: program.profile.clone(),
        scoring_table: program.scoring_table,
        policy: policy.clone(),
        submission,
        entries: program
            .elements
            .iter()
            .cloned()
            .zip(evidence.iter().cloned())
            .map(|(planned, evidence)| ManualProgramEntry {
                planned,
                evidence,
                intended_recognition: None,
                scenario: None,
            })
            .collect(),
        request_hypothetical_total: false,
        second_half_boundary: None,
    };
    let assessment =
        crate::assessment::assess_manual_scope(registry, &request, Some(&unfactored_base))?;
    let scope = EvaluationScope::AssumedRecognition;
    let legality = crate::legality::report_program_legality(
        registry,
        program,
        &evidence,
        policy,
        submission,
        assessment.validation,
        scope,
    )?;
    let total_base_hundredths = legality
        .validation
        .validation
        .findings
        .iter()
        .enumerate()
        .all(|(i, _)| legality.repairable_absences.contains(&i))
        .then(|| {
            assessment
                .intended_base
                .exact_hundredths
                .and_then(|total| u32::try_from(total).ok())
        })
        .flatten();
    Ok(AssumedProgramAssessment {
        program: program.clone(),
        recognition: recognition.to_vec(),
        submission,
        unfactored_base,
        total_base_hundredths,
        legality,
    })
}

/// Report covered construction rules under the supplied SOV selections.
pub fn assess_program_legality_with_assumed_recognition(
    registry: &ProfileRegistry,
    program: &ProfileProgram,
    recognition: &[AssumedRecognition],
    policy: &ProgramPolicy,
    submission: SubmissionState,
) -> Result<ProgramLegalityReport, ProfileSelectionError> {
    assess_assumed_program(registry, program, recognition, policy, submission, false)
        .map(|assessment| assessment.legality)
}

/// Resolve credit from the shared construction trace and ordered SOV values.
pub(crate) fn assumed_credit<'a>(
    profile: &RuleProfile,
    elements: &[PlannedElement],
    evidence: &[ElementPlanEvidence],
    blocks: &crate::validation::JumpCreditBlocks,
    values: impl Iterator<Item = Option<&'a BaseValue>>,
) -> Vec<Result<BaseValueOutcome, BaseValueError>> {
    use crate::senior::{RepetitionCredit, RepetitionInput};

    let blocked: Vec<_> = elements
        .iter()
        .zip(evidence)
        .enumerate()
        .map(|(index, (element, evidence))| {
            blocks.blocks(index, element)
                || matches!(
                    (element, evidence),
                    (
                        PlannedElement::Jump(JumpElement::Sequence(_)),
                        ElementPlanEvidence::Jump {
                            direct_transitions_assumed: false
                        }
                    )
                )
        })
        .collect();
    let senior = profile.binding(ProfileRule::Scoring).mechanism == RuleMechanism::SeniorScoringV1;
    let details: Vec<_> = if senior {
        elements
            .iter()
            .zip(evidence)
            .zip(&blocked)
            .map(|((element, evidence), blocked)| {
                if *blocked {
                    None
                } else {
                    crate::plan_recognition::intended_details(element, evidence)
                }
            })
            .collect()
    } else {
        vec![]
    };
    let repetition = senior.then(|| {
        let inputs: Vec<_> = elements
            .iter()
            .zip(&details)
            .map(|(element, details)| match element {
                PlannedElement::Jump(_) | PlannedElement::Unspecified => details
                    .as_ref()
                    .map_or(RepetitionInput::Unknown, RepetitionInput::Recognized),
                _ => RepetitionInput::NonJump,
            })
            .collect();
        crate::senior::repetition_credit(&inputs)
    });
    let uncertain =
        senior.then(|| ordered_repeat_uncertainty(elements, profile.jumps.max_compound_length));
    values
        .enumerate()
        .map(|(index, value)| {
            let base = value.ok_or(BaseValueError::Unsupported)?;
            if blocked[index] || uncertain.as_ref().is_some_and(|indices| indices[index]) {
                return Err(BaseValueError::Unsupported);
            }
            // Adult announcement (16 July 2026), pp. 4, 8-11. Rule 612 p. 71:
            // discard only the extra jump in execution order, preserving the SOV row.
            if !senior
                && profile.provenance == ProfileProvenance::Official
                && profile.overrides.is_empty()
                && !blocks.excess.is_empty()
            {
                let mut credited = base.clone();
                for &(_, component) in blocks.excess.iter().filter(|(row, _)| *row == index) {
                    let Some(part) = component else {
                        credited.hundredths = 0;
                        break;
                    };
                    let PlannedElement::Jump(
                        JumpElement::Combination(parts) | JumpElement::Sequence(parts),
                    ) = &elements[index]
                    else {
                        return Err(BaseValueError::Unsupported);
                    };
                    let JumpPart::Jump(jump) = &parts[part] else {
                        return Err(BaseValueError::Unsupported);
                    };
                    if jump.kind == Some(JumpKind::Waltz) {
                        continue;
                    }
                    let removed = crate::plan_recognition::jump_component(jump)
                        .and_then(|code| catalog_row(base.table, code.as_str()))
                        .ok_or(BaseValueError::Unsupported)?;
                    credited.hundredths = credited
                        .hundredths
                        .checked_sub(removed.base_hundredths)
                        .ok_or(BaseValueError::Unsupported)?;
                }
                return Ok(BaseValueOutcome::Value(credited));
            }
            match repetition.as_ref().map(|credits| credits[index]) {
                Some(RepetitionCredit::Unresolved) => Err(BaseValueError::Unsupported),
                Some(RepetitionCredit::Reduced) => crate::scoring::assumed_repetition_value(
                    base.table,
                    details[index]
                        .as_ref()
                        .expect("repetition requires known details"),
                ),
                _ => Ok(BaseValueOutcome::Value(base.clone())),
            }
        })
        .collect()
}

/// A previous unknown component can consume a jump occurrence without changing
/// the listed value of any component whose credit still fits both limits.
fn ordered_repeat_uncertainty(
    elements: &[PlannedElement],
    max_compound_length: usize,
) -> Vec<bool> {
    let mut known = Vec::new();
    let mut unknown = 0usize;
    elements
        .iter()
        .map(|element| {
            let mut unresolved = false;
            let mut visit = |jump: &ListedJump| {
                let (Some(kind), Some(rotations)) = (jump.kind, jump.rotations) else {
                    unknown += 1;
                    return;
                };
                if unknown > 0 {
                    let matching_kind = known.iter().filter(|(k, _)| *k == kind).count();
                    let identical = known.iter().filter(|&&j| j == (kind, rotations)).count();
                    unresolved |= matching_kind + unknown
                        >= crate::senior::DEFINITION.max_kind_occurrences
                        || (rotations >= 2
                            && identical + unknown >= crate::senior::MAX_IDENTICAL_DOUBLE_OR_ABOVE);
                }
                known.push((kind, rotations));
            };
            match element {
                PlannedElement::Unspecified => unknown += max_compound_length,
                PlannedElement::Jump(JumpElement::Solo(jump)) => visit(jump),
                PlannedElement::Jump(
                    JumpElement::Combination(parts) | JumpElement::Sequence(parts),
                ) => {
                    for part in parts {
                        if let JumpPart::Jump(jump) = part {
                            visit(jump);
                        }
                    }
                }
                _ => {}
            }
            unresolved
        })
        .collect()
}
