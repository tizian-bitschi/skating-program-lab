# W12 · Repeated pages in the sources (#262)

#247 W12, US-23. See the N05 image in #262.

## Browser checks

| ID | Initial state | Test | Result at 7a3a393 |
| --- | --- | --- | --- |
| W12 | Bronze sources in German, English and Russian | [`Bronze separates the application assumption, repetition limit and credit in ${locale}`](../../../web/tests/source-links.spec.ts) | Failed. Page 11 occurred four times. |
| W12 | Bronze sources from **Suggestions** | [`original source edition link preserves exact reference`](../../../web/tests/source-links.spec.ts) | Failed. Page 11 occurred four times. |
| W12 | Three pages in two documents and two editions | [`a repeated page keeps all topics but stays apart from other documents and editions`](../../../web/tests/source-links.spec.ts) | Failed. Page 11 occurred again for each topic. |
| W12 | Page 1 and page 11 | [`one edition keeps page 1 and page 11 in either order without duplicates`](../../../web/tests/source-links.spec.ts) | Failed. Both pages were on one line. |
| W12 | Six categories | [`each category cites the applicable editions and locations without deductions`](../../../web/tests/source-links.spec.ts) | Failed. The pages were on one line. |
| W12 | Third 1T in Bronze | [`Bronze separates the application assumption, repetition limit and credit in ${locale}`](../../../web/tests/source-links.spec.ts) | Control part. The finding still links page 11 and Rule 612. |

All tests pass with the correction. The document links are unchanged.

## Screenshots

The images use German. The sizes are 320 × 568, 390 × 844, 844 × 390 and 1280 × 900.

| View | Images |
| --- | --- |
| Sources for Adult Bronze | 320 px [before](before/bronze-320.png), [after](after/bronze-320.png) · 390 px [before](before/bronze-390.png), [after](after/bronze-390.png) · 844 px [before](before/bronze-844.png), [after](after/bronze-844.png) · 1280 px [before](before/bronze-1280.png), [after](after/bronze-1280.png) |
| Sources for Senior Women | 320 px [before](before/senior-320.png), [after](after/senior-320.png) · 390 px [before](before/senior-390.png), [after](after/senior-390.png) · 844 px [before](before/senior-844.png), [after](after/senior-844.png) · 1280 px [before](before/senior-1280.png), [after](after/senior-1280.png) |

## Differences from the previous layout

- Each page or rule starts on a new line. Its topics follow on the same line.
