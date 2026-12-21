# Suggestion comparison (#169)

In [**Suggestions**](guide/suggestions.md#compare-the-alternatives), select at least two participants.
To compare one suggestion with a nonempty program, select **Compare my program**.
The app shows up to 20 programs per page. Selections stay active across pages and filters.
When you return to the results, the app restores the page, selection, reading position and focus.

The comparison shows **Differences** first. Expand **Common elements** to see the shared codes once.
For each whole element, the lowest count across the participants gives the common count.
The comparison ignores whole-element order. It keeps jump order and direct-step assumptions inside connections.
For repeated elements, it compares the first occurrence in each program, then the second.
**Different credit** identifies a change in credited value for a common occurrence.
There is no client-side jump grammar or scoring calculation.

The shared result-element renderer emits the same whole-connection exclusion as
cards. The workspace keeps every matching program occurrence, offers undo and
invalidates the old search. You can read an open comparison.
You cannot adopt or copy a program or exclude another connection from outdated results.
Select **Calculate suggestions** to start a new calculation.

## Acceptance evidence

`web/tests/comparison.spec.ts` exercises the real Adult Silver service: selection
across pages, differences and expanded identical content, sequence exclusion,
undo, disabled actions for outdated suggestions, explicit update, panel switches and phone return.
The existing duplicate-occurrence exclusion test now invokes the action from
comparison and checks both entries before undo and after later edits.
The large-result regression retains live-append focus and selection checks.

`comparison-identity.spec.ts` is explicitly synthetic presentation evidence. It
supplies permutations that the optimizer normally deduplicates, checks whole
element multiplicity and internal compound order, and selects 24 programs across
pages. It makes no optimization or scoring claim.

Screenshots cover 1280×800, 390×844 and 320×844 in English, German and Russian,
including expanded long sequence names and keyboard focus. Browser assertions
check horizontal overflow, target size and bottom-navigation clearance. This
does not establish screen-reader conformance or a sport-rule audit.

Representative evidence: [desktop](evidence/169/comparison-1280-en.png),
[phone](evidence/169/comparison-390-de.png),
[narrow Russian](evidence/169/comparison-320-ru.png),
[long German connection](evidence/169/connection-390-de.png),
[narrow Russian connection and focus](evidence/169/connection-320-ru.png).
The previous repeated full-program comparison is shown in
[the earlier comparison evidence](evidence/167/comparison-1280.png).

This supersedes the old full-content comparison presentation in C2 acceptance;
the service identity, lifecycle and exact-exclusion contracts remain unchanged.
