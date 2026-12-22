# H · Length and boundary edges of a long pattern (#255)

#247 H, US-14. See the N68, N70 and P01 images in #255.
The change includes the edge labels from [#254](../254/README.md).

## Browser checks

| ID | Initial state | Test | Result at 7a3a393 |
| --- | --- | --- | --- |
| H, US-14 | 4-step S pattern, 16-step S pattern and 16-step free pattern, both passes | [`${name} keeps its length and boundary edges in view in both passes`](../../../web/tests/long-patterns.spec.ts) | Failed. No count was visible. |
| H, US-14 | 16 steps with glides (Rocker, Loop and Mohawk), both passes, result and full tracing | [`glides do not count and the summary follows the selected pass`](../../../web/tests/long-patterns.spec.ts) | Failed. No count was visible. |
| H, US-14 | One Loop | [`one step uses the singular in each language`](../../../web/tests/long-patterns.spec.ts) | Failed. No count was visible. |
| H, US-14 | 16 steps at 844 × 390, 667 × 375 and 568 × 320 | [`landscape gives the full height to the card and keeps the controls beside it`](../../../web/tests/long-patterns.spec.ts) | Failed. The card had 212 of 390 px. |
| H | 16 steps with all types, both passes | [`both 16-step passes join every exit to the next entry and export the same arcs`](../../../web/tests/tracing.spec.ts) | Control case. Passed. |
| H, P01 | Three Turn and Bracket on opposite lobes | [`rotated Three Turn and Bracket cusps point in and out on opposite lobes`](../../../web/tests/tracing.spec.ts) | Control case. Passed. |

All tests pass with the correction. The first test also compares each row with its mark.

## Screenshots

The images use German and 16 Rockers with a glide on each lobe. A test response supplies both versions with the same data. The service does not return this pattern for alternate sides.
The sizes are 320 × 568, 390 × 844, 844 × 390 and 1280 × 900.

| Position | Images |
| --- | --- |
| Start | 320 px [before](before/start-320.png), [after](after/start-320.png) · 390 px [before](before/start-390.png), [after](after/start-390.png) · 844 px [before](before/start-844.png), [after](after/start-844.png) · 1280 px [before](before/start-1280.png), [after](after/start-1280.png) |
| Middle | 320 px [before](before/middle-320.png), [after](after/middle-320.png) · 390 px [before](before/middle-390.png), [after](after/middle-390.png) · 844 px [before](before/middle-844.png), [after](after/middle-844.png) · 1280 px [before](before/middle-1280.png), [after](after/middle-1280.png) |
| End | 320 px [before](before/end-320.png), [after](after/end-320.png) · 390 px [before](before/end-390.png), [after](after/end-390.png) · 844 px [before](before/end-844.png), [after](after/end-844.png) · 1280 px [before](before/end-1280.png), [after](after/end-1280.png) |
| Full tracing, middle | 320 px [before](before/tracing-320.png), [after](after/tracing-320.png) · 390 px [before](before/tracing-390.png), [after](after/tracing-390.png) · 844 px [before](before/tracing-844.png), [after](after/tracing-844.png) |
| Service failure in landscape, English | 568 × 320 [after](after/error-568.png) |

## Differences from the previous layout

- The line above the card shows the count and the boundary edges. On a desktop, it is below the **Step tracing** heading.
- In landscape from 560 px, the controls are beside the card. The card shows approximately ten rows at 844 × 390. Before, it showed seven.
