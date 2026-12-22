# L · Sort order and filters for received suggestions (#259)

#247 L, W4, W10 and W11, US-18, US-19 and US-22. See the N17, N22, N23 and N24 images in #259.

## Browser checks

| ID | Initial state | Test | Result at 7a3a393 |
| --- | --- | --- | --- |
| L | Bronze without Lutz, 1F, 1F and 1T are optional | [`sorting by similarity keeps every suggestion, its number and its selection`](../../../web/tests/sorting.spec.ts) | Failed. The order was a filter. |
| L | A new calculation after the sort | [`a new calculation keeps the sort order`](../../../web/tests/sorting.spec.ts) | Failed. The sort order did not exist. |
| L | Bronze without Lutz, **No jump combinations** | [`zero matches show the scope and the reset in each language`](../../../web/tests/sorting.spec.ts) | Failed. The text had no explanation. |
| L | Bronze, filter examples | [`the filter examples are available in the category`](../../../web/tests/sorting.spec.ts) | Failed. The example contained 1A. |
| L | Silver, two connection filters | [`Silver separates combinations and sequences in the received list`](../../../web/tests/connection-filters.spec.ts) | Control case. Passed. |
| L | 1Lo, 1F and 1Lo | [`similarity counts both solo Loops in either order`](../../../web/tests/connection-filters.spec.ts) | Control case. The calculation is unchanged. |
| W4, W10, W11 | **Vorschläge** and results in three languages | [`count, rotation scope and jump order have clear names in each language`](../../../web/tests/sorting.spec.ts) | Failed. The old names were visible. |
| W4 | Pause, continue and cancel | [`real collection pauses, continues, compares and adopts without losing focus`](../../../web/tests/search.spec.ts) | Uses the new name **Found so far**. |

All tests pass with the correction. The first test compares the eight results with the independent list `bronzeLayouts` from Communication 2786.

## Screenshots

The images use German, Adult Bronze, Lutz off and the optional elements 1F, 1F and 1T.
The sizes are 320 × 568, 390 × 844, 844 × 390 and 1280 × 900.

| View | Images |
| --- | --- |
| Search settings | 320 px [before](before/conditions-320.png), [after](after/conditions-320.png) · 390 px [before](before/conditions-390.png), [after](after/conditions-390.png) · 844 px [before](before/conditions-844.png), [after](after/conditions-844.png) · 1280 px [before](before/conditions-1280.png), [after](after/conditions-1280.png) |
| Optional elements | 320 px [before](before/kept-320.png), [after](after/kept-320.png) · 390 px [before](before/kept-390.png), [after](after/kept-390.png) · 844 px [before](before/kept-844.png), [after](after/kept-844.png) · 1280 px [before](before/kept-1280.png), [after](after/kept-1280.png) |
| Results | 320 px [before](before/results-320.png), [after](after/results-320.png) · 390 px [before](before/results-390.png), [after](after/results-390.png) · 844 px [before](before/results-844.png), [after](after/results-844.png) · 1280 px [before](before/results-1280.png), [after](after/results-1280.png) |
| **Filter** open | 320 px [before](before/filters-320.png), [after](after/filters-320.png) · 390 px [before](before/filters-390.png), [after](after/filters-390.png) · 844 px [before](before/filters-844.png), [after](after/filters-844.png) · 1280 px [before](before/filters-1280.png), [after](after/filters-1280.png) |
| 0 of 8 | 320 px [before](before/empty-320.png), [after](after/empty-320.png) · 390 px [before](before/empty-390.png), [after](after/empty-390.png) · 844 px [before](before/empty-844.png), [after](after/empty-844.png) · 1280 px [before](before/empty-1280.png), [after](after/empty-1280.png) |
| **Meiner Kür am ähnlichsten** | 320 px [before](before/sorted-320.png), [after](after/sorted-320.png) · 390 px [before](before/sorted-390.png), [after](after/sorted-390.png) · 844 px [before](before/sorted-844.png), [after](after/sorted-844.png) · 1280 px [before](before/sorted-1280.png), [after](after/sorted-1280.png) |
| Adult Silver with mixed directions | 320 px [before](before/mixed-320.png), [after](after/mixed-320.png) · 390 px [before](before/mixed-390.png), [after](after/mixed-390.png) · 844 px [before](before/mixed-844.png), [after](after/mixed-844.png) · 1280 px [before](before/mixed-1280.png), [after](after/mixed-1280.png) |
| Paused collection in Adult Silver | 320 px [before](before/partial-320.png), [after](after/partial-320.png) · 390 px [before](before/partial-390.png), [after](after/partial-390.png) · 844 px [before](before/partial-844.png), [after](after/partial-844.png) · 1280 px [before](before/partial-1280.png), [after](after/partial-1280.png) |

The views of the results start at the filters at 320 px and 844 px. The number of partial results can differ, because the service continues until the pause.

## Differences from the previous layout

- **Sortierung** is a separate list beside the filters. On a phone, it adds one row above the results.
