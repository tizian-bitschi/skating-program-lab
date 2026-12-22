# Consistent planner and step generator after the review (#247)

Each ticket has its initial states, tests, results at 7a3a393 and images in a separate report.

| ID | Stories | Report |
| --- | --- | --- |
| A | 1, 2 | [#248](../248/README.md) |
| B | 3–5 | [#249](../249/README.md) |
| C | 6, 7 | [#250](../250/README.md) |
| D, W5, W7 | 8, 9, 22 | [#251](../251/README.md) |
| E | 10 | [#252](../252/README.md) |
| F, W2 | 11, 22 | [#253](../253/README.md) |
| G, W9, W13 | 12, 13, 22 | [#254](../254/README.md) |
| H | 14 | [#255](../255/README.md) |
| I, W8 | 15, 22 | [#256](../256/README.md) |
| J | 7, 16 | [#257](../257/README.md) |
| K, W1, W6 | 17, 22 | [#258](../258/README.md) |
| L, W4, W10, W11 | 18, 19, 22 | [#259](../259/README.md) |
| M | 20 | [#260](../260/README.md) |
| N, W3 | 21, 22 | [#261](../261/README.md) |
| W12 | 22 | [#262](../262/README.md) |

## Corrections on the combined branch

| ID | Initial state | Test | Result at 7a3a393 |
| --- | --- | --- | --- |
| J | Winter with results, then Lutz off in **Ability** | [`outdated results and the search settings show the reason for the disabled calculation`](../../../web/tests/narrow-status.spec.ts) | Failed. The outdated results showed a disabled button without a reason. |
| J, W7 | Three required 1T in Bronze | [`a jump repetition shows its rows with the disabled calculation until one row is free`](../../../web/tests/narrow-status.spec.ts) | Failed. The reason and the row had different names for the extra jump. |

## Screenshots

The images use German and Adult Bronze. The sizes are 320 × 568, 390 × 844, 844 × 390 and 1280 × 900.

| State | Images |
| --- | --- |
| Outdated results with Lutz off | 320 px [before](before/outdated-320.png), [after](after/outdated-320.png) · 390 px [before](before/outdated-390.png), [after](after/outdated-390.png) · 844 px [before](before/outdated-844.png), [after](after/outdated-844.png) · 1280 px [before](before/outdated-1280.png), [after](after/outdated-1280.png) |
| Three required 1T | 320 px [before](before/repeated-320.png), [after](after/repeated-320.png) · 390 px [before](before/repeated-390.png), [after](after/repeated-390.png) · 844 px [before](before/repeated-844.png), [after](after/repeated-844.png) · 1280 px [before](before/repeated-1280.png), [after](after/repeated-1280.png) |

## Differences from the previous layout

- Outdated results show the reason for a blocked calculation above the button.
- The reason and the affected row use **Überzähliger Sprung** with the row and the code. The reason also gives all rows of the jump.
