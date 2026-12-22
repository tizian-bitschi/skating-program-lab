# Planning areas (#165)

Select **Program planner** on the [start page](guide/README.md#choose-a-task).
The planner opens [**My programs**](guide/program-library.md). Open or create a program there.
The open program has three areas and shows one at a time. Below 1100 CSS pixels, the three buttons are at the bottom.
On wider screens, the buttons are on the left.

- In [**Program**](guide/program.md), enter elements in skating order. The editor checks each change automatically.
- In [**Ability**](guide/program.md#adjust-ability), set personal limits, the rotation preference and exact connection exclusions.
- In [**Suggestions**](guide/suggestions.md), check the conditions and select **Calculate suggestions** to start a search.

**Go to suggestions** in **Program** opens the search conditions without a calculation.
Each manual addition is required by default. Clear **Keep for suggestions** to release one occurrence.
Duplicate occurrences have separate IDs. The service receives each required occurrence.
[Adoption](c2-adoption.md) opens **Program** and preserves the required occurrences.
The other entries are interchangeable. One undo operation restores the previous program.

A change of area keeps the reading position, search, filters and comparison selection.
A reload restores the [saved inputs](c2-workspace.md). The user must start a new search to get results.

## Historical acceptance checks for #165

The primary seam is Playwright against both existing native local services.
`web/tests/panels.spec.ts` exercises the two entry paths at 1280×800, 390×844
and 320×844 with Adult Silver: single jumps; USp Basic, SSp1, CSp Basic and
CCoSp1; other spins off; ChSq enabled; W and ChSp off; mixed directions off.
It checks actual suggestions, two required Loop occurrences with separate IDs,
release/require, unchanged service submissions and identity-preserving adoption.
No historical total-result count is assumed.

The same tests check comparison selection, pagination and phone reading-position
restoration, navigation target sizes, bottom-focus clearance and no horizontal
overflow. Another real-service test holds a search-creation response while
switching all four panels, then confirms the original owner produces results
without an extra creation or disposal. Manual search text survives navigation.
Representative ability, program and suggestion screenshots accompany these
checks. Existing layout, repertoire, exact-exclusion, lifecycle/race, large-result
and workspace regressions cover translations, policies and storage recovery.

Run `npm run build --prefix web` followed by
`npx --prefix web playwright test --config web/playwright.config.ts --workers=1`.
Set `C2_TEST_PORT` and `C2_FIXTURE_PORT` to free local ports when needed.
This evidence does not establish screen-reader conformance or a sport-rule audit.

Screenshot evidence: [desktop program areas](evidence/165/required-1280.png),
[phone entry paths](evidence/165/ability-390.png),
[320px required occurrences and navigation](evidence/165/required-320.png).

Verification on 2026-11-13: TypeScript/Vite build passed; the full browser
regression passed 41/41. After correcting comparison-value wrapping, all four
panel tests passed again and their screenshots were refreshed. The initial
entry-path test failed on the previous UI because its discovery action was
absent. Windows sandbox restrictions required running build and browser checks
outside the sandbox.
