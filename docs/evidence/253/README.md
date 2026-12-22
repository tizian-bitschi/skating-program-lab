# F · One header and clear return actions (#253)

#247 F and W2, US-11 and US-22. See the N14, N17 to N20, N32 and N34 images in #253.
The change includes the correction for [version history](../248/README.md).

## Browser checks

| ID | Initial state | Test | Result at 7a3a393 |
| --- | --- | --- | --- |
| F, planner, US-11 | Winter in Adult Bronze with a saved version | [`all planner views have one header and one return action at ${width}px`](../../../web/tests/headers.spec.ts) | Failed. Conditions, results, comparison, library, versions and training had a different header. |
| F, start page, US-11 | Versions, rules, results, comparison and training | [`return actions keep their destination after a visit to the start page`](../../../web/tests/headers.spec.ts) | Failed. The return action opened the start page. |
| F, practice, US-11 | Practice without a program | [`practice keeps one header from the settings to the tracing at ${width}px`](../../../web/tests/headers.spec.ts) | Failed on phones and on a desktop. The title and the help button changed their position. |
| W2, US-22 | Empty program and a program with 1F | [`Go to suggestions has the same meaning in each language`](../../../web/tests/headers.spec.ts) and [`Go to suggestions opens conditions without starting a calculation for a populated program`](../../../web/tests/suggestion-behavior.spec.ts) | Failed. The text was **Vorschläge suchen**. |
| ADR 0005 | A stored program with an old note | [`practice leaves the old note, draft, settings and versions untouched`](../../../web/tests/library.spec.ts) | Control case. Passed. |

All tests pass with the correction. The first test compares the position of each header control in all views.
It also checks the focus after each return and counts the searches.

## Return actions

| View | Action | Focus after the return |
| --- | --- | --- |
| Training sheet | **Zur Kür** | Program menu |
| Versions | **Zur Bibliothek** | **Versionen** |
| Results | **Zu den Suchbedingungen** | The control that opened the results |
| Comparison | **Zu den Ergebnissen** | **Vergleichen** |
| Rules and sources | **Zu den Suchbedingungen** | **Regeln und Quellen** |

The header control always opens the start page. It shows a home symbol in these views and a back arrow in the four planner areas.

## Screenshots

The images use German. The sizes are 320 × 568, 390 × 844, 844 × 390 and 1280 × 900.
The practice images show different random patterns.

| View | Images |
| --- | --- |
| Editor | 320 px [before](before/editor-320.png), [after](after/editor-320.png) · 390 px [before](before/editor-390.png), [after](after/editor-390.png) · 844 px [before](before/editor-844.png), [after](after/editor-844.png) · 1280 px [before](before/editor-1280.png), [after](after/editor-1280.png) |
| Ability | 320 px [before](before/ability-320.png), [after](after/ability-320.png) · 390 px [before](before/ability-390.png), [after](after/ability-390.png) · 844 px [before](before/ability-844.png), [after](after/ability-844.png) · 1280 px [before](before/ability-1280.png), [after](after/ability-1280.png) |
| Conditions | 320 px [before](before/conditions-320.png), [after](after/conditions-320.png) · 390 px [before](before/conditions-390.png), [after](after/conditions-390.png) · 844 px [before](before/conditions-844.png), [after](after/conditions-844.png) · 1280 px [before](before/conditions-1280.png), [after](after/conditions-1280.png) |
| Results | 320 px [before](before/results-320.png), [after](after/results-320.png) · 390 px [before](before/results-390.png), [after](after/results-390.png) · 844 px [before](before/results-844.png), [after](after/results-844.png) · 1280 px [before](before/results-1280.png), [after](after/results-1280.png) |
| Comparison | 320 px [before](before/comparison-320.png), [after](after/comparison-320.png) · 390 px [before](before/comparison-390.png), [after](after/comparison-390.png) · 844 px [before](before/comparison-844.png), [after](after/comparison-844.png) · 1280 px [before](before/comparison-1280.png), [after](after/comparison-1280.png) |
| Library | 320 px [before](before/library-320.png), [after](after/library-320.png) · 390 px [before](before/library-390.png), [after](after/library-390.png) · 844 px [before](before/library-844.png), [after](after/library-844.png) · 1280 px [before](before/library-1280.png), [after](after/library-1280.png) |
| Versions | 320 px [before](before/versions-320.png), [after](after/versions-320.png) · 390 px [before](before/versions-390.png), [after](after/versions-390.png) · 844 px [before](before/versions-844.png), [after](after/versions-844.png) · 1280 px [before](before/versions-1280.png), [after](after/versions-1280.png) |
| Training | 320 px [before](before/training-320.png), [after](after/training-320.png) · 390 px [before](before/training-390.png), [after](after/training-390.png) · 844 px [before](before/training-844.png), [after](after/training-844.png) · 1280 px [before](before/training-1280.png), [after](after/training-1280.png) |
| Practice settings | 320 px [before](before/practice-settings-320.png), [after](after/practice-settings-320.png) · 390 px [before](before/practice-settings-390.png), [after](after/practice-settings-390.png) · 844 px [before](before/practice-settings-844.png), [after](after/practice-settings-844.png) · 1280 px [before](before/practice-settings-1280.png), [after](after/practice-settings-1280.png) |
| Practice result | 320 px [before](before/practice-result-320.png), [after](after/practice-result-320.png) · 390 px [before](before/practice-result-390.png), [after](after/practice-result-390.png) · 844 px [before](before/practice-result-844.png), [after](after/practice-result-844.png) · 1280 px [before](before/practice-result-1280.png), [after](after/practice-result-1280.png) |
| Tracing only | 320 px [before](before/practice-tracing-320.png), [after](after/practice-tracing-320.png) · 390 px [before](before/practice-tracing-390.png), [after](after/practice-tracing-390.png) · 844 px [before](before/practice-tracing-844.png), [after](after/practice-tracing-844.png) |

## Differences from the previous layout

- Results have the return action above the result area. The result area now uses the full width.
- On a desktop, the header keeps its height without a category.
- At 320 px, the navigation text is 12 px. Each name fits on one line when it is bold.
