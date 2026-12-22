# M · Program menu and jump parts (#260)

#247 M, US-20. See the images in #260.

## Browser checks

| ID | Initial state | Test | Result at 7a3a393 |
| --- | --- | --- | --- |
| M | Winter, program menu | [`all six menu actions have a symbol beside the text at ${width} x ${height}`](../../../web/tests/menu-and-parts.spec.ts) | Failed. Two actions had a symbol above the text. |
| M | Winter, 5.70 BV | [`the menu backdrop is dark and dismissal leaves Winter unchanged`](../../../web/tests/menu-and-parts.spec.ts) | Failed. The backdrop had 10% black. |
| M | Winter with a new 1T | [`each menu action runs one time`](../../../web/tests/menu-and-parts.spec.ts) | Failed. A double click also left the program view. |
| M | Adult Bronze, touch | [`1Lz and 1Lo by touch give 1.10 and an empty search field`](../../../web/tests/menu-and-parts.spec.ts) | Failed. The parts had no complete border. |
| M | Exclusions | [`part buttons show focus and are disabled while the next parts load`](../../../web/tests/menu-and-parts.spec.ts) | Failed. The parts had no complete border. |

All tests pass with the correction, also with a wide system font (DejaVu Sans).

## Screenshots

The images use German. The sizes are 320 × 568, 390 × 844, 844 × 390 and 1280 × 900.

| View | Images |
| --- | --- |
| Program menu for Winter | 320 px [before](before/menu-320.png), [after](after/menu-320.png) · 390 px [before](before/menu-390.png), [after](after/menu-390.png) · 844 px [before](before/menu-844.png), [after](after/menu-844.png) · 1280 px [before](before/menu-1280.png), [after](after/menu-1280.png) |
| First jump part | 320 px [before](before/parts-320.png), [after](after/parts-320.png) · 390 px [before](before/parts-390.png), [after](after/parts-390.png) · 844 px [before](before/parts-844.png), [after](after/parts-844.png) · 1280 px [before](before/parts-1280.png), [after](after/parts-1280.png) |
| Second jump part after 1Lz | 320 px [before](before/next-part-320.png), [after](after/next-part-320.png) · 390 px [before](before/next-part-390.png), [after](after/next-part-390.png) · 844 px [before](before/next-part-844.png), [after](after/next-part-844.png) · 1280 px [before](before/next-part-1280.png), [after](after/next-part-1280.png) |
| Exclusions | 320 px [before](before/exclusions-320.png), [after](after/exclusions-320.png) · 390 px [before](before/exclusions-390.png), [after](after/exclusions-390.png) · 844 px [before](before/exclusions-844.png), [after](after/exclusions-844.png) · 1280 px [before](before/exclusions-1280.png), [after](after/exclusions-1280.png) |

## Differences from the previous layout

- The page behind the menu is darker. All six actions have a symbol on the left.
- Each jump part has its own border. Before, a line below each row was the only boundary.
- The before images also show the Waltz in Bronze. [#249](../249/README.md) removed it from this list.
