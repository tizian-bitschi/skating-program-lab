use crate::{input_error, ApiError};
use axum::{
    extract::{rejection::JsonRejection, Path},
    http::StatusCode,
    Json,
};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::collections::HashMap;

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

// The position gives the digit in a pattern code, from 1 to 8. Do not change the order.
const STEPS: [Step; 8] = [
    Step::ThreeTurn,
    Step::Bracket,
    Step::Rocker,
    Step::Counter,
    Step::Loop,
    Step::Twizzle,
    Step::Mohawk,
    Step::Choctaw,
];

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

    fn bit(self) -> u8 {
        1 << self as u8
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

/// A step onto the other foot at the end of a mirrored pass. The direction stays the same.
#[derive(Clone, Copy, Default, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
enum ChangeFoot {
    #[default]
    Off,
    Allowed,
    Required,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct Settings {
    start: String,
    length: usize,
    alternate: bool,
    #[serde(default)]
    serpentine: bool,
    #[serde(default, rename = "changeFoot")]
    change_foot: ChangeFoot,
    allowed: Vec<Step>,
    required: Vec<Step>,
    #[serde(default)]
    exclude: Vec<Vec<Step>>,
}

fn trace(mut state: usize, steps: &[Step]) -> Vec<&'static str> {
    let mut path = vec![STATES[state]];
    for step in steps {
        state ^= step.mask();
        path.push(STATES[state]);
    }
    path
}

/// Read the settings. Return them with the starting state and the change at the end of a pass.
fn read(body: Result<Json<Settings>, JsonRejection>) -> Result<(Settings, usize, usize), ApiError> {
    let Json(settings) = body.map_err(|_| input_error(None, "invalidPattern", "body"))?;
    let start = STATES
        .iter()
        .position(|&s| s == settings.start)
        .ok_or_else(|| input_error(None, "invalidPattern", "start"))?;
    // Only the foot changes, so the repeat mirrors the pattern.
    let delta = if settings.alternate { 0b100 } else { 0 };
    Ok((settings, start, delta))
}

fn pattern_error(error: PatternError) -> ApiError {
    match error {
        PatternError::Invalid => input_error(None, "invalidPattern", "steps"),
        PatternError::Impossible => input_error(None, "noPattern", "steps"),
        PatternError::RandomUnavailable => (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({"code":"randomUnavailable"})),
        ),
    }
}

/// Return the number of patterns. Zero is a valid result.
pub(super) async fn count(
    body: Result<Json<Settings>, JsonRejection>,
) -> Result<Json<Value>, ApiError> {
    let (settings, _, delta) = read(body)?;
    let (mut patterns, start) = Patterns::new(&settings, delta).map_err(pattern_error)?;
    Ok(Json(json!({"count": patterns.count(start)})))
}

pub(super) async fn generate(
    body: Result<Json<Settings>, JsonRejection>,
) -> Result<Json<Value>, ApiError> {
    let (settings, start, delta) = read(body)?;
    let (steps, count) = compose(&settings, delta).map_err(pattern_error)?;
    let mut result = describe(settings.serpentine, delta, start, &steps);
    result["count"] = json!(count);
    Ok(Json(result))
}

/// Return the pattern for a code such as SA-LFO-81.
pub(super) async fn open(Path(code): Path<String>) -> Result<Json<Value>, ApiError> {
    decode(&code.trim().to_ascii_uppercase())
        .map(Json)
        .ok_or_else(|| input_error(None, "invalidCode", "code"))
}

fn decode(code: &str) -> Option<Value> {
    let parts: Vec<_> = code.split('-').collect();
    let [form, edge, digits] = parts[..] else {
        return None;
    };
    let (serpentine, alternate) = match form {
        "SA" => (true, true),
        "SS" => (true, false),
        "FA" => (false, true),
        "FS" => (false, false),
        _ => return None,
    };
    let start = STATES.iter().position(|&s| s == edge)?;
    if digits.len() > 16 {
        return None;
    }
    let steps = digits
        .bytes()
        .map(|digit| STEPS.get(usize::from(digit.checked_sub(b'1')?)).copied())
        .collect::<Option<Vec<_>>>()?;
    let settings = Settings {
        start: edge.into(),
        length: steps.len(),
        alternate,
        serpentine,
        change_foot: ChangeFoot::Allowed,
        allowed: STEPS.to_vec(),
        required: vec![],
        exclude: vec![],
    };
    let delta = if alternate { 0b100 } else { 0 };
    let (mut patterns, first) = Patterns::new(&settings, delta).ok()?;
    // Accept only patterns that the generator can also give.
    patterns.rank(first, &steps)?;
    Some(describe(serpentine, delta, start, &steps))
}

