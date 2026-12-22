# Tests for suggestions

[Feature inventory](coverage.md) · [Find and compare programs](suggestions.md)

Use the test title to find the case in the linked file. Titles with variables cover several screen widths or edits.
Browser tests use the local service unless the row describes a simulated response.

## [Calculate programs](suggestions.md#start-a-calculation)

| Expected result | Test |
| --- | --- |
| Start without required elements or keep two required copies of the same jump. Each required copy survives adoption. | [`both planning paths preserve required occurrences and search ownership at ${width}px`](../../web/tests/panels.spec.ts) |
| Calculation starts on request. The adopted Bronze program still has 10.30 BV after a fresh assessment. | [`explicit proof adopts a freshly assessed program and preserves retained identity`](../../web/tests/search.spec.ts) |
| The calculation can use each built-in category and a separately registered profile. | [`proved adoption uses the six real profiles and an independently registered policy`](../../web/tests/search.spec.ts) |
| With two Flips and two Loops, the same-direction preference gives three compositions. Mixed directions permit five at the same maximum. Check the difference from Winter and the required entries after adoption. | [`Bronze mixed directions add two compositions at the same maximum`](../../web/tests/product-behavior.spec.ts) |
| Results contain all expected whole-element compositions without duplicate deliveries. Each required occurrence keeps its identity. | [`every_finite_optimum_has_full_identity_provenance_and_replayable_deltas`](../../service/tests/search.rs) |

## Search settings

| Expected result | Test |
| --- | --- |
| A full Bronze program gives one suggestion without filters. **Improve program** releases all elements. **Complete program** keeps them. | [`improve releases a full program and complete keeps it`](../../web/tests/simple-flows.spec.ts) |
| Lutz is off and 1Lz is required. The reason and the disabled button are visible on entry. When you clear 1Lz, the row stays, calculation is available and no search starts. | [`a personal conflict and the disabled calculation are visible on entry at ${width} x ${height}`](../../web/tests/narrow-status.spec.ts) |
| Three required 1T show **Extra jump · 3 · 1T** and the rows 1, 2 and 3 in each language. When you clear one row, calculation is available. | [`a jump repetition shows its rows with the disabled calculation until one row is free`](../../web/tests/narrow-status.spec.ts) |
| With one, two or three conflicts, the row with the focus is above the panel in each language. | [`more reasons do not cover the row with the focus at ${width} x ${height}`](../../web/tests/narrow-status.spec.ts) |
| After a calculation, turn Lutz off. At 844 × 390, the outdated results and the search settings show the reason with the disabled button. | [`outdated results and the search settings show the reason for the disabled calculation`](../../web/tests/narrow-status.spec.ts) |
| With six conflicts at 320 × 568, each reason and the button are in the same scroll area. | [`all reasons of a long conflict list stay in the scroll area of the page`](../../web/tests/narrow-status.spec.ts) |
| With six elements at 390 px and 320 px, the calculation button is in view on entry. At the end of the page it does not cover the last element. | [`the calculation button is visible on entry with a long program`](../../web/tests/daily-use.spec.ts) |
| During collection, **Cancel calculation** and **Pause collection** have the same height and are in one row in each language. | [`the two calculation commands are side by side in the results`](../../web/tests/daily-use.spec.ts) |
| Each control opens its destination. Back restores focus. | [`each search setting opens its control and Back restores the caller`](../../web/tests/restrictions.spec.ts) |
| The six summaries agree with the [Adult announcement](../rules/isu-adult-2026-27.md) and [Senior Rule 612](../rules/isu-senior-2026-27.md). | [`six category summaries give the season and the jump, spin and sequence requirements`](../../web/tests/restrictions.spec.ts) |
| The Gold example keeps the two solo jumps. The source opens at the correct address. The test intercepts the external request. | [`named limits and exact exclusions preserve required connections and undo`](../../web/tests/restrictions.spec.ts) |

## Conflict recovery

