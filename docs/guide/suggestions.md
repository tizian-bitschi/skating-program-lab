# Find and compare programs

[User guide](README.md) · [Manual entry](program.md) · [Category rules](categories.md) · [Feature tests](suggestion-tests.md)

The calculation finds the highest credited base value (BV) for the selected category and your restrictions.
All confirmed suggestions have this BV. The suggestion number gives the order of delivery.
It does not indicate difficulty, execution quality or a preference between programs.

## Check the search settings

In **Program**, select **Go to suggestions**. The app opens **Suggestions** without a calculation.
Select **Results** to open the last calculation again. Select a row with an arrow to check a setting.
Select **Rules and sources** to check the [category requirements](categories.md).
Select **Change category** to open the [category list](categories.md#read-the-rules-of-a-category).
Use the browser Back button to return to **Suggestions**.

- **Ability** shows **All permitted elements** until you set a lower limit.
  Select a named limit to go to its control.
- Select [**Combinations and sequences · same direction**](../evidence/259/after/conditions-390.png) to change the rotation preference. The button shows the current preference. It applies only to connections.
- In a required connection, the jump order stays the same. Whole elements can change position.
- **Exclusions** shows the number of excluded connections. Select a connection to find **Restore connection**.
- If a list has more than two limits or exclusions, select the count to see all names.
- An empty program has no list of required entries. For a program with entries, use the [check boxes](#check-the-required-entries).

For example, select **Adult Gold**. Set **Toe loop** to **Single**.
Exclude `1Lz+1Lo`. The two solo jumps stay available.
Add `1F+1Lo` to **Program**. Keep the connection for suggestions.
Check the [settings and required connection](../evidence/237/restrictions.png).
A lower limit keeps the whole connection in your program.
If a required entry exceeds a limit, the [warning](../evidence/237/required-loop.png) shows its position, code and reason.
The calculation stays disabled until you correct the limit or clear **Keep for suggestions** for that entry.
The same procedure applies to a conflict with the rotation preference.
Changes do not start a calculation.

## Start a calculation

1. Select the category. Check your limits in **Ability**.
2. To keep specific elements, add them in **Program**. Select the applicable row. Check **Keep for suggestions** for each occurrence to keep.
3. To let the search choose all elements, clear all the **Keep for suggestions** boxes or start with an empty program.
4. In **Suggestions**, select **Calculate suggestions**. Use the same button to repeat a search after a change.
   The button stays [above the navigation](images/calculate.png) while you scroll through the elements.

The [Results view](../evidence/259/after/results-390.png) opens when you start the calculation.
Select **Back to search settings** or use the browser Back button to return to the settings.
Select **Results** or use Forward to return to the same calculation.
These actions keep your filter and selection. They do not start a calculation.
After a change in **Ability**, open **Suggestions**. If you see results, select **Back to search settings**.
If required jumps repeat too often, **Suggestions** shows the conflict.
The conflicts stay at the bottom of the screen with the disabled **Calculate suggestions** button, also when you scroll.
On a narrow screen, they are above the navigation.
If the list of conflicts is too high for the screen, scroll to the end of the page to read it.
For example, disable Lutz with a required 1Lz. The [reason and the button](../evidence/257/after/blocked-390.png) are visible immediately.
Clear the check box of 1Lz. The row stays and you can calculate. The app does not start a search.
Use the browser Back button to return to the previous panel.
Each path uses your limits, rotation preference, exclusions and required elements.

Each entry that you add manually is required by default. To keep two identical entries, require both.
The calculation can move required entries. It keeps the order of jumps inside each connection.
It can replace all interchangeable entries. Removing an entry from the editor does not exclude it from suggestions.

### Complete or improve the program

At the top of **Suggestions**, select a [goal](images/goals.png) for the calculation:

- **Complete program** keeps all elements and fills the unused places. This is the initial setting for new elements.
- **Improve program** permits the calculation to replace all elements.

If a program has no unused place, **Complete program** gives only this program. Select **Improve program** to find a higher BV.
To keep only some elements, use the check boxes below the two buttons. Then no goal is selected.

### Check the required entries

The app checks the required entries with the current category and personal limits.
If all entries are required, the app uses the current program check.
Otherwise, the service checks only the required entries.
The check also applies when you open **Suggestions** from **Program**.

The [Adult rules](../rules/isu-adult-2026-27.md) permit each listed jump twice.
For example, two solo `1T` entries and `1Lz+1T` give three toe loops.
If all three entries are required, the calculation cannot start.
Clear the check box for the connection or for one solo jump.
A missing element or a problem with an interchangeable entry does not prevent a calculation.

If the check fails, select **Retry check**.
You can also select **Calculate suggestions**. The service checks the request again.
If you return to current results, **Retry check** checks the required entries again.
You can still use the confirmed programs.

### Release one occurrence

1. In **Adult Bronze**, add three separate `1T` entries to an empty program.
2. Open **Suggestions**.
3. Select the third row, marked **Extra jump · 3 · 1T**. This clears its check box.
4. Make sure that only positions 1 and 2 have a check mark.
5. To keep the first two jumps, select **Calculate suggestions**.

[Three required toe loops before release](../evidence/247/after/repeated-390.png)

![Three toe loops with only the first two required](../evidence/237/requirements.png)

To require the third jump again, select its row again. With the keyboard, focus the check box and press Space.
The **Keep for suggestions** box shows the same setting in **Program** and **Suggestions**.
For a connection, this setting applies to all jumps in the connection together.
If you move an entry, its setting moves with it.

The draft keeps all three jumps and the same assessment.
A change to a requirement makes previous results outdated.
Start the calculation when you finish the changes.

If you release only the third jump, the search must keep the first two occurrences.
After you [use a suggestion](#use-a-program-and-undo-the-change), select **Undo** to restore the three jumps.
After you reload the page, the search can still replace the third jump.

### Example with a known result

Start with an empty Adult Bronze program and the default settings.

1. In **Ability**, set **Toe loop**, **Salchow**, **Lutz** and **Waltz jump** to **Off**.
2. In **Program**, add `CCSp1`.
3. Add `CLSp1`.
4. Add `ChSq1`.
5. Keep all three entries required.
6. In **Suggestions**, select **Calculate suggestions**.

The three required elements give 8.30 BV. Two single Flips and two single Loops add 2.00 BV.
The [browser example](../../web/tests/search.spec.ts) gives a maximum of **10.30 BV**.
The default setting permits three jump layouts.

| Jump elements | BV |
| --- | --- |
| `1F`, `1F`, `1Lo`, `1Lo` | 2.00 |
| `1F+1Lo`, `1F`, `1Lo` | 2.00 |
| `1Lo+1Lo`, `1F`, `1F` | 2.00 |

To reproduce the [five compositions in the service test](../../service/tests/search.rs),
enable mixed rotation directions under **Jumps** in **Ability**. Calculate again.
You can now combine both Flips and keep the two Loops separate.
You can also use `1Lo+1F` with one solo Flip and one solo Loop. The maximum stays at 10.30 BV.

## Read the calculation status

| Status | Meaning and available actions |
| --- | --- |
| **Proving the maximum…** | The service checks if a higher BV is possible. You can cancel the calculation. |
| **Maximum proved. Collecting alternatives…** | The maximum is final for these inputs. The service checks each program before it adds the program to the list. You can use the first confirmed program immediately. |
| **Collection paused.** | You can compare and use confirmed programs. Select **Continue collection** to resume the same calculation. |
| **All highest-value variants found.** | The confirmed count now gives the total number of optimal compositions. Different orders of the same whole elements count once. |
| **Calculation cancelled.** | Collection cannot resume. Any proved maximum and confirmed programs remain available on this page. The list can be incomplete. |

During collection, see the [partial count](../evidence/259/after/partial-390.png).
**Found so far** gives a partial count during collection, during a pause and after cancellation.
Only **All highest-value variants found.** gives a final total under **Suggestions found**.
The list keeps its suggestion numbers when you pause, continue or filter the results.

To stop collection temporarily, select **Pause collection** after proof.
On a phone, **Pause collection** is [beside **Cancel calculation**](images/calculation-commands.png).
See the [maximum and partial count during a pause](../evidence/259/after/partial-1280.png).
To end the calculation, select **Cancel calculation**. This action also works during a pause.
On a phone, the **Suggestions** button shows **Paused** during a pause. See the [paused search](../evidence/234/paused.png).
The pause symbol identifies **Pause collection**. The play symbol identifies **Continue collection**.
Wait for confirmation. A request message means that the service has yet to confirm the action.

The calculation has no fixed end time or limit on the total number of programs.
The browser keeps all received programs in memory. If the list grows too large, pause or cancel collection.

## Filter by connection type

1. After the calculation gives results, open [**Filters**](../evidence/259/after/filters-390.png).
2. Select **No jump combinations** to remove programs with a combination from the list.
3. To hide programs with a sequence, select **No jump sequences**. Adult Bronze does not permit sequences and omits this control.

Each filter operates independently. With both filters active, the list permits only solo jumps as jump elements.
Spins and choreography stay in the programs. The number beside **Filters** shows how many controls are active.

For example, disable only Lutz in Adult Bronze. Start with an empty program and the default rotation preference.
The eight programs at 10.70 BV each have a combination.
Select **No jump combinations**. The [empty list](../evidence/259/after/empty-390.png) shows **0 of 8 suggestions**.
The filters check only the suggestions found.
The app keeps the maximum. It does not calculate a different program.
Select **Reset filters** to see the eight programs again.
The app keeps your selection and moves the focus to **Filter by code**.

## Compare the alternatives

Read the maximum BV above the list. All confirmed programs have this BV.
Each row shows the suggestion number and all element codes in order.
A repeated element has one code for each occurrence.
Select [**Show all elements**](../evidence/261/after/closed-390.png) to see names, credited values, jump counts and connections.
The text and its arrow are one control. Select [**Hide elements**](../evidence/261/after/open-390.png) to close the list.
Read the jump class in the code, as in the [program editor](program.md#use-the-program-editor).
In the comparison, each value beside an element is its credited base value. The total has a separate label.
In [German](../evidence/234/current.png), **Basiswert** identifies the current total and **Differenz** gives the change.
In the [full list](../evidence/234/detail.png), look below the applicable code for **Jump combination** or **Jump sequence**.
You can adopt a program with the details closed.
The maximum applies to the full search. The difference is the maximum minus the BV of the named current program.
For example, **+2.00 BV vs. Winter (8.30 BV)** gives a maximum of 10.30 BV.
If the program is empty or its BV is unknown, the list and the comparison omit the difference.
**Retained** identifies a required occurrence.
If your program has entries, **Added** identifies each element that the calculation added.
For a sequence, check **Direct step into Axel assumed**.

The search field, **Filters** and **Sort** appear when the list has six or more suggestions.

Use **Filter by code** to find a code or part of a code.
Separate alternatives with commas. A program can match any one of these codes.
For example, `1Lo` also finds connections with this jump.
The filter checks all received programs. It keeps suggestion numbers and the selection.
Clear the field to see all programs. A new accepted calculation clears the code filter.

Expand [**Filters**](../evidence/259/after/filters-390.png) for more criteria.
To hide combinations or sequences, [filter by connection type](#filter-by-connection-type).
Under **Avoid jump**, enter a jump type or code. For example, `Lz, 1A` excludes all Lutz jumps and the single Axel.
Use **Spin code** for an exact code, for example `CCSp1`.
To sort the results, select an order under [**Sort**](../evidence/259/after/sorted-390.png):

- **By number** is the order of the calculation.
- **Closest to my program** sorts by the number of additions and removals.
  This number includes duplicates and ignores the order of whole elements.

Sorting does not start a calculation. The list keeps all suggestions, their numbers and your selection.
**Reset filters** and a new calculation do not change the sort order.
If you remove the last entry, the app uses **By number** again.
You cannot select **Closest to my program** with an empty program.
After a category change, the same element still counts as a match.
For a connection, the jump order and the direct step assumption must also agree.
The count does not measure difficulty.
These filters apply to received programs. They do not change the maximum.
When a filter is active, read the number of matches and the number of suggestions in the browser.
For example, disable only Lutz in Adult Bronze. Calculate suggestions with an empty program.
Enter `1F+1Lo` in **Filter by code**. The count shows **2 of 8 suggestions**.
The service can confirm more programs before the browser receives them.
**So far** identifies a partial filter count. It stays until the calculation is complete and all suggestions arrive.
For example, the service confirms eight suggestions. The browser has only two.
If both match, the [count](../evidence/234/pending-filter.png) shows **So far: 2 of 2 suggestions**.
If no program meets the conditions, the count starts with zero.
Use the cross in a search field to clear that field.
Select **Reset filters** (filter with a cross) to restore the full list. The sort order stays the same.
The calculation, proof and selection stay the same.

[Code filter](../evidence/234/overview.png) · [Suggestions](../evidence/259/after/results-390.png) · [Phone selection](../evidence/234/en-390.png)

1. Select the box beside a suggestion number.
   [**Compare (1)**](../evidence/234/one.png) shows the count. The button stays disabled until you select a second program.
   On a phone, the button stays above the navigation buttons when you scroll.
   If the comparison button covers an action that was visible, the view moves up. You can then use the [last action](../evidence/250/after/second-tap-390.png) immediately.
   If the details of a suggestion are higher than the screen, scroll to its action.
2. Select another program. To include your current program, select **Compare my program**.
   This box is available only if your program has entries.
3. To select more programs, use **Next programs**, **Previous programs** or the **Page** field.
4. With a filter or more than 20 results, find the selected numbers above the filters.
   Select **×** beside a number to remove that suggestion from the comparison.
   You can also remove a suggestion that the filter hides.
5. Select **Compare** when the count is two or more.
6. Read **Differences**. Each program shows the name, code and credited BV of each different element.
7. Expand **Common elements** to see the codes that all selected programs have in common.
8. Expand a program. The [full list](../evidence/234/bronze-full.png) replaces the short list for this program.
   **Difference** identifies each different element. **Different credit** identifies a change in the credited BV.
   You can copy or adopt a suggestion.
9. Select the program heading again to restore the short list.
10. Select **Back to results**. The app restores the page, the scroll position and keyboard focus on **Compare**.

For example, keep only `ChSq1` in Adult Bronze. Set only **Lutz** to **Off**.
Calculate the suggestions. Select one suggestion and **Compare my program**.
Select **Compare (2)**. In [this comparison](../evidence/234/current-comparison.png), only `ChSq1` is common to both programs.
**Change in BV** gives the difference between the maximum and your current BV (10.70 − 3.50 = 7.20).

For example, select suggestion 1 on page 1 and suggestion 21 on page 2.
To hide both programs in Adult Silver, enter `3A` in **Filter by code**.
You can still select **Compare (2)**.
To remove suggestion 21 from the selection, select **21 ×** above the filter.
Focus moves to **1 ×**. Select **Reset filters**.
Suggestion 1 stays selected. On page 2, the box for suggestion 21 is clear.
There is no fixed limit on the number of programs that you can select.
On a phone, long names and codes can use more than one line.
Read the credited BV on the right. For example, the Silver sequence `1Lz+1A+1A+SEQ` has a BV of 2.80.

The browser Back button also closes the comparison when you open it from the list.
Use Forward to open it again while the selection is available.

Each view shows up to 20 programs per page. You can select programs across pages.
If you use an arrow to go to the first or last page, focus moves to the opposite arrow.
Press **Enter** or the space bar to return to the previous page.
If you remove the only program on the last comparison page, the comparison shows the previous page.
New results do not move you to a different page. You can switch planning areas without losing the comparison.

The comparison counts whole elements. For example, program A has two solo `1Lo` entries.
Program B has one. One occurrence is common to both programs. The second appears under **Differences** for A.
A `1Lo` inside a connection does not count as a solo `1Lo`.
The comparison ignores the order of whole elements. It distinguishes jump order and sequence assumptions inside a connection.

**Common elements** gives the number of occurrences that all selected programs have in common.
If a common occurrence has different values, read **Different credit** for each program.
For repeated elements, compare the first occurrence in each program, then the second.

![Differences and common elements in selected programs](../evidence/234/compare.png)

[Phone comparison](images/phone-compare.png) · [Long connection on a narrow screen](../evidence/234/phone-sequence.png)

### Example with eight Bronze programs

1. Start with an empty Adult Bronze program and the default settings.
2. In **Ability**, set only **Lutz** to **Off**.
3. In **Suggestions**, select **Calculate suggestions**.
4. In **Filter by code**, enter `1F+1Lo`.
5. Select both programs.
6. Select **Compare (2)**.

![Bronze comparison with a Salchow or a toe loop](../evidence/234/bronze-comparison.png)

Six elements are common to both programs. The Salchow (`1S`) and toe loop (`1T`) each give 0.40 BV.
Expand both suggestions. Each list shows seven elements.
Only the Salchow or the toe loop has the **Difference** label.

![Full lists with a label for each different jump](../evidence/234/bronze-full.png)

To use the program with the toe loop, select its numbered adoption button.
To restore the empty program, select **Undo**.

The [Bronze rules](categories.md#jump-elements) permit four jump elements and one combination of two jumps.
Thus, you can use five listed jumps. Two Flips and two Loops give 4 × 0.50 BV.
The repetition limit permits no more of these jumps. A Salchow or toe loop adds 0.40 BV.
With the default direction, the second jump in the combination must be a Loop or toe loop.
Each combination below leaves three solo jumps.

| Fifth jump in the count | Possible combinations |
| --- | --- |
| `1S` | `1F+1Lo`, `1Lo+1Lo`, `1S+1Lo` |
| `1T` | `1F+1Lo`, `1Lo+1Lo`, `1T+1Lo`, `1F+1T`, `1Lo+1T` |

The highest permitted spins with different abbreviations are `CCSp1` and `CLSp1` at 2.40 BV each.
`ChSq1` adds 3.50 BV. All eight programs give 8.30 + 2.40 = **10.70 BV**.

## Exclude a connection and calculate again

1. Expand a program in the list or comparison.
2. Select **Exclude combination** or **Exclude sequence** with the correct code.
   Each matching occurrence stays in **Program** with its required status.
3. Check the personal conflicts. Each required conflict prevents calculation.
4. To keep the exclusion, clear **Keep for suggestions** for each affected occurrence.
   To cancel the last exclusion, select **Undo exclusion** in the [message](program.md#read-short-messages).
5. To exclude more connections, open **Exclusions**.
6. In **Suggestions**, select **Calculate suggestions**.

For example, excluding `1Lz+1Lo` still permits the solo jumps and `1Lz+1Lo+1Lo` if the other settings permit them.
To allow a connection again, use **Exclusions**. See [exact connection exclusions](../c2-exclusions.md).

A change to the category, ability, required occurrences, rotation preference or exclusions stops the old search.
The **Outdated** label beside the maximum applies to all results.
If a conflict blocks a new calculation, its reason is above the outdated results with the disabled button.
You can read the programs and an open comparison.
You cannot select, compare, copy or adopt these programs or exclude a connection from them.
Even after you undo an exclusion, start the calculation again.
When the service accepts a new calculation, the browser clears the old results and comparison.

Language changes, changes to interchangeable entries and changes to the order leave suggestions current.

## Use a program and undo the change

To keep a proposal without changing the open program, expand it and select **Make a copy** with the suggestion number.
Check the suggestion number in the [dialog](images/copy-suggestion.png).
Keep the automatic name or enter a **Program name**. Select **Make a copy**.
The open draft, search, selection and position in the results stay the same.
Open [**My programs**](program-library.md#make-a-copy) to see the copy.

Expand **Adoption and exclusions** for the effects of these actions.
To see the codes of interchangeable entries, expand a program and read **Replaces**.
The arrow opens or closes the details. It does not change your program.
During a pause, you can still adopt a confirmed program.
If the results are outdated, select **Calculate suggestions** first.
See the [adopted program](images/adoption.png).

1. In the list or comparison, find the suggestion number.
2. Select the numbered button below the summary. For example, select **Adopt suggestion 1** for **Suggestion 1**.
3. In **Program**, check the order and the new assessment.
4. To restore the previous program, select **Undo adoption** in the [message](program.md#read-short-messages).
   After the message disappears, select **Undo** before the next edit.
5. To restore the adopted program, select **Redo**.

The editor shows the selected suggestion number. It replaces all interchangeable entries. Required occurrences keep their identity and required status.
The new entries are interchangeable. The editor marks the program as fully described and assesses it again.
The editor also checks the program again if all entries and their order stay the same.
The app saves the program after adoption, undo and redo.
For example, start with three `1T` entries. Clear **Keep for suggestions** for the third entry.
After adoption, select **Undo**. The first two entries are still required. The third is interchangeable.
After a successful save, reload the page to see these three entries again.

Undo restores the previous entries, their order and their required status.
If you started with an empty program, the [empty editor](images/empty-redo.png) shows a message for a short time.
If you adopt A and then B, one **Undo** restores A. A second **Undo** restores the original program.
The next program or restriction change removes the message. Use **Undo** for each change in reverse order.
After undo, a new edit clears the redo list.
Changes to the language and navigation do not change the [program history](program-library.md#undo-and-redo).

## Recover from a problem

Check the positions and codes beside each message.
For example, [three required spins](images/search-diagnostics.png) can exceed the spin limit and repeat a spin type.
A personal conflict can identify a connection that needs mixed rotation directions.
If there is no specific cause, check the required entries.
Select **Review ability** or **Review exclusions** to check your restrictions.
The app keeps each restriction until you change it.

| Message or condition | Action |
| --- | --- |
| No compliant program exists for these constraints | Check the required counts and available elements. Relax a restriction or release a requirement. Calculate again. The service proved that no program meets all current constraints. |
| Check the retained elements and planning restrictions | Inspect the listed entries and settings. Correct invalid inputs before you try again. This message does not establish that a valid request has no solution. |
| The planning context does not support calculation | Select a supported profile. |
| The service is busy | Wait for capacity. Start the calculation again. There is no waiting list. |
| Connection interrupted | Keep the page open. Select **Retry connection**. The browser retries the interrupted request and keeps the confirmed programs. |
| Action unavailable | Check the current status. Use only the controls for that phase. |
| Session unavailable or service restarted | Use any current confirmed programs still on the page. To collect more, start a new calculation. |
| Service unavailable or calculation failed | Check that the service is running. Start a new calculation when the service is available. A failure gives no proof of infeasibility. |

The service expires a session after 15 minutes without valid contact.
An open, connected page continues to contact the service during a pause.
Reloading the page loses the search, comparison and undo. The browser restores saved workspace inputs.
Start a new calculation to get suggestions again.

For verification, see the [search and recovery tests](../../web/tests/search.spec.ts),
[comparison tests](../../web/tests/comparison.spec.ts) and [adoption tests](../../web/tests/adoption.spec.ts).
