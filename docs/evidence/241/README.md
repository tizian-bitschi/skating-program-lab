# E · Comparison control (#241)

#234 T07, US-11 and US-18. Decisions Q44–48. See #208, US-28–33 and US-53, and #222–224.

## Browser checks

- [`selection leaves the last suggestion accessible above navigation`](../../../web/tests/selection.spec.ts)
  failed on 09d24f5. The list showed a check mark before selection.
  At 390 × 844 in German, **Vergleichen (2)** started 8 px from the top.
  The last adoption button ended at 670 px. The test requires the comparison action below this button.
  The first change put the comparison action above navigation. The copy message then covered it.
  The final test passed with the message visible.
- [`Silver separates combinations and sequences in the received list`](../../../web/tests/connection-filters.spec.ts)
  checks the [Silver limits](../../rules/isu-adult-2026-27.md) and [connections](../../specs/rotation-preference-proposal.md#same-direction-transition-table).
  Two Axels and two Loops give 3.20 BV. SSp1, CCoSp1 and ChSq1 add 7.50 BV.
  The 24 layouts include one with only solos, 12 with combinations only, nine with a sequence only and two with both.
  The test checks each set of codes and the original identities. No filter starts another calculation.
- [`Silver keeps selections 1 and 21 when a filter hides both`](../../../web/tests/comparison.spec.ts)
  checks comparison and removal with the filter active.
  [`phone comparison returns to the selected result page and reading position`](../../../web/tests/comparison.spec.ts)
  checks page 2, the scroll position and keyboard focus.
- [`real collection pauses, continues, compares and adopts without losing focus`](../../../web/tests/search.spec.ts)
  checks pause, continuation and cancellation.

## Screenshots

The first two rows show zero and one selection at 390 × 844.
The next rows show the last suggestion with two selections.
The widths 320, 390, 844 and 1280 correspond to heights 568, 844, 390 and 900.
The last row shows the copy message at 320 × 568 after the first change and after the correction.

| State or language and width | Before | After |
| --- | --- | --- |
| none | [Before](before/none.png) | [After](after/none.png) |
| one | [Before](before/one.png) | [After](after/one.png) |
| de-320 | [Before](before/de-320.png) | [After](after/de-320.png) |
| de-390 | [Before](before/de-390.png) | [After](after/de-390.png) |
| de-844 | [Before](before/de-844.png) | [After](after/de-844.png) |
| de-1280 | [Before](before/de-1280.png) | [After](after/de-1280.png) |
| en-320 | [Before](before/en-320.png) | [After](after/en-320.png) |
| en-390 | [Before](before/en-390.png) | [After](after/en-390.png) |
| en-844 | [Before](before/en-844.png) | [After](after/en-844.png) |
| en-1280 | [Before](before/en-1280.png) | [After](after/en-1280.png) |
| ru-320 | [Before](before/ru-320.png) | [After](after/ru-320.png) |
| ru-390 | [Before](before/ru-390.png) | [After](after/ru-390.png) |
| ru-844 | [Before](before/ru-844.png) | [After](after/ru-844.png) |
| ru-1280 | [Before](before/ru-1280.png) | [After](after/ru-1280.png) |
| saved | [Before](before/saved.png) | [After](after/saved.png) |
