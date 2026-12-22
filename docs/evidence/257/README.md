# J · Status and blocked calculation on narrow screens (#257)

#247 J. See the P07, P10 and P11 images in #257.
The change includes the check symbols from [#251](../251/README.md) and the header from [#253](../253/README.md).

## Browser checks

| ID | Initial state | Test | Result at 7a3a393 |
| --- | --- | --- | --- |
| J, P07 | Winter at 320 × 568 | [`at 320 px the status symbol is beside its text and the language code is complete`](../../../web/tests/narrow-status.spec.ts) | Failed. The symbol was above the text. |
| J, P07 | Winter after **Save version** | [`the save message and the status are visible together at 320 px`](../../../web/tests/narrow-status.spec.ts) | Failed. The test cannot find the new status element. The message was visible. |
| J, P10, P11 | Lutz is off and 1Lz is required | [`a personal conflict and the disabled calculation are visible on entry at ${width} x ${height}`](../../../web/tests/narrow-status.spec.ts) | Failed at 320, 390 and 844 px. Passed at 1280 px. |
| J | Three required 1T | [`a jump repetition shows its rows with the disabled calculation until one row is free`](../../../web/tests/narrow-status.spec.ts) | Failed. The reason was not beside the button. |
| J | One, two and three jumps are off, 320, 390 and 844 px | [`more reasons do not cover the row with the focus at ${width} x ${height}`](../../../web/tests/narrow-status.spec.ts) | Failed. The reasons and the button were below the first screen. |
| J | Five jumps and SSp are off, 320 × 568 | [`all reasons of a long conflict list stay in the scroll area of the page`](../../../web/tests/narrow-status.spec.ts) | Control case. Passed. |

All tests pass with the correction, also with a wide system font (DejaVu Sans).
The entry tests check the scroll position 0 before each measurement.

## Screenshots

The images use German. The sizes are 320 × 568, 390 × 844, 844 × 390 and 1280 × 900.

| State | Images |
| --- | --- |
| Winter after **Version speichern** | 320 px [before](before/saved-320.png), [after](after/saved-320.png) · 390 px [before](before/saved-390.png), [after](after/saved-390.png) · 844 px [before](before/saved-844.png), [after](after/saved-844.png) · 1280 px [before](before/saved-1280.png), [after](after/saved-1280.png) |
| **Vorschläge** with Lutz off, before scrolling | 320 px [before](before/blocked-320.png), [after](after/blocked-320.png) · 390 px [before](before/blocked-390.png), [after](after/blocked-390.png) · 844 px [before](before/blocked-844.png), [after](after/blocked-844.png) · 1280 px [before](before/blocked-1280.png), [after](after/blocked-1280.png) |
| Three required 1T, before scrolling | 320 px [before](before/repeated-320.png), [after](after/repeated-320.png) · 390 px [before](before/repeated-390.png), [after](after/repeated-390.png) · 844 px [before](before/repeated-844.png), [after](after/repeated-844.png) · 1280 px [before](before/repeated-1280.png), [after](after/repeated-1280.png) |
| Three jumps off, before scrolling | 320 px [before](before/three-320.png), [after](after/three-320.png) · 390 px [before](before/three-390.png), [after](after/three-390.png) · 844 px [before](before/three-844.png), [after](after/three-844.png) · 1280 px [before](before/three-1280.png), [after](after/three-1280.png) |

All before images show 7a3a393. In that version, only the program view had the compact header with the language code.

## Differences from the previous layout

- The reasons and the disabled button stay above the navigation, or at the bottom of a wide screen. If they are too high for the screen, they stay at the end of the page.
- The reason for repeated jumps is now beside the button. Before, it was above the element list. The mark in the affected row is unchanged.
