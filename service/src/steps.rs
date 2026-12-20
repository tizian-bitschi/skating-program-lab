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

impl Step {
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
    let steps = compose(settings, delta).map_err(|error| match error {
        PatternError::Invalid => input_error(None, "invalidPattern", "steps"),
        PatternError::Impossible => input_error(None, "noPattern", "steps"),
        PatternError::RandomUnavailable => (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({"code":"randomUnavailable"})),
        ),
    })?;
    Ok(Json(
        json!({"states":trace(start,&steps),"repeat":trace(start^delta,&steps),"steps":steps}),
    ))
}

fn unique(steps: &[Step]) -> bool {
    steps.len() <= 8
        && steps
            .iter()
            .enumerate()
            .all(|(i, s)| !steps[..i].contains(s))
}

enum PatternError {
    Invalid,
    Impossible,
    RandomUnavailable,
}

fn compose(settings: Settings, delta: usize) -> Result<Vec<Step>, PatternError> {
    let Settings {
        allowed,
        required: mut steps,
        length,
        ..
    } = settings;
    if !(1..=16).contains(&length)
        || allowed.is_empty()
        || !unique(&allowed)
        || !unique(&steps)
        || !steps.iter().all(|s| allowed.contains(s))
    {
        return Err(PatternError::Invalid);
    }
    let free = length
        .checked_sub(steps.len())
        .ok_or(PatternError::Impossible)?;
    // XOR commutes. Reserve required steps once, then fill the remaining slots.
    let mut target = steps.iter().fold(delta, |state, s| state ^ s.mask());
    let mut reachable = vec![[false; 8]; free + 1];
    reachable[0][0] = true;
    for n in 1..=free {
        for state in 0..8 {
            reachable[n][state] = allowed.iter().any(|s| reachable[n - 1][state ^ s.mask()]);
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
    for n in (1..=free).rev() {
        let choices: Vec<_> = allowed
            .iter()
            .copied()
            .filter(|s| reachable[n - 1][target ^ s.mask()])
            .collect();
        let step = choices[index(choices.len())?];
        steps.push(step);
        target ^= step.mask();
    }
    for i in (1..length).rev() {
        steps.swap(i, index(i + 1)?);
    }
    Ok(steps)
}

#[cfg(test)]
mod tests {
    use super::*;
    use Step::*;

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
