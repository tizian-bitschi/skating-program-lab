# Step tracing checks for [#245](https://github.com/tizian-bitschi/skating-program-lab/issues/245)

Correction I in [#234](https://github.com/tizian-bitschi/skating-program-lab/issues/234) covers US-16 and US-17.
Use the [test index](guide/program-tests.md#step-patterns) for the names of the [Playwright tests](../web/tests/tracing.spec.ts).

| Story | Before | Result with the change |
| --- | --- | --- |
| US-16 | The check for both 16-step passes found no arrow above the start dot. See the [original card](guide/images/tracing-before-245.png). | The arrow points up on both passes and in both SVG files. See the [new card](guide/images/pattern.png) and the [full tracing](guide/images/steps-full.png). |
| US-17 | At 390 × 844, the SVG height was 430 px. The four-step check required more than 490 px. At 320 × 780, the height was less than 330 px. | The height increased to 504 px and [343 px](guide/images/practice-320.png), respectively. The horizontal and vertical scales are equal. |

The test for opposite lobes detected a reversed Three Turn or Bracket in the SVG.
The long pattern test kept the marks next to the correct rows.
It showed the last glide and Rocker in [portrait](guide/images/steps-long-end.png) and [landscape](guide/images/steps-long-landscape-end.png).
These checks protect existing behavior.

The web build passed. All 36 tests in the four files passed with the local service and one worker.
Run these commands in the web directory.

```sh
npm run build
npm test -- tests/tracing.spec.ts tests/steps.spec.ts tests/practice.spec.ts tests/start.spec.ts --workers=1
```
