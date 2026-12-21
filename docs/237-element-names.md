# Correction B · Element names and values

[Task #237](https://github.com/tizian-bitschi/skating-program-lab/issues/237) covers T03 and [#234, US-06](https://github.com/tizian-bitschi/skating-program-lab/issues/234).
See decisions Q22–25, Q34 and Q60. The related work in [#208](https://github.com/tizian-bitschi/skating-program-lab/issues/208) includes #213, #216 and #230.
The original stories are US-09–13, US-19 and US-45–46.
See the [approved editor on the left](https://github.com/user-attachments/assets/3b61b990-247f-49cd-af61-9c9fb0c304e5) and the [original jump example](https://github.com/user-attachments/assets/6b7b2b4f-a65e-4417-92d1-d288829f700c).

## Test results

In `web`, run `npm run build` and `npm test -- element-names --workers=1`.
The [browser tests](../web/tests/element-names.spec.ts) use the local service.
The first test setup used the English **Rename** button after a change to German.
After correction of this setup, the tests found the following errors in revision `8908fb6`.

| Test | Before | After |
| --- | --- | --- |
| Bronze element names from catalog to print and download | The [editor](evidence/237/before-editor.png) had **Lutz**. The [conditions](evidence/237/before-conditions.png), [sheet](evidence/237/before-sheet.png), print view and text file had **Lutz 1**. | The [editor](evidence/237/editor.png), [conditions](evidence/237/conditions.png), [sheet](evidence/237/sheet.png) and [text file](evidence/237/Winter.txt) give **Lutz**. All three languages passed. |
| Bronze suggestion and comparison show each required name and credit | The [suggestion](evidence/237/before-suggestion.png) repeated the jump class. Each [comparison row](evidence/237/before-comparison.png) had a BV suffix. | The [suggestion](evidence/237/suggestion.png) and [comparison](evidence/237/comparison.png) passed. The values have two decimal places. |
| Gold distinguishes rotation classes in codes and spells out Euler | The first choice had **1T · Toeloop 1**. | The choices **1T · Toeloop**, **2T · Toeloop** and **Eu · Euler** passed. The [connection](evidence/237/connection.png) keeps its jump order. |

The Bronze case uses the [2026/27 scoring table](rule-sources.md) and the example from #237.
The three values give 0.60 + 1.60 + 3.50 = 5.70.
The editor gives the level in `SSp1`. The sheet also gives **Level 1** after the name.
The [requirement tests](../web/tests/adoption.spec.ts) check **1T · 3×** for three required toe loops.
The [comparison tests](../web/tests/comparison.spec.ts) check the value of 0.40 for each of the two alternative jumps.

The browser checks use German, English and Russian at 320 × 568, 390 × 844, 844 × 390 and 1280 × 800.
The German images use 390 × 844. The conditions image includes the full page.

The first five cases passed after the correction of jump names and values. All 116 related regression tests also passed.
A further check found [5,70 BV](evidence/237/before-current.png) for the current program in German.
One of nine tests failed. After the change to [Basiswert 5,70](evidence/237/current.png), all eight tests in the final selection passed.
This selection included all five cases for #237 and three regression tests for totals and comparison.