| Expected result | Browser test |
| --- | --- |
| The [Adult rules](../rules/isu-adult-2026-27.md) count two solo toe loops and one in a connection as three. All search paths use the current check when all entries are required. Release the connection to keep both solo jumps. | [`all search paths count the toe loop inside a required connection`](../../web/tests/ability.spec.ts) |
| With an interchangeable Lutz, the affected positions are 1, 3 and 4. | [`the required subset counts three toe loops without the optional Lutz`](../../web/tests/adoption.spec.ts) |
| The [Senior rules](../rules/isu-senior-2026-27.md) do not apply the Adult limit to three single toe loops. | [`Senior singles do not trigger the Adult repetition check`](../../web/tests/adoption.spec.ts) |
| A delayed response for two jumps cannot remove the warning for three jumps. | [`a late subset check cannot clear a restored conflict`](../../web/tests/adoption.spec.ts) |
| In Silver and Masters, a [called Waltz](../specs/waltz-planning.md) and two single Axels count as three occurrences. Both checks show all three positions. | [`called Waltz shares the Axel repetition in ${category} for ${codes}`](../../web/tests/adoption.spec.ts) |
| The Bronze check ignores three `W` entries. | [`Bronze ignores standalone Waltz jumps for repetitions`](../../web/tests/adoption.spec.ts) |
| After a simulated failure, retry the check and keep the confirmed programs. | [`retry a failed subset check with a completed search`](../../web/tests/adoption.spec.ts) |
| After a simulated connection failure, retry the check or start a calculation. | [`retry a failed subset check or start normal service validation`](../../web/tests/adoption.spec.ts) |
| If the response gives no cause, check both links. The three requirements stay selected. | [`infeasibility without diagnostics offers review and keeps the requirements`](../../web/tests/suggestion-behavior.spec.ts) |

## Release and undo

