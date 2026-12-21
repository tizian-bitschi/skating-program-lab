# H. Step conditions

[Issue 244](https://github.com/tizian-bitschi/skating-program-lab/issues/244) covers [234](https://github.com/tizian-bitschi/skating-program-lab/issues/234) stories 15 and 18.
See also [231](https://github.com/tizian-bitschi/skating-program-lab/issues/231) and [208](https://github.com/tizian-bitschi/skating-program-lab/issues/208) stories 47, 50, 51 and 53.

## German settings at 390 × 844

![Approved settings on the left and Chrome on the right](comparison.png)

The left side shows the right panel of the [approved image](https://github.com/user-attachments/assets/701fdcef-f92e-4063-82ed-ca46bd145c24).
The right side shows the [running application](after.png).

| Area | Result |
| --- | --- |
| Header | The title, Help and language fit on one line. The back arrow has a horizontal line. The browser font changes the width of the title. |
| Settings | The selected buttons have a green background. The edge list uses the browser arrow. The number field and buttons each have a minimum width of 44 px. The label breaks after **und**. |
| Step types | All eight names align with their three choices. Each row has a height of 57 px. The selected background has a height of 44 px to match the touch area. The reference shows 41 px. |
| Generate | The button starts at 778 px. The width and height agree with the reference. |

## Regression checks

Run `npm run build --prefix web`, then `npm test --prefix web -- step-conditions practice.spec steps.spec tracing.spec start.spec --workers=1`.
Run `npm test --prefix web -- library.spec -g "practice leaves" --workers=1` for the data check.

- At `f4a6030`, [each step condition changes with one tap or one key](../../../web/tests/step-conditions.spec.ts) found [nine lists](before.png) in the form. Now only the starting edge has a list. Each type changes from **Erlaubt** to **Pflicht**, **Aus** and **Erlaubt** by touch and keyboard.
- [All eight rows](../../../web/tests/step-conditions.spec.ts) did not fit above the button in the first layout. After the header change, the last row fits. The first header change hid the alerts from the practice panel and lost Help on reload. Both alerts and [Help after reload](../../../web/tests/step-conditions.spec.ts) now pass.
- [Readable settings](../../../web/tests/practice.spec.ts) detected a number field narrower than 44 px. After the gap change, the controls pass in German, English and Russian at 320 × 568, 390 × 844, 844 × 390 and 1280 × 800.
- [Two axis steps draw two complete unnumbered glides](../../../web/tests/steps.spec.ts) requires Rocker and sets Counter to **Off**. The service gives LFO Rk and LBO Rk. The same file checks correction of impossible settings.
- [Back and Cancel restore the selected pass after a failed edit](../../../web/tests/practice.spec.ts) checks the original pass. [Practice leaves the old note, draft, settings and versions untouched](../../../web/tests/library.spec.ts) checks saved data.
- At 320 × 568, [Choctaw choices and Generate stay in reach together](../../../web/tests/step-conditions.spec.ts) failed when the test blocked scrolling. The visible area of **Off** was zero. With scrolling restored, all three choices are fully visible together. A tap on **Generate pattern** gives a pass to RBO.
- [The practice back arrow](../../../web/tests/start.spec.ts) had no visible label on hover. At 320 × 568 the [label](../../guide/images/practice-back.png) now appears below the arrow on hover and keyboard focus in all three languages.
