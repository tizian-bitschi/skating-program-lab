# D · Different results for program checks (#251)

#247 D, W5 and W7, US-08, US-09 and US-22. See the N14, N21, N42, N71 and P10 images in #251.

## Browser checks

| ID | Initial state | Test | Result at 7a3a393 |
| --- | --- | --- | --- |
| D1, US-08 | Winter in Bronze, 1Lz in Silver and three 1T in Bronze | [`compliant, incomplete and noncompliant programs have different text, symbols and colors in each view`](../../../web/tests/check-states.spec.ts) | Failed. All results had the same green area. |
| D2 and W5, US-09 | Winter with Lutz off | [`a personal conflict keeps the compliant result and names its cause in each language`](../../../web/tests/check-states.spec.ts) | Failed. The text referred to a repertoire and the row gave no cause. |
| W5 | SSp1 with the maximum B and an excluded 1Lz+1T | [`a maximum and an exact exclusion give their own cause`](../../../web/tests/check-states.spec.ts) | Failed. The rows gave no cause. |
| W7, called Waltz | 1A, 1A and W in Silver | [`a called Waltz has the code 1A in both repetition findings`](../../../web/tests/check-states.spec.ts) | Failed. The editor used W and the search settings used 1A. |
| D2, US-08 | Winter with a slow and a failed request | [`pending and failed checks stay neutral and a late reply cannot replace the current result`](../../../web/tests/check-states.spec.ts) | Failed. A pending check had a green area. |
| W7, US-22 | Three 1T in Bronze | [`the same extra jump has one name in the editor and the search settings`](../../../web/tests/check-states.spec.ts) | Failed. The search settings used a different name. |

All tests pass with the correction. The values come from the Scale of Values: 0.60 + 1.60 + 3.50 = 5.70 and 0.40 + 0.40 + 0.00 = 0.80.
The first test measures a contrast of at least 4.5 to 1 and checks the position of the symbol at four screen sizes.

`checkState` gives one result for the editor, the library and the training sheet. The assessment service and the values did not change.

## Screenshots

The images use German. The sizes are 320 × 568, 390 × 844, 844 × 390 and 1280 × 900.

| View | Images |
| --- | --- |
| Compliant | 320 px [before](before/compliant-320.png), [after](after/compliant-320.png) · 390 px [before](before/compliant-390.png), [after](after/compliant-390.png) · 844 px [before](before/compliant-844.png), [after](after/compliant-844.png) · 1280 px [before](before/compliant-1280.png), [after](after/compliant-1280.png) |
| Incomplete | 320 px [before](before/incomplete-320.png), [after](after/incomplete-320.png) · 390 px [before](before/incomplete-390.png), [after](after/incomplete-390.png) · 844 px [before](before/incomplete-844.png), [after](after/incomplete-844.png) · 1280 px [before](before/incomplete-1280.png), [after](after/incomplete-1280.png) |
| Violation | 320 px [before](before/violation-320.png), [after](after/violation-320.png) · 390 px [before](before/violation-390.png), [after](after/violation-390.png) · 844 px [before](before/violation-844.png), [after](after/violation-844.png) · 1280 px [before](before/violation-1280.png), [after](after/violation-1280.png) |
| Personal conflict | 320 px [before](before/personal-320.png), [after](after/personal-320.png) · 390 px [before](before/personal-390.png), [after](after/personal-390.png) · 844 px [before](before/personal-844.png), [after](after/personal-844.png) · 1280 px [before](before/personal-1280.png), [after](after/personal-1280.png) |
| Library | 320 px [before](before/library-320.png), [after](after/library-320.png) · 390 px [before](before/library-390.png), [after](after/library-390.png) · 844 px [before](before/library-844.png), [after](after/library-844.png) · 1280 px [before](before/library-1280.png), [after](after/library-1280.png) |
| Search settings | 320 px [before](before/conditions-320.png), [after](after/conditions-320.png) · 390 px [before](before/conditions-390.png), [after](after/conditions-390.png) · 844 px [before](before/conditions-844.png), [after](after/conditions-844.png) · 1280 px [before](before/conditions-1280.png), [after](after/conditions-1280.png) |
| Failed check | 320 px [before](before/failed-320.png), [after](after/failed-320.png) · 390 px [before](before/failed-390.png), [after](after/failed-390.png) · 844 px [before](before/failed-844.png), [after](after/failed-844.png) · 1280 px [before](before/failed-1280.png), [after](after/failed-1280.png) |
| Training sheet | 320 px [before](before/training-320.png), [after](after/training-320.png) · 390 px [before](before/training-390.png), [after](after/training-390.png) · 844 px [before](before/training-844.png), [after](after/training-844.png) · 1280 px [before](before/training-1280.png), [after](after/training-1280.png) |

## P1 comparison

- The compliant state keeps the green of design A. The check mark is now 20 px and stays beside its text at 320 px.
- In the library, the result now comes before the value. The personal conflict is below the result area.
- The cause of a personal conflict makes the row higher on a phone.
