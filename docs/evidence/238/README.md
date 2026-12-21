# Ability groups and Bronze jumps (#238)

Correction C in #234 covers US-07, US-08 and US-18.
The related stories in #208 are US-17 through US-23 and US-53 (#215, #216, #217 and #220).
See [Adjust ability](../../guide/program.md#adjust-ability).

## Design A

The [approved example](https://github.com/user-attachments/assets/701fdcef-f92e-4063-82ed-ca46bd145c24) shows Ability in the center.
The [comparison](comparison.png) shows that example on the left and the application on the right.
Both views use German, Adult Bronze and a 390 × 844 viewport. Lutz is off.

![Approved example and current application](comparison.png)

| Check | Result |
| --- | --- |
| Header and navigation | The planner name, category, language code and four destinations have the same order. |
| Group selection | Two rows show four groups. The selected button has a green background. |
| Jump limits | Five rows show **Aus** and **1-fach**. The Waltz jump has a switch. |
| Rotation | The heading and switch follow the Waltz jump. |
| Differences | The app uses the existing planner icons and system font. Undo and Redo are gray because a reload clears the history. Each choice is at least 44 px high. The group actions are approximately 7 px higher on the screen. |

## Browser checks

The [group tests](../../../web/tests/ability-groups.spec.ts) use the local service and Chrome.
The first group check used commit `8908fb6`.

| Test | First result | Result after the change |
| --- | --- | --- |
| Exclusions keeps all four groups accessible and Back restores focus | [No group button was in view.](exclusions-before.png) The viewport ratio was 0. | [All four buttons stay in view.](exclusions-after.png) One tap selects each other group. Back restores focus. |
| Bronze jump choices precede rotation and support touch and keyboard in de | [The rotation switch was at y = 293 px.](before.png) The Waltz switch was at 613 px. Toe loop had no radio buttons. | [The rotation switch follows the jump rows.](after.png) All five pairs of buttons accept taps and arrow keys. |

The [Gold test](../../../web/tests/exclusions.spec.ts) checks two occurrences of `1Lz+1Lo` before and after a reload.
The exclusion keeps both entries, their order and the required flags.
The two solo jumps and `1Lz+1Lo+1Lo` stay available. Release of the required entry permits calculation.
The [limit tests](../../../web/tests/mixer.spec.ts) check separate CSSp and SSp limits and the saved Silver maximum.
The [search tests](../../../web/tests/restrictions.spec.ts) check focus after Back.

| Size | German | English | Russian |
| --- | --- | --- | --- |
| 320 × 568 | [Jumps](jumps-de-320.png), [Exclusions](exclusions-de-320.png) | [Jumps](jumps-en-320.png), [Exclusions](exclusions-en-320.png) | [Jumps](jumps-ru-320.png), [Exclusions](exclusions-ru-320.png) |
| 390 × 844 | [Jumps](jumps-de-390.png), [Exclusions](exclusions-de-390.png) | [Jumps](jumps-en-390.png), [Exclusions](exclusions-en-390.png) | [Jumps](jumps-ru-390.png), [Exclusions](exclusions-ru-390.png) |
| 844 × 390 | [Jumps](jumps-de-844.png), [Exclusions](exclusions-de-844.png) | [Jumps](jumps-en-844.png), [Exclusions](exclusions-en-844.png) | [Jumps](jumps-ru-844.png), [Exclusions](exclusions-ru-844.png) |
| 1280 × 800 | [Jumps](jumps-de-1280.png), [Exclusions](exclusions-de-1280.png) | [Jumps](jumps-en-1280.png), [Exclusions](exclusions-en-1280.png) | [Jumps](jumps-ru-1280.png), [Exclusions](exclusions-ru-1280.png) |

## Test runs

Chrome used one worker with service ports 3238 and 3338.

1. The first regression run passed 125 of 127 tests. Ctrl+Z did not change the radio selection.
   Back restored Jumps instead of Spins and changed the scroll position.
2. After the keyboard correction, 78 of 79 tests passed. The Back test still failed.
3. After the group history correction, all 11 selected tests passed.
   These included [Undo and Redo](../../../web/tests/app-workflow.spec.ts), [Back and the scroll position](../../../web/tests/workspace-ux.spec.ts),
   all four group tests, the Gold case and both Bronze spin checks.

The web build and the guide test index check passed.

## Browser history after review

At commit `555b7c9`, the [Forward test](../../../web/tests/ability-groups.spec.ts) failed.
From **Jumps**, the test selected **Exclusions** and **Spins**.
After two Back actions and two Forward actions, **Jumps** was still selected.
The test measured `aria-pressed="false"` on **Spins**.

Each new Ability history entry now includes the selected group.
After two Back actions, **Jumps** is selected and **Exclusions** has focus.
After two Forward actions, **Spins** is selected and has focus.

All 11 review checks passed with one Chrome worker.
They included the history test, the three languages at four sizes, category limits and focus on return from search settings.
The new German 390 × 844 capture of the jump limits is identical to [the previous capture](after.png).
