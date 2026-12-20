use crate::{input_error, ApiError};
use axum::{extract::rejection::JsonRejection, http::StatusCode, Json};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};

// Bits from high to low: right foot, backward, inside edge.
const STATES: [&str; 8] = ["LFO", "LFI", "LBO", "LBI", "RFO", "RFI", "RBO", "RBI"];
#[derive(Clone, Copy, Debug, Deserialize, Serialize, PartialEq, Eq)]
enum Step {
    ThreeTurn,
    Bracket,
    Rocker,
    Counter,
    Loop,
    Twizzle,
    Mohawk,
    Choctaw,
}

#[derive(Clone, Copy, PartialEq, Eq, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
enum Placement {
    Lobe,
    Axis,
}

impl Step {
    // See the exercise tracings in docs/guide/steps.md.
    fn placement(self) -> Placement {
        match self {
            Self::Rocker | Self::Counter | Self::Choctaw => Placement::Axis,
            Self::ThreeTurn | Self::Bracket | Self::Loop | Self::Twizzle | Self::Mohawk => {
                Placement::Lobe
            }
        }
    }

    fn mask(self) -> usize {
        match self {
            Self::ThreeTurn | Self::Bracket => 0b011,
            Self::Rocker | Self::Counter => 0b010,
            Self::Loop | Self::Twizzle => 0,
            Self::Mohawk => 0b110,
            Self::Choctaw => 0b111,
        }
    }
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct Settings {
    start: String,
    length: usize,
    alternate: bool,
    #[serde(default)]
    serpentine: bool,
    allowed: Vec<Step>,
    required: Vec<Step>,
}

fn trace(mut state: usize, steps: &[Step]) -> Vec<&'static str> {
    let mut path = vec![STATES[state]];
    for step in steps {
        state ^= step.mask();
        path.push(STATES[state]);
    }
    path
}

pub(super) async fn generate(
    body: Result<Json<Settings>, JsonRejection>,
) -> Result<Json<Value>, ApiError> {
    let Json(settings) = body.map_err(|_| input_error(None, "invalidPattern", "body"))?;
    let start = STATES
        .iter()
        .position(|&s| s == settings.start)
        .ok_or_else(|| input_error(None, "invalidPattern", "start"))?;
    let delta = if settings.alternate { 0b110 } else { 0 };
    let serpentine = settings.serpentine;
    let steps = compose(settings, delta).map_err(|error| match error {
        PatternError::Invalid => input_error(None, "invalidPattern", "steps"),
        PatternError::Impossible => input_error(None, "noPattern", "steps"),
        PatternError::RandomUnavailable => (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({"code":"randomUnavailable"})),
        ),
    })?;
    let mut result = json!({
        "states": trace(start, &steps),
        "repeat": trace(start ^ delta, &steps),
        "steps": steps
    });
    if serpentine {
        result["placements"] = json!(steps.iter().map(|s| s.placement()).collect::<Vec<_>>());
    }
    Ok(Json(result))
}

fn unique(steps: &[Step]) -> bool {
    steps.len() <= 8
        && steps
            .iter()
            .enumerate()
            .all(|(i, s)| !steps[..i].contains(s))
}

#[derive(Debug)]
enum PatternError {
    Invalid,
    Impossible,
    RandomUnavailable,
}

