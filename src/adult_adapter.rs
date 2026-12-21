//! Shared by profile selection and HTTP source presentation.
use super::{adult_profile, adult_program_policy, AdultCategory, ProgramPolicy, RuleProfile};

pub(super) const ADULT_CATEGORIES: [AdultCategory; 4] = [
    AdultCategory::Bronze,
    AdultCategory::Silver,
    AdultCategory::Gold,
    AdultCategory::Masters,
];

pub(super) fn built_in_adult_policy(profile: &RuleProfile) -> Option<ProgramPolicy> {
    ADULT_CATEGORIES
        .into_iter()
        .find(|category| adult_profile(*category) == *profile)
        .map(adult_program_policy)
}
