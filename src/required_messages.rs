//! Shared diagnostic text for the validators and the service translation adapter.
//! The existing Finding payload has no separate role field.
pub(crate) const COMBINATION_SPIN: &str = "A required combination spin is missing or unspecified.";
pub(crate) const FLYING_SPIN: &str = "A required flying spin is missing or unspecified.";
pub(crate) const CHOREOGRAPHIC_SPIN: &str =
    "A required choreographic spin is missing or unspecified.";
pub(crate) const SPIN_OBLIGATION: &str = "The profile requires a choreographic spin.";
pub(crate) const CHOREOGRAPHIC_SEQUENCE: &str =
    "A required choreographic sequence is missing or unspecified.";
pub(crate) const STEP_SEQUENCE: &str = "A required step sequence is missing or unspecified.";
pub(crate) const ELEMENT: &str = "A required element family or variant is missing or unspecified.";
pub(crate) const AXEL: &str = "The selected profile requires an Axel-type jump.";
