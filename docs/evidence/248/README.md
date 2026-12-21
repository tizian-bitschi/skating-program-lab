# A · Read saved versions without a change to the draft (#248)

#247 A, US-01 and US-02. See the P08, P09 and N20 images in #248.

## Browser checks

| ID | Initial state | Test | Result at 7a3a393 |
| --- | --- | --- | --- |
| A1 | Winter in Adult Bronze with 1Lz, SSp1 and ChSq1 | [`reading Winter versions leaves the Bronze program unchanged after ${leave}`](../../../web/tests/library.spec.ts) | Failed. The list had a selector that changed the category of the draft. |
| A1, recovery | Versions open and browser storage full | [`version history keeps keyboard focus after storage recovery and ignores undo keys`](../../../web/tests/library.spec.ts) | Failed. After recovery, the version list had no focus. |
| A2 | Version 1 in Adult Bronze, version 2 in Adult Silver, a changed draft and a cancelled search | [`reading versions from two categories keeps the changed draft, its history and the search`](../../../web/tests/library.spec.ts) | Failed for the same reason as A1. |

The [Scale of Values](../../rule-sources.md) gives 0.60 for 1Lz, 1.60 for SSp1 and 3.50 for ChSq1. The total is 5.70.
All tests pass with the correction. The A1 and A2 tests compare the stored draft and library before and after the skater reads the versions.
A2 also counts new searches. The expected number is zero. It then opens version 1 and checks that the changed draft becomes version 3.

## Screenshots

All images show two versions of Winter in German. The open program is in Adult Silver.

| Viewport | Before | After |
| --- | --- | --- |
| 320 × 568 | [Before](before/versions-320.png) | [After](after/versions-320.png) |
| 390 × 844 | [Before](before/versions-390.png) | [After](after/versions-390.png) |
| 844 × 390 | [Before](before/versions-844.png) | [After](after/versions-844.png) |
| 1280 × 900 | [Before](before/versions-1280.png) | [After](after/versions-1280.png) |

## P1 comparison

The header does not show the category selector while the skater reads versions. The language selector keeps its width.
Each row shows the saved category. The list, the return action and **Version öffnen** are the same as before.
On a desktop, the height of the header decreases by 30 px without the selector. #253 gives all planner views the same header.
No other differences were found.