| Expected result | Browser test |
| --- | --- |
| After a comparison, the repeated toe loop stays visible after a visit to Ability. Back returns to the previous panel. Release does not start a search. | [`Suggestions shows the conflict after a comparison and a visit to Ability`](../../web/tests/suggestion-behavior.spec.ts) |
| In the [Bronze example](suggestions.md#release-one-occurrence), three entries minus one release leave two required IDs. Only an explicit calculation sends them. Undo and reload restore all three entries with the first two required. | [`release one Bronze toe loop in Suggestions (reordered: ${reorder})`](../../web/tests/adoption.spec.ts) |
| With 1F and only Flip and Loop available, **Go to suggestions** sends no search request. **Calculate suggestions** starts one search at 10.30 BV. | [`Go to suggestions opens conditions without starting a calculation for a populated program`](../../web/tests/suggestion-behavior.spec.ts) |
| The assessment stays available after release. The localized controls identify the position and code. | [`release keeps the draft assessment at ${width}px in ${locale}`](../../web/tests/adoption.spec.ts) |
| A row has one check box. A reload keeps the selection. | [`optional suggestions keep one checkbox after release and reload`](../../web/tests/adoption.spec.ts) |
| When you open a saved version, the entry stays optional. **Undo** and **Redo** are unavailable. | [`opening a saved optional entry clears program history`](../../web/tests/library.spec.ts) |
| Release applies to the complete `1Lz+1T` connection. Undo after a move restores its requirement at the new position. | [`Suggestions releases a whole connection and follows its ID after a move`](../../web/tests/ability.spec.ts) |

## [Proof and collection](suggestions.md#read-the-calculation-status)

| Expected result | Test |
| --- | --- |
| Back opens the settings. Forward opens the results without a new calculation. | [`Bronze filters keep the eight confirmed suggestions at 10.70 without substitution`](../../web/tests/connection-filters.spec.ts) |
| With only Lutz disabled, check each of the [eight compositions](suggestions.md#example-with-eight-bronze-programs). Count each jump in the combination. Check 2.40 for jumps, 4.80 for spins and 3.50 for choreography. | [`Bronze without Lutz compares eight layouts by name at ${width}px`](../../web/tests/comparison.spec.ts) |
| Cancel before the service starts or during the maximum proof for Senior Men. No maximum appears. A late reply after a limit change cannot restore the old suggestions. | [`a late Silver collection update cannot restore obsolete suggestions`](../../web/tests/search.spec.ts), [`cancel before proof does not start collection or publish a maximum`](../../web/tests/search.spec.ts), [`cancel a running Senior proof through the service before any result`](../../web/tests/search.spec.ts) |
| During proof, cancellation ends the calculation. The service rejects pause and continue. | [`collection_controls_reject_proof_and_wrong_receipt_action`](../../service/tests/search.rs) |
| The confirmed count stops during a pause. It increases after continuation in the same session. | [`pause_continue_and_cancel_reach_the_same_collecting_owner`](../../service/tests/search.rs) |
| Check the partial count and the pending pause. On a phone, open **Program** and check **Paused** under **Suggestions**. Compare, adopt and undo while paused. Retry interrupted controls. After cancellation, a confirmed program still passes assessment. | [`real collection pauses, continues, compares and adopts without losing focus`](../../web/tests/search.spec.ts) |
| A rejected command ends the unavailable control. A confirmed program can still be adopted. The test simulates the collection phase and rejection with real Bronze results. | [`a rejected command keeps the confirmed program and permits a fresh calculation`](../../web/tests/suggestion-behavior.spec.ts) |

## [Cards and comparison](suggestions.md#compare-the-alternatives)

| Expected result | Test |
| --- | --- |
| Each of the eight suggestions has one expansion control. A tap or a key changes it one time. | [`each suggestion has one expansion control with one keyboard stop`](../../web/tests/undo-and-expansion.spec.ts) |
| Tap both Bronze suggestions with 1F+1Lo. The last action stays above the comparison button without a scroll by the skater. One more tap opens that suggestion. | [`the second selection keeps the last action clear at ${width}px`](../../web/tests/selection.spec.ts) |
| Include the current program first. A visible action stays above the comparison button. | [`the current program in the comparison keeps the last action clear at ${width}px`](../../web/tests/selection.spec.ts) |
| The first selection shows a disabled button. The second enables it. The last suggestion stays in view above the button. | [`selection leaves the last suggestion accessible above navigation`](../../web/tests/selection.spec.ts) |
| With only Lutz off, compare one suggestion with the current Bronze program. Only `ChSq1` is common. Check 3.50 BV and a change of +7.20 BV. | [`one Bronze suggestion compares with the selected current program`](../../web/tests/comparison.spec.ts) |
| Removing a Flip from the editor still permits a suggested solo Flip. The card gives the correct BV and origin for each element. Adoption from a closed comparison summary keeps the chosen order. A new complete check gives 10.30 BV. | [`a compared program preserves element values and requirements through adoption`](../../web/tests/suggestion-behavior.spec.ts) |
| After the service confirms eight suggestions, delay delivery of the last six. Check the partial filter count in three languages. Check the final count after delivery. | [`Bronze filter count stays provisional until all confirmed suggestions arrive`](../../web/tests/results-ux.spec.ts) |
| Filter the eight Bronze suggestions by `1F+1Lo`. Check the two suggestion numbers, seven codes per summary and the combination in each open list. Check three languages and four screen sizes. | [`compact Bronze summaries keep both matching suggestion numbers`](../../web/tests/results-ux.spec.ts) |
| With only Lutz off, check all codes and repeated elements before you open [all eight programs at 10.70 BV](suggestions.md#example-with-eight-bronze-programs). Compare the Salchow and toe loop by name in three languages. Filter, compare three programs, adopt and undo. | [`Bronze without Lutz compares eight layouts by name at ${width}px`](../../web/tests/comparison.spec.ts) |
| With Lutz off, expand the first selected Bronze program. The complete German Flip name must fit inside the row and screen. | [`German Flip fits the first expanded Bronze comparison program`](../../web/tests/comparison.spec.ts) |
| The list and comparison show complete names, codes and values in three languages. The controls have a minimum size of 44 × 44 CSS pixels. A sequence shows the direct step into the Axel. | [`real comparison differences, exclusions and localized focus at ${width}px`](../../web/tests/comparison.spec.ts) |
| Expand and close both suggestions. Each list shows its different jump once at 0.40 BV. Check the [comparison images](../evidence/242/README.md). | [`Bronze comparison shows each difference once at ${width}px`](../../web/tests/comparison.spec.ts) |
| The full list shows both solo Flips. Only the second Flip has a label. | [`Bronze comparison marks only the extra solo Flip`](../../web/tests/comparison.spec.ts) |
| Select the current program to include Winter at 5.70 BV. | [`Winter joins a Bronze comparison only on request`](../../web/tests/comparison.spec.ts) |
| Common content uses the smallest shared occurrence count. Permutations match. The summary shows differences in credit separately. Reversed connections differ. The test supplies synthetic programs. | [`whole-element multiplicity, compound order and uncapped selection`](../../web/tests/comparison-identity.spec.ts) |
| In Silver, select programs 1 and 21. Filter by `3A`. Compare both hidden programs. Remove 21 and reset the filter. Check the focus, page numbers and selection. | [`Silver keeps selections 1 and 21 when a filter hides both`](../../web/tests/comparison.spec.ts) |
| Select programs 1 to 21. Check focus on the available arrow at each end of the comparison. After you remove program 21, the comparison shows all 20 remaining programs. | [`comparison returns to page one after deselecting program 21`](../../web/tests/comparison.spec.ts) |
| A comparison keeps selections across pages and panel changes. Return restores the page, focus and reading position. | [`phone comparison returns to the selected result page and reading position`](../../web/tests/comparison.spec.ts) |
| One page contains up to 20 program rows. After more programs arrive, the first selection remains. The page field opens the last page. The test supplies 10,000 synthetic results. | [`synthetic 10000 HTTP records append without moving focus or losing selection`](../../web/tests/large-results.spec.ts) |

## [Exclusion and recalculation](suggestions.md#exclude-a-connection-and-calculate-again)

| Expected result | Test |
| --- | --- |
| Exclude a sequence from the list. The old results cannot change the exclusions. Add a pair in **Exclusions**. After an explicit update, neither connection appears on any page. The solo and longer combination remain available. | [`block outdated cards and refresh the Silver search after two exclusions`](../../web/tests/suggestion-exclusions.spec.ts) |
| An exclusion from comparison keeps both occurrences. Undo keeps later edits. | [`comparison exclusion preserves both occurrences and undo keeps later edits`](../../web/tests/suggestion-exclusions.spec.ts) |
| An exclusion stops the old calculation. A late reply cannot restore its results as current. | [`direct exclusions reject a delayed real collection response and dispose the obsolete session`](../../web/tests/suggestion-exclusions.spec.ts) |
| Language and order changes keep the result current. An ability change prevents adoption. | [`explicit proof adopts a freshly assessed program and preserves retained identity`](../../web/tests/search.spec.ts) |
| Removing an interchangeable entry keeps adoption available. Changing the category disables adoption and marks the maximum as outdated. | [`a compared program preserves element values and requirements through adoption`](../../web/tests/suggestion-behavior.spec.ts) |
| A change to required occurrences prevents adoption by touch and keyboard. Recalculation uses the revised requirements. | [`releasing and adding requirements invalidates adoption and submits the new occurrences`](../../web/tests/adoption.spec.ts) |
| Changing the rotation preference makes the old suggestions outdated. | [`Bronze mixed directions add two compositions at the same maximum`](../../web/tests/product-behavior.spec.ts) |

## [Adoption and undo](suggestions.md#use-a-program-and-undo-the-change)

| Expected result | Test |
| --- | --- |
| Undo of the first adoption makes only redo available. The message is correct in each language. | [`undo of the first adoption leaves only redo`](../../web/tests/undo-and-expansion.spec.ts) |
| With an earlier Lutz change, undo and redo are available. Redo restores the program at 10.70 BV. | [`after a Lutz change, undo of an adoption leaves undo and redo`](../../web/tests/undo-and-expansion.spec.ts) |
| The arrow only opens details. In English, German and Russian, undo restores the empty editor. Redo restores all entries. Back returns to suggestions. | [`${locale} labels, touch targets and keyboard focus at ${width}px`](../../web/tests/adoption.spec.ts) |
| The two required Bronze toe loops keep their IDs. Both undo buttons and the keyboard restore 0.40, 0.40 and 0.00. Redo restores 10.80. A new edit clears redo. | [`undo and reload recover two required toe loops and one optional toe loop`](../../web/tests/adoption.spec.ts) |
| The adopted Bronze program keeps 1Lz and SSp1. The check confirms compliance. | [`adoption keeps the two required Bronze entries and checks the result`](../../web/tests/adoption.spec.ts) |
| Each adoption starts a new complete assessment, even if the program stays the same. | [`adopting an identical complete program requests a fresh assessment`](../../web/tests/adoption.spec.ts) |
| Adoption replaces interchangeable entries. Undo restores the previous draft or the previous adopted program, including duplicate requirements. | [`adopt A then B and undo preserves duplicate required occurrences at ${width}px`](../../web/tests/adoption.spec.ts) |
| An edit to the program or a restriction removes the **Undo adoption** button and its message. | [`adoption undo cannot overwrite a later ${edit} edit`](../../web/tests/adoption.spec.ts) |
| Storage preserves the edited program after adoption and undo. Reload restores the plan without restarting the search. | [`${path} continuation journey at ${width}px`](../../web/tests/continuation.spec.ts) |

## [Recovery](suggestions.md#recover-from-a-problem)

| Expected result | Test |
| --- | --- |
| The result gives the reasons and positions without internal rule IDs. Three required Bronze spins give no solution and no maximum. Release two requirements to obtain a compliant program. | [`three required Bronze spins have no solution until the duplicate requirements are released`](../../web/tests/suggestion-behavior.spec.ts) |
| After a reload, all three languages identify the required connection and explain the rotation preference. Allow mixed directions to recover. | [`a rotation conflict identifies the required connection and permits correction`](../../web/tests/suggestion-behavior.spec.ts) |
| The service distinguishes an invalid requirement from a proved absence of solutions. | [`invalid_inputs_keep_correlation_and_are_distinct_from_infeasibility`](../../service/tests/search.rs) |
| Busy service, unsupported profile, unavailable service and verification failure have separate messages. Simulated failures preserve the plan. A real calculation then succeeds. | [`service errors explain why a new calculation is necessary and preserve the plan`](../../web/tests/suggestion-behavior.spec.ts) |
| Capacity limits reject new work while all owners are busy. | [`capacity_and_busy_owner_lease_are_enforced_without_a_solver_deadline`](../../service/tests/search.rs) |
| A dropped reply during proof can be retried without a second calculation. Reload removes the maximum. | [`proof disconnection reconnects the page-held identity without another calculation`](../../web/tests/search.spec.ts) |
| Loss of a session preserves confirmed results. Further collection needs a new calculation. | [`lost accepted creation retries its capability and expired sessions require explicit calculation`](../../web/tests/search.spec.ts) |
| Contact during a pause renews the session. Inactivity releases capacity. The service test uses a shorter expiry interval. | [`paused_heartbeat_renews_the_lease_and_expiry_releases_the_owner`](../../service/tests/search.rs) |

## Result controls

| Expected result | Test |
| --- | --- |
| In Bronze, disable only Lutz. Hide combinations to get zero matches. Reset to restore all eight results and the selection without a new search. | [`Bronze filters keep the eight confirmed suggestions at 10.70 without substitution`](../../web/tests/connection-filters.spec.ts) |
| In Silver, permit only single Axels and single Loops as listed jumps. Check all 24 layouts, their identities and the maximum of 10.70 BV for all four filter settings. | [`Silver separates combinations and sequences in the received list`](../../web/tests/connection-filters.spec.ts) |
| Enter 1F, 1F and 1T. **Closest to my program** changes only the order of the eight Bronze suggestions. The numbers, the selection and 10.70 BV stay. No search starts. | [`sorting by similarity keeps every suggestion, its number and its selection`](../../web/tests/sorting.spec.ts) |
| After a change of a required entry, a new calculation keeps **Closest to my program**. | [`a new calculation keeps the sort order`](../../web/tests/sorting.spec.ts) |
| **No jump combinations** in Bronze gives 0 of 8, an explanation and a reset in each language. | [`zero matches show the scope and the reset in each language`](../../web/tests/sorting.spec.ts) |
| In Bronze, the filter examples are Lz, 1T and SSp1. In Gold, they are Lz, 1A and CCoSp1. | [`the filter examples are available in the category`](../../web/tests/sorting.spec.ts) |
| The rotation preference names its scope. The count is **Suggestions found**. The text explains the jump order. | [`count, rotation scope and jump order have clear names in each language`](../../web/tests/sorting.spec.ts) |
| Enter 1Lo, 1F, 1Lo in Silver. Release all three entries. Select Bronze and disable Lutz. The program with 1F+1T keeps all three solo jumps. The programs with 1Lo+1Lo keep only the solo Flip. Remove all three entries. The eight programs stay in the list. **Sort** shows **By number**. **Closest to my program** is disabled. The filter count disappears. | [`similarity counts both solo Loops in either order`](../../web/tests/connection-filters.spec.ts) |
| The total stays visible in three languages. A filter reset keeps the selection and calculation. An empty program has no BV difference. | [`localized totals and filter reset keep the selected program`](../../web/tests/results-ux.spec.ts) |
| Filters respect jump types, spin codes and connections. Two suggestions exclude the current program until you select it. Then check the three common elements and the change in BV. | [`Bronze shortlist shows the different whole jumps before adoption`](../../web/tests/results-ux.spec.ts) |
| A filter keeps the original numbers and the selection across pages. | [`filter includes jump parts across pages and preserves program numbers and selection`](../../web/tests/results-ux.spec.ts) |
| A new search immediately removes the previous failure message. | [`restart clears an infeasible verdict while the next identity request is pending`](../../web/tests/results-ux.spec.ts) |
| Back closes a comparison. Forward opens the same selection. | [`phone Back closes comparison before leaving suggestions and Forward restores it`](../../web/tests/workspace-ux.spec.ts) |
| One warning applies to outdated programs. An update shows its status before the response arrives. | [`stale suggestions show one warning and acknowledge an update before it returns`](../../web/tests/results-ux.spec.ts) |
| Saving a variant keeps the open program and permits a later switch to the copy. | [`a saved suggestion leaves the current draft unchanged and training exports the original order`](../../web/tests/app-workflow.spec.ts) |