fn describe(serpentine: bool, delta: usize, start: usize, steps: &[Step]) -> Value {
    let digits: String = steps
        .iter()
        .map(|&step| char::from(b'1' + step as u8))
        .collect();
    let form = if serpentine { 'S' } else { 'F' };
    let side = if delta == 0 { 'S' } else { 'A' };
    let mut result = json!({
        "code": format!("{form}{side}-{}-{digits}", STATES[start]),
        "states": trace(start, steps),
        "repeat": trace(start ^ delta, steps),
        "steps": steps
    });
    if serpentine {
        result["placements"] = json!(steps.iter().map(|s| s.placement()).collect::<Vec<_>>());
    }
    result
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

/// Select one pattern at random. Each pattern has the same probability.
/// Return it with the number of patterns that fit the settings.
fn compose(settings: &Settings, delta: usize) -> Result<(Vec<Step>, u64), PatternError> {
    let (mut patterns, start) = Patterns::new(settings, delta)?;
    let count = patterns.count(start);
    if count == 0 {
        return Err(PatternError::Impossible);
    }
    let mut excluded: Vec<_> = settings
        .exclude
        .iter()
        .filter_map(|steps| patterns.rank(start, steps))
        .collect();
    let last = excluded.last().copied();
    excluded.sort_unstable();
    excluded.dedup();
    if excluded.len() as u64 == count {
        // All patterns were shown. Start again, but do not repeat the last one.
        excluded = last.filter(|_| count > 1).into_iter().collect();
    }
    let mut index = random_index(count - excluded.len() as u64)?;
    for rank in excluded {
        if index >= rank {
            index += 1;
        }
    }
    Ok((patterns.at(start, index), count))
}

fn random_index(size: u64) -> Result<u64, PatternError> {
    getrandom::u64()
        .map(|word| word % size)
        .map_err(|_| PatternError::RandomUnavailable)
}

/// The conditions that the remaining steps of a pass must meet.
#[derive(Clone, Copy, PartialEq, Eq, Hash)]
struct Position {
    left: usize,
    change: usize,
    missing: u8,
    on_lobe: bool,
}

/// All patterns for the settings, in the order of the permitted steps.
struct Patterns {
    allowed: Vec<Step>,
    serpentine: bool,
    ends_on_axis: bool,
    change_foot: ChangeFoot,
    known: HashMap<Position, u64>,
}

impl Patterns {
    /// Return the patterns for the settings and the position before the first step.
    fn new(settings: &Settings, delta: usize) -> Result<(Self, Position), PatternError> {
        let Settings {
            allowed,
            required,
            length,
            ..
        } = settings;
        if !(1..=16).contains(length)
            || allowed.is_empty()
            || !unique(allowed)
            || !unique(required)
            || !required.iter().all(|s| allowed.contains(s))
        {
            return Err(PatternError::Invalid);
        }
        let patterns = Self {
            allowed: allowed.clone(),
            serpentine: settings.serpentine,
            // On the same side, each pass starts on a new lobe, so it cannot end on one.
            // A mirrored pass can end on a lobe. The repeat then starts on that lobe,
            // which can have one step from each pass.
            ends_on_axis: settings.serpentine && delta == 0,
            // On the same side, the pass must end on the starting foot.
            change_foot: if delta == 0 {
                ChangeFoot::Off
            } else {
                settings.change_foot
            },
            known: HashMap::new(),
        };
        let start = Position {
            left: *length,
            change: delta,
            missing: required.iter().fold(0, |bits, s| bits | s.bit()),
            on_lobe: false,
        };
        Ok((patterns, start))
    }

    fn after(&self, position: Position, step: Step) -> Option<Position> {
        let on_lobe = step.placement() == Placement::Lobe;
        // In a pass, each lobe of an S pattern has one step or a glide.
        if position.left == 0 || self.serpentine && position.on_lobe && on_lobe {
            return None;
        }
        Some(Position {
            left: position.left - 1,
            change: position.change ^ step.mask(),
            missing: position.missing & !step.bit(),
            on_lobe,
        })
    }

    fn count(&mut self, position: Position) -> u64 {
        if position.left == 0 {
            let ends_well = !(self.ends_on_axis && position.on_lobe);
            // The change of foot can also change the edge, but not the direction.
            let closes = match position.change {
                0 => self.change_foot != ChangeFoot::Required,
                0b100 | 0b101 => self.change_foot != ChangeFoot::Off,
                _ => false,
            };
            return u64::from(closes && position.missing == 0 && ends_well);
        }
        if let Some(&count) = self.known.get(&position) {
            return count;
        }
        let count = self.options(position).iter().map(|(_, _, n)| n).sum();
        self.known.insert(position, count);
        count
    }

    fn options(&mut self, position: Position) -> Vec<(Step, Position, u64)> {
        self.allowed
            .clone()
            .into_iter()
            .filter_map(|step| {
                let next = self.after(position, step)?;
                Some((step, next, self.count(next)))
            })
            .collect()
    }

    fn at(&mut self, mut position: Position, mut index: u64) -> Vec<Step> {
        let mut steps = Vec::with_capacity(position.left);
        while position.left > 0 {
            for (step, next, count) in self.options(position) {
                if index < count {
                    steps.push(step);
                    position = next;
                    break;
                }
                index -= count;
            }
        }
        steps
    }

    fn rank(&mut self, mut position: Position, steps: &[Step]) -> Option<u64> {
        let mut rank = 0;
        for &wanted in steps {
            let options = self.options(position);
            let found = options.iter().position(|(step, ..)| *step == wanted)?;
            rank += options[..found].iter().map(|(_, _, n)| n).sum::<u64>();
            position = options[found].1;
        }
        (position.left == 0 && self.count(position) == 1).then_some(rank)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use Step::*;

    #[test]
    fn serpentine_permits_at_most_one_step_per_lobe() {
        let settings = |required: Vec<Step>| Settings {
            start: "LFO".into(),
            length: 4,
            alternate: false,
            serpentine: true,
            change_foot: ChangeFoot::Off,
            allowed: vec![ThreeTurn, Loop, Rocker, Choctaw, Mohawk, Bracket],
            required,
            exclude: vec![],
        };
        let (steps, _) = compose(&settings(vec![Rocker, ThreeTurn, Bracket]), 0)
            .expect("Two lobes and two crossings");
        assert_eq!(trace(0, &steps)[4], "LFO");
        for [lobe, axis] in steps.as_chunks::<2>().0 {
            assert!(matches!(lobe, ThreeTurn | Bracket));
            assert_eq!(*axis, Rocker);
        }
        assert!(matches!(
            compose(&settings(vec![ThreeTurn, Loop, Mohawk]), 0),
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
