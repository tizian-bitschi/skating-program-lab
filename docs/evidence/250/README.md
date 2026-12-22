# C · Keep the last action clear after selection (#250)

#247 C, US-06 and US-07. See the P16, P17 and P18 images in #250.

## Cause

The first selection adds the comparison button. With a filter, it also adds a row with the selected numbers above the list.
Together, they moved the last action below the edge of the button. Only a scroll made the action accessible.

The view now moves up immediately after a selection. The space above the button stays smaller than one action.
The selected suggestion and all actions that were visible stay clear of the button.

## Browser checks

| ID | Initial state | Test | Result at 7a3a393 |
| --- | --- | --- | --- |
| C1 and C2 | Adult Bronze without Lutz, eight suggestions with 10.70, filter 1F+1Lo | [`the second selection keeps the last action clear at ${width}px`](../../../web/tests/selection.spec.ts) | Failed at 320, 390 and 844 px. The last action ended 42 px below the edge at 390 px. The desktop control case passed. |
| C3 | The same state, then a tap on the action | The same test | Failed before the tap. |
| C3, end of the list | All eight suggestions, three languages | [`selection leaves the last suggestion accessible above navigation`](../../../web/tests/selection.spec.ts) | Control case. Passed. |
| C3, pages 1 and 2 | More than 20 suggestions | [`phone comparison returns to the selected result page and reading position`](../../../web/tests/comparison.spec.ts) | Control case. Passed. |
| C2, current program | ChSq1 in the program, no selected suggestion | [`the current program in the comparison keeps the last action clear at ${width}px`](../../../web/tests/selection.spec.ts) | Failed at 844 px. The button covered the visible action. The 390 px case passed. |

[#208 Test 7](https://github.com/tizian-bitschi/skating-program-lab/issues/208) lists the eight compositions.
The test sends the taps at screen coordinates. It reads the position before it uses a control that can scroll the page.
It checks the center of the action, keyboard focus, the filter, the opened program and the return to the list. All tests pass with the correction.

## Screenshots

Each image shows the view immediately after the second tap in German. The scroll position before the first tap is the same.

| Viewport | Before | After |
| --- | --- | --- |
| 320 × 568 | [Before](before/second-tap-320.png) | [After](after/second-tap-320.png) |
| 390 × 844 | [Before](before/second-tap-390.png) | [After](after/second-tap-390.png) |
| 844 × 390 | [Before](before/second-tap-844.png) | [After](after/second-tap-844.png) |
| 1280 × 900 | [Before](before/second-tap-1280.png) | [After](after/second-tap-1280.png) |

## P1 comparison

On phones, the list is higher on the screen by the height of the overlap and the usual scroll space of 41 px.
The desktop view is the same. The colors, the button and the navigation did not change.
