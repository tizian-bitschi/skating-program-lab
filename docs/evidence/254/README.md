# G · Entry edge, exit edge and instructions (#254)

#247 G, W9 and W13, US-12, US-13 and US-22. See the P01, P02 and N34 images in #254.
The change includes the header from [#253](../253/README.md).

## Browser checks

| ID | Initial state | Test | Result at 7a3a393 |
| --- | --- | --- | --- |
| G, US-12 | Four Three Turns from LFO in a free pattern | [`a Three Turn from LFO shows LBI as its exit and the entry of the next step`](../../../web/tests/edge-roles.spec.ts) | Failed. The desktop column had no label. |
| G, US-12 | 16 steps, both passes | [`both 16-step passes join every exit to the next entry and export the same arcs`](../../../web/tests/tracing.spec.ts) | Control case. Passed. |
| G, US-13 | Desktop with a mouse | [`mouse users read how to select the next pattern and get it with the mouse and the keyboard`](../../../web/tests/edge-roles.spec.ts) | Failed. The text asked for a swipe. |
| G, US-13 | Phone with a touch screen | [`touch users read about the swipe and can use the button`](../../../web/tests/edge-roles.spec.ts) | Failed. The help did not name the button. |
| W9, US-22 | Four steps | [`pass, settings and SVG actions have the same names on a phone and on a desktop`](../../../web/tests/edge-roles.spec.ts) | Control case. Passed. |
| W13, US-22 | Result and full tracing | [`the edge legend opens directly in each result view at ${width} x ${height}`](../../../web/tests/edge-roles.spec.ts) | Failed. The legend was only in the help. |

All tests pass with the correction. The step rules give LBI after a Three Turn from LFO: the direction and the edge change.
The labels in the SVG file did not change.

## Screenshots

The images use German and the pattern Three Turn, Rocker, Bracket and Counter from LFO.
The sizes are 320 × 568, 390 × 844, 844 × 390 and 1280 × 900.

| View | Images |
| --- | --- |
| Result | 320 px [before](before/result-320.png), [after](after/result-320.png) · 390 px [before](before/result-390.png), [after](after/result-390.png) · 844 px [before](before/result-844.png), [after](after/result-844.png) · 1280 px [before](before/result-1280.png), [after](after/result-1280.png) |
| Edge legend | 320 px [after](after/legend-320.png) · 390 px [after](after/legend-390.png) · 844 px [after](after/legend-844.png) · 1280 px [after](after/legend-1280.png) |
| Tracing only | 320 px [before](before/tracing-320.png), [after](after/tracing-320.png) · 390 px [before](before/tracing-390.png), [after](after/tracing-390.png) · 844 px [before](before/tracing-844.png), [after](after/tracing-844.png) |

## Differences from the previous layout

- One line above the card names the edges. In landscape, this line is hidden to keep the tracing large. The legend names the edge in the tracing and in the step list.
- The legend button is in the place of the help button. The help button is in the header.
- On a phone, a short card starts below the label. It is no longer in the middle of the free space.
