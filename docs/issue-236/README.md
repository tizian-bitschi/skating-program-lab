# Select a spin level in the catalog

Issue #236 covers correction B, task T02 of #234 (US-05 and US-18).
Related work includes #208 (US-09–13, US-19 and US-45–46), #213, #216 and #230.
Issue #237 covers the names on the training sheet and in the text file.

## Adult Bronze at 390 × 844

[Before the change](before.png) · [After the change](../guide/images/sit-spins.png) · [Instructions](../guide/program.md#edit-the-plan)

The [catalog test](../../web/tests/catalog-entry.spec.ts)
`Winter offers each Bronze sit spin level directly and replaces only the selected spin`
failed on 8908fb6. The search for SSp gave four rows. The test required two.
After the change, each variant had two buttons. One tap added the selected level.
The first check for the accessible description failed because the description was empty.
The test passed after the buttons supplied the level and the table value.

The test used 1Lz, SSp1 and ChSq1. The total decreased from 5.70 to 5.40 BV after replacement with SSpB.
The second entry kept its identity, position and required setting. The test also checked focus after cancellation.
See the [table values](../../tests/fixtures/isu-2786-2026-06-02-source-values.tsv).

## Display checks

In the same file, `all four catalog groups fit in three languages` passed in German, English and Russian.
The test checked 320 × 568, 390 × 844, 844 × 390 and 1280 × 800.
It checked the labels, keyboard focus, touch targets of at least 44 × 44 pixels and Back.
Playwright saved the images as `spin-<language>-<width>.png` in the test output directory.
