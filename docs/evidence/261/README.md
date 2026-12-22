# N · Undo position and suggestion expansion (#261)

#247 N and W3, US-21 and US-22. See the images in #261.

## Browser checks

| ID | Initial state | Test | Result at 7a3a393 |
| --- | --- | --- | --- |
| N | 1T, then Lutz off in **Ability** | [`the undo symbol keeps its position and names the Ability change at ${width} x ${height}`](../../../web/tests/undo-and-expansion.spec.ts) | Failed. A text link replaced the symbol. |
| N, W3 | Empty program, adoption | [`undo of the first adoption leaves only redo`](../../../web/tests/undo-and-expansion.spec.ts) | Failed. The German text named a **Programm**. |
| N | Lutz off, adoption, 10.70 BV | [`after a Lutz change, undo of an adoption leaves undo and redo`](../../../web/tests/undo-and-expansion.spec.ts) | Control case. Passed. |
| N | Eight Bronze suggestions, touch | [`each suggestion has one expansion control with one keyboard stop`](../../../web/tests/undo-and-expansion.spec.ts) | Failed. The text and the arrow were apart. |

All tests pass with the correction, also with a wide system font (DejaVu Sans).

## Screenshots

The images use German and Adult Bronze with Lutz off. The sizes are 320 × 568, 390 × 844, 844 × 390 and 1280 × 900.

| State | Images |
| --- | --- |
| **Können** after the change | 320 px [before](before/ability-320.png), [after](after/ability-320.png) · 390 px [before](before/ability-390.png), [after](after/ability-390.png) · 844 px [before](before/ability-844.png), [after](after/ability-844.png) · 1280 px [before](before/ability-1280.png), [after](after/ability-1280.png) |
| **Können** after undo of the change | 320 px [before](before/ability-undone-320.png), [after](after/ability-undone-320.png) · 390 px [before](before/ability-undone-390.png), [after](after/ability-undone-390.png) · 844 px [before](before/ability-undone-844.png), [after](after/ability-undone-844.png) · 1280 px [before](before/ability-undone-1280.png), [after](after/ability-undone-1280.png) |
| Suggestion, closed | 320 px [before](before/closed-320.png), [after](after/closed-320.png) · 390 px [before](before/closed-390.png), [after](after/closed-390.png) · 844 px [before](before/closed-844.png), [after](after/closed-844.png) · 1280 px [before](before/closed-1280.png), [after](after/closed-1280.png) |
| Suggestion, open | 320 px [before](before/open-320.png), [after](after/open-320.png) · 390 px [before](before/open-390.png), [after](after/open-390.png) · 844 px [before](before/open-844.png), [after](after/open-844.png) · 1280 px [before](before/open-1280.png), [after](after/open-1280.png) |
| Comparison | 320 px [before](before/comparison-320.png), [after](after/comparison-320.png) · 390 px [before](before/comparison-390.png), [after](after/comparison-390.png) · 844 px [before](before/comparison-844.png), [after](after/comparison-844.png) · 1280 px [before](before/comparison-1280.png), [after](after/comparison-1280.png) |
| After undo of an adoption | 320 px [before](before/undone-320.png), [after](after/undone-320.png) · 390 px [before](before/undone-390.png), [after](after/undone-390.png) · 844 px [before](before/undone-844.png), [after](after/undone-844.png) · 1280 px [before](before/undone-1280.png), [after](after/undone-1280.png) |

## Differences from the previous layout

- The undo symbol stays beside redo. Its name and label are **Änderung im Können rückgängig machen** after a change in **Können**.
- The arrow of a suggestion is beside the text **Alle Elemente anzeigen**. An open suggestion shows **Elemente ausblenden**.
- On a desktop, the symbols are inside the panel and do not cover its border.