fn compose(settings: Settings, delta: usize) -> Result<Vec<Step>, PatternError> {
    let Settings {
        allowed,
        required,
        length,
        serpentine,
        ..
    } = settings;
    if !(1..=16).contains(&length)
        || allowed.is_empty()
        || !unique(&allowed)
        || !unique(&required)
        || !required.iter().all(|s| allowed.contains(s))
    {
        return Err(PatternError::Invalid);
    }
    if serpentine && !length.is_multiple_of(4) {
        return Err(PatternError::Impossible);
    }
    // Reserve required steps in matching slots. Permutations within one
    // placement preserve both the path layout and the combined XOR mask.
    let mut slots: Vec<_> = (0..length)
        .map(|i| {
            serpentine.then_some(if i % 2 == 0 {
                Placement::Lobe
            } else {
                Placement::Axis
            })
        })
        .collect();
    for step in &required {
        let index = slots
            .iter()
            .position(|p| p.is_none_or(|p| p == step.placement()))
            .ok_or(PatternError::Impossible)?;
        slots.remove(index);
    }
    let free = slots.len();
    let candidates = |i: usize| {
        let slot = slots[i];
        allowed
            .iter()
            .copied()
            .filter(move |step| slot.is_none_or(|p| p == step.placement()))
    };
    let mut target = required.iter().fold(delta, |state, s| state ^ s.mask());
    let mut reachable = vec![[false; 8]; free + 1];
    reachable[0][0] = true;
    for n in 1..=free {
        for state in 0..8 {
            reachable[n][state] = candidates(n - 1).any(|s| reachable[n - 1][state ^ s.mask()]);
        }
    }
    if !reachable[free][target] {
        return Err(PatternError::Impossible);
    }
    let index = |size: usize| {
        getrandom::u32()
            .map(|word| word as usize % size)
            .map_err(|_| PatternError::RandomUnavailable)
    };
    let mut steps = required;
    for n in (1..=free).rev() {
        let choices: Vec<_> = candidates(n - 1)
            .filter(|s| reachable[n - 1][target ^ s.mask()])
            .collect();
        let step = choices[index(choices.len())?];
        steps.push(step);
        target ^= step.mask();
    }
    for i in (1..length).rev() {
        steps.swap(i, index(i + 1)?);
    }
    if serpentine {
        let (lobes, axes): (Vec<_>, Vec<_>) = steps
            .into_iter()
            .partition(|s| s.placement() == Placement::Lobe);
        return Ok(lobes
            .into_iter()
            .zip(axes)
            .flat_map(|(l, a)| [l, a])
            .collect());
    }
    Ok(steps)
}

#[cfg(test)]
mod tests {
    use super::*;
    use Step::*;

    #[test]
    fn serpentine_requires_a_step_on_each_lobe_and_crossing() {
        let settings = |required: Vec<Step>| Settings {
            start: "LFO".into(),
            length: 4,
            alternate: true,
            serpentine: true,
            allowed: vec![ThreeTurn, Loop, Rocker, Choctaw, Mohawk],
            required,
        };
        let steps = compose(settings(vec![Rocker, ThreeTurn, Choctaw, Loop]), 6)
            .expect("Two lobes and two crossings");
        assert_eq!(trace(0, &steps)[4], "RBO");
        assert_eq!(trace(6, &steps)[4], "LFO");
        for [lobe, axis] in steps.as_chunks::<2>().0 {
            assert!(matches!(lobe, ThreeTurn | Loop));
            assert!(matches!(axis, Rocker | Choctaw));
        }
        assert!(matches!(
            compose(settings(vec![ThreeTurn, Loop, Mohawk]), 6),
            Err(PatternError::Impossible)
        ));
    }

    #[test]
    fn only_axis_steps_reverse_the_curve() {
        // Changing one or three of foot, direction and edge reverses curvature.
        for step in [
            ThreeTurn, Bracket, Rocker, Counter, Loop, Twizzle, Mohawk, Choctaw,
        ] {
            assert_eq!(
                step.placement() == Placement::Axis,
                step.mask().count_ones() % 2 == 1,
                "{step:?}"
            );
        }
    }

    #[test]
    fn original_eight_state_transition_table() {
        let steps = [
            ThreeTurn, Bracket, Rocker, Counter, Loop, Twizzle, Mohawk, Choctaw,
        ];
        let exits = [
            "LBI LBI LBO LBO LFO LFO RBO RBI",
            "LBO LBO LBI LBI LFI LFI RBI RBO",
            "LFI LFI LFO LFO LBO LBO RFO RFI",
            "LFO LFO LFI LFI LBI LBI RFI RFO",
            "RBI RBI RBO RBO RFO RFO LBO LBI",
            "RBO RBO RBI RBI RFI RFI LBI LBO",
            "RFI RFI RFO RFO RBO RBO LFO LFI",
            "RFO RFO RFI RFI RBI RBI LFI LFO",
        ];
        for (start, row) in exits.iter().enumerate() {
            for (step, exit) in steps.iter().zip(row.split_whitespace()) {
                assert_eq!(trace(start, &[*step])[1], exit);
            }
        }
    }
}
