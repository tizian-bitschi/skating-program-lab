# I · Active program and version state (#256)

#247 I and W8, US-15 and US-22. See the N19, N20 and N46 images in #256.

## Browser checks

| ID | Initial state | Test | Result at 7a3a393 |
| --- | --- | --- | --- |
| I | Draft without a version | [`an active draft has no version before the first save`](../../../web/tests/program-states.spec.ts) | Failed. One label contained both states. |
| I | Winter with 1Lz, SSp1 and ChSq1, 5.70 BV | [`automatic storage keeps the version count and a new version removes the changed state`](../../../web/tests/program-states.spec.ts) | Failed. The row showed **Draft**. |
| I | Winter, then SSpB, 5.40 BV | [`Undo to the content of the latest version shows the saved state`](../../../web/tests/program-states.spec.ts) | Failed. The row showed **Draft**. |
| I | Winter and Summer | [`only the active program shows a version state`](../../../web/tests/program-states.spec.ts) | Failed. No version state was available. |
| I | Browser storage is full | [`a storage failure does not show the saved state`](../../../web/tests/program-states.spec.ts) | Failed. The row showed **Draft**. |
| I | Change in a second tab | [`a change in another tab keeps its own message and does not show the saved state`](../../../web/tests/program-states.spec.ts) | Failed. The row showed **Draft**. |
| W8 | Empty library | [`the creation dialog has a title and a different confirmation in each language`](../../../web/tests/program-states.spec.ts) | Failed. Both texts were **New program**. |

All tests pass with the correction. The values come from Communication 2786: 1Lz 0.60, SSp1 1.60, SSpB 1.30 and ChSq1 3.50.

## Screenshots

The images use German. The sizes are 320 × 568, 390 × 844, 844 × 390 and 1280 × 900.

| State | Images |
| --- | --- |
| Draft without a version | 320 px [before](before/no-version-320.png), [after](after/no-version-320.png) · 390 px [before](before/no-version-390.png), [after](after/no-version-390.png) · 844 px [before](before/no-version-844.png), [after](after/no-version-844.png) · 1280 px [before](before/no-version-1280.png), [after](after/no-version-1280.png) |
| Winter after **Version speichern** | 320 px [before](before/saved-320.png), [after](after/saved-320.png) · 390 px [before](before/saved-390.png), [after](after/saved-390.png) · 844 px [before](before/saved-844.png), [after](after/saved-844.png) · 1280 px [before](before/saved-1280.png), [after](after/saved-1280.png) |
| Winter with SSpB | 320 px [before](before/changed-320.png), [after](after/changed-320.png) · 390 px [before](before/changed-390.png), [after](after/changed-390.png) · 844 px [before](before/changed-844.png), [after](after/changed-844.png) · 1280 px [before](before/changed-1280.png), [after](after/changed-1280.png) |
| Storage failure after you add 1T | 320 px [before](before/failure-320.png), [after](after/failure-320.png) · 390 px [before](before/failure-390.png), [after](after/failure-390.png) · 844 px [before](before/failure-844.png), [after](after/failure-844.png) · 1280 px [before](before/failure-1280.png), [after](after/failure-1280.png) |
| Winter with a change in another tab | 320 px [before](before/conflict-320.png), [after](after/conflict-320.png) · 390 px [before](before/conflict-390.png), [after](after/conflict-390.png) · 844 px [before](before/conflict-844.png), [after](after/conflict-844.png) · 1280 px [before](before/conflict-1280.png), [after](after/conflict-1280.png) |
| **Neue Kür** dialog | 320 px [before](before/create-320.png), [after](after/create-320.png) · 390 px [before](before/create-390.png), [after](after/create-390.png) · 844 px [before](before/create-844.png), [after](after/create-844.png) · 1280 px [before](before/create-1280.png), [after](after/create-1280.png) |

At 320 px (storage failure) and at 844 px (both messages), the message fills the first screen. The active row is below it, so these pairs are equal.

## Differences from the previous layout

- The version state is beside **Aktiv**. The separate line below the codes is removed.
- **Letzte Version** replaces **Zuletzt gespeichert**, because the browser also stores each draft automatically.
