//! Jump repetition messages shared by the validator and the service translation adapter.
pub(crate) const KIND: &str =
    "A jump kind across all rotation counts may occur at most three times.";
pub(crate) const EXACT: &str = "A listed jump may occur at most twice in the program.";
pub(crate) const ADVANCED: &str =
    "Only two triple/quad/quint types may repeat, including at most one quad or quint type.";
