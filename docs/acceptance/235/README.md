# A. Program editor

[Issue 235](https://github.com/tizian-bitschi/skating-program-lab/issues/235) covers [234](https://github.com/tizian-bitschi/skating-program-lab/issues/234) stories 1–4 and 18.
The [original reference](https://github.com/user-attachments/assets/3b61b990-247f-49cd-af61-9c9fb0c304e5) shows design A on the left.

## Winter at 390 × 844

![Approved design A on the left and the running editor on the right](comparison.png)

The left image is the approved area at its original size.
The right image is the [Chrome capture](winter.png) from the test.
The test saves Winter, adds one toe loop and selects Undo.
This returns the program to the saved state with both history actions available.

| Item | Result |
| --- | --- |
| Header | Both headers have the back arrow, planner name, category and language. The category text starts farther to the right in Chrome. |
| Title | One title and three buttons share a row. Each button has a target of 44 × 44 pixels. The icon strokes and spacing differ slightly. |
| Assessment | The green areas start at 142 px. The label and digits use the browser font. The check mark has a different shape. |
| Entries | Codes, names and values agree. The separators align. The arrows use a CSS border. |
| Actions | Both buttons have the same size and position as the reference. The plus sign and letter weights differ slightly. |
| Navigation | The bar starts at 766 px. The icons use the application SVG paths. The slider and list marks differ slightly. |

The [visual check](https://github.com/tizian-bitschi/skating-program-lab/issues/235#issuecomment-7918861707) passed.
The reviewer accepted the small differences in glyph strokes and horizontal spacing for 44 px controls.

## Regression check

Run `npm run build --prefix web`, then `npm test --prefix web -- continuous-editor --workers=1`.
See [`Winter shows one title, credited points and ordered actions clear of confirmation`](../../../web/tests/continuous-editor.spec.ts).

- At `c77150d`, the [editor](before.png) had a permanent field and a second heading. The two actions shared a row. Search had the green background.
- At 320 × 568, the [confirmation](before-save.png) covered part of row 3 and **Add an element**.
- The first change still showed **Lutz 1** and **Sitzpirouette · Level 1**. The Russian planner name did not fit. The tests detected these differences.
- After correction, the [confirmation](../../guide/images/save-320.png) covers no control at 320 × 568 or 390 × 844. The editor shows 0.60 + 1.60 + 3.50 = 5.70 in Adult Bronze. Cancellation keeps Winter and its one version.
- The title and action checks passed in German, English and Russian at 320 × 568, 390 × 844, 844 × 390 and 1280 × 800.
- The [other editor tests](../../guide/program-tests.md) check menu focus, removal, Undo, the empty program and the required status.
