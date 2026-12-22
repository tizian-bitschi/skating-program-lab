# K · Current choice during a replacement (#258)

#247 K, W1 and W6, US-17 and US-22. See the N39, N16, P19 and N09 images in #258.

## Browser checks

| ID | Initial state | Test | Result at 7a3a393 |
| --- | --- | --- | --- |
| K | Winter with 1Lz, SSp1 and ChSq1, 5.70 BV | [`the current spin cannot replace itself and SSpB keeps the position and the required flag`](../../../web/tests/replacement.spec.ts) | Failed. SSp1 was available. |
| K | SSp1, then CSSp1 | [`each spin form and level is a different choice`](../../../web/tests/replacement.spec.ts) | Failed. CSSp1 was available for itself. |
| K | 1Lz and ChSq1 | [`a jump and a choreographic sequence are current in the list view`](../../../web/tests/replacement.spec.ts) | Failed. Both were available. |
| K | 1Lz+1Lo and 1T+1Lo in Adult Gold | [`only the same connection in the same order is current`](../../../web/tests/replacement.spec.ts) | Failed. The same connection was available. |
| K | Add mode | [`ordinary addition permits the same element and connection again`](../../../web/tests/replacement.spec.ts) | Control case. Passed. |
| W6 | 1A, CCoSp1 and StSq1 in Adult Masters | [`jumps have a class and spins have a level in each language`](../../../web/tests/replacement.spec.ts) | Failed. The jump had **Level**. |
| W1 | **Ability** in Adult Bronze | [`Ability shows the codes of the choreographic elements and keeps the forms`](../../../web/tests/replacement.spec.ts) | Failed. The code was ChSq. |

All tests pass with the correction. The values come from Communication 2786: 1Lz 0.60, SSp1 1.60, SSpB 1.30 and ChSq1 3.50.
The app compares the level, the jump order and the direct step into an Axel. It ignores the category of the stored key.

## Screenshots

The images use German. The sizes are 320 × 568, 390 × 844, 844 × 390 and 1280 × 900.

| View | Images |
| --- | --- |
| Replace SSp1 | 320 px [before](before/spin-320.png), [after](after/spin-320.png) · 390 px [before](before/spin-390.png), [after](after/spin-390.png) · 844 px [before](before/spin-844.png), [after](after/spin-844.png) · 1280 px [before](before/spin-1280.png), [after](after/spin-1280.png) |
| Replace 1Lz+1Lo | 320 px [before](before/connection-320.png), [after](after/connection-320.png) · 390 px [before](before/connection-390.png), [after](after/connection-390.png) · 844 px [before](before/connection-844.png), [after](after/connection-844.png) · 1280 px [before](before/connection-1280.png), [after](after/connection-1280.png) |
| 1A in Adult Masters | 320 px [before](before/jump-class-320.png), [after](after/jump-class-320.png) · 390 px [before](before/jump-class-390.png), [after](after/jump-class-390.png) · 844 px [before](before/jump-class-844.png), [after](after/jump-class-844.png) · 1280 px [before](before/jump-class-1280.png), [after](after/jump-class-1280.png) |
| **Können**, **Schritte & Choreo** | 320 px [before](before/ability-320.png), [after](after/ability-320.png) · 390 px [before](before/ability-390.png), [after](after/ability-390.png) · 844 px [before](before/ability-844.png), [after](after/ability-844.png) · 1280 px [before](before/ability-1280.png), [after](after/ability-1280.png) |
