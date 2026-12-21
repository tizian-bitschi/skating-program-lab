# Correction E · Search status and suggestion cards

[Task #240](https://github.com/tizian-bitschi/skating-program-lab/issues/240) covers [#234, US-10](https://github.com/tizian-bitschi/skating-program-lab/issues/234) and decisions Q44–48.
See [#208, test 7 and stories 28–33 and 53](https://github.com/tizian-bitschi/skating-program-lab/issues/208),
[#222](https://github.com/tizian-bitschi/skating-program-lab/issues/222),
[#223](https://github.com/tizian-bitschi/skating-program-lab/issues/223) and
[#224](https://github.com/tizian-bitschi/skating-program-lab/issues/224).
Keep the [review image](https://github.com/user-attachments/assets/c5655381-d742-412d-bbb0-8830042e0fc0) for comparison.
[Task #241](https://github.com/tizian-bitschi/skating-program-lab/issues/241) covers the selection controls.

## Before and after

Run Playwright with the local service and one worker. The two tests below failed on `09d24f5` with the new assertions.

| Test | Before | After |
| --- | --- | --- |
| [real collection pauses, continues, compares and adopts without losing focus](../web/tests/search.spec.ts) | [Collection](evidence/240/before/partial.png) and [pause](evidence/240/before/pause-desktop.png) repeated the arrival explanation. The partial count included another sentence. | [Collection](guide/images/partial.png) and [pause](guide/images/pause-desktop.png) show only the partial count with the phase and maximum. |
| [compact Bronze summaries keep both matching suggestion numbers](../web/tests/results-ux.spec.ts) | The [eight suggestions](evidence/240/before/eight.png) had the arrival explanation. The [filter](evidence/240/before/filtered.png) showed **Treffer unter den empfangenen Vorschlägen**. The [open card](evidence/240/before/expanded.png) had a type beside the arrow. | The [eight summaries](evidence/240/eight.png) show all seven codes. The [filter](evidence/240/filtered.png) shows **2 von 8 Vorschlägen**. The [open card](evidence/240/expanded.png) identifies the combination below its code. |

The first run after the change passed 75 of 76 tests.
The compact Bronze test detected horizontal overflow in the summary.
The arrow now rotates inside a square. All eight tests in the repeat run passed.
The compact Bronze test checks German, English and Russian at 320 × 568, 390 × 844, 844 × 390 and 1280 × 940.
It checks visible keyboard focus, a minimum height of 44 pixels, Back and Forward.
At 390 × 844, see the [final list](evidence/240/eight-phone.png), [two matches](evidence/240/filtered-phone.png) and [details](evidence/240/expanded-phone.png).
The full-length images use a taller viewport to keep the navigation below the last suggestion.

## Independent checks

Start with empty Adult Bronze Free Skating for 2026/27. Disable only Lutz. Keep the same rotation direction.
The [layout test](../web/tests/comparison.spec.ts) `Bronze without Lutz compares eight layouts by name at ${width}px` checks both lists.
It compares the eight summaries and the eight open cards with the whole elements in test 7.
Each program has two Flips, two Loops and one Salchow or toe loop. Include each jump in the combination.
The jumps give 4 × 0.50 + 0.40 = 2.40.
The two spins give 2.40 each for CCSp1 and CLSp1. ChSq1 gives 3.50. The total is 10.70 BV.

The [search tests](../web/tests/search.spec.ts) also check [proof](evidence/240/proof.png), [continuation](evidence/240/continued.png) and [cancellation](evidence/240/cancelled.png).
A cancellation after proof keeps the partial count and the confirmed suggestions.
The [guide](guide/suggestions.md#read-the-calculation-status) gives the steps for each phase.

## Review checks

The [test](../web/tests/results-ux.spec.ts) `Bronze filter count stays provisional until all confirmed suggestions arrive` failed before the correction.
The service had confirmed all eight suggestions. The browser had received only two.
The [original count](evidence/240/before/pending-filter.png) gave **2 of 2 suggestions** without a limit.
The [new count](evidence/240/pending-filter.png) gives **So far: 2 of 2 suggestions**.
After delivery of the other six suggestions, the filter for `CCSp1` gives **8 of 8 suggestions**.
All seven review tests passed with one worker. The compact Bronze test now opens both matches in each language and screen size.

The [Silver comparison](evidence/240/phone-sequence.png) shows the sequence and the combination in separate rows at 320 pixels.
The [copy dialog](evidence/240/copy-suggestion.png) identifies the selected suggestion.
