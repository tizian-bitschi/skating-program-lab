# Find and compare programs

[User guide](README.md) · [Manual entry](program.md) · [Category rules](categories.md) · [Feature tests](suggestion-tests.md)

The calculation finds the highest credited base value (BV) for the selected category and your restrictions.
All confirmed programs have this BV. The program number gives the order of delivery.
It does not indicate difficulty, execution quality or a preference between programs.

## Start a calculation

Select one of these paths. All three use the current ability settings, rotation preference, exclusions and required elements.

| Goal | Action |
| --- | --- |
| Find a program with no required elements | In **My program**, release any requirements. In **Ability**, select **Calculate suggestions**. |
| Keep specific elements | In **Ability**, select **Specify elements first**. Add the elements in **My program**. Check each required occurrence. Select **Calculate around required elements**. |
| Use the current settings directly | In **Suggestions**, select **Calculate best program**. If the results are outdated, select **Update suggestions**. |

Each entry that you add manually is required by default. To keep two identical entries, require both.
The calculation can move required entries. It keeps the order of jumps inside each connection.
It can replace all interchangeable entries. Removing an entry from the editor does not exclude it from suggestions.

### Example with a known result

Start with an empty Adult Bronze program and the default settings.

1. In **Ability**, set **Toe loop**, **Salchow**, **Lutz** and **Waltz jump** to **Off**.
2. In **My program**, add `CCSp1`.
3. Add `CLSp1`.
4. Add `ChSq1`.
5. Keep all three entries required.
6. Select **Calculate around required elements**.

The three required elements give 8.30 BV. Two single Flips and two single Loops add 2.00 BV.
The [browser example](../../web/tests/search.spec.ts) gives a maximum of **10.30 BV**.
For example, you can use four solo jumps or combine one Flip with one Loop.

To reproduce the [five compositions in the service test](../../service/tests/search.rs),
enable mixed rotation directions under **More options**. Calculate again.
This also permits `1F+1F` and `1Lo+1F`. The maximum stays at 10.30 BV.

## Read the calculation status

| Status | Meaning and available actions |
| --- | --- |
| **No proved program yet.** | Start a calculation. The automatic assessment in **My program** checks only your plan. |
| **Proving the maximum…** | The service checks if a higher BV is possible. You can cancel the calculation. |
| **Maximum proved. Collecting alternatives…** | The maximum is final for these inputs. The service checks each program before it adds the program to the list. You can use the first confirmed program immediately. |
| **Collection paused.** | You can compare and use confirmed programs. Select **Continue collection** to resume the same calculation. |
| **All optimal compositions collected.** | The confirmed count now gives the total number of optimal compositions. Different orders of the same whole elements count once. |
| **Calculation cancelled.** | Collection cannot resume. Any proved maximum and confirmed programs remain available on this page. The list can be incomplete. |

To stop collection temporarily, select **Pause collection** after proof.
To end the calculation, select **Cancel calculation**. This action also works during a pause.
Wait for confirmation. A request message means that the service has yet to confirm the action.

The calculation has no fixed end time or limit on the total number of programs.
The browser keeps all received programs in memory. If the list grows too large, pause or cancel collection.

## Compare the alternatives

Each card shows the credited BV of the program and each whole element.
**Retained** identifies a required occurrence. **Added** identifies a choice that the calculation made.
For a sequence, check the assumption **Direct step into Axel assumed**.

1. Select **Compare** on each program of interest.
2. To select more programs, use **Next programs**, **Previous programs** or the **Page** field.
3. Select **Open comparison**.
4. Read **Differences** for each program.
5. To see the shared elements, expand **Identical content** for that program.
6. To return to the same page, selection and reading position, select **Back to suggestions**.

Each view shows up to 20 programs per page. You can select programs across pages.
New results do not move you to a different page. You can switch planning areas without losing the comparison.

The comparison counts whole elements. For example, program A has two solo `1Lo` entries.
Program B has one. One occurrence is common to both programs. The second appears under **Differences** for A.
A `1Lo` inside a connection does not count as a solo `1Lo`.
The comparison ignores the order of whole elements. It distinguishes jump order and sequence assumptions inside a connection.

![Differences and common elements in selected programs](../evidence/169/comparison-1280-en.png)

[Phone comparison](../evidence/169/comparison-390-en.png) · [Long connection on a narrow screen](../evidence/169/connection-320-en.png)

## Exclude a connection and calculate again

**Exclude connection** also removes all matching entries from **My program**, including required entries.

1. On a card or in the comparison, select **Exclude connection** next to the exact code.
2. Check the removed occurrences.
   If you made a mistake, select **Undo exclusion**.
3. If necessary, exclude more connections from the old results.
4. Select **Update suggestions**.

For example, excluding `1Lz+1Lo` still permits the solo jumps and `1Lz+1Lo+1Lo` if the other settings permit them.
To allow a connection again, use **Exclusions**. See [exact connection exclusions](../c2-exclusions.md).

A change to the category, ability, required occurrences, rotation preference or exclusions stops the old search.
The old maximum, programs and values can remain visible with the **Outdated** label.
You cannot use these programs. Even after you undo an exclusion, start the calculation again.
When the service accepts a new calculation, the browser clears the old results and comparison.

Language changes, changes to interchangeable entries, reordering and the program completeness setting leave suggestions current.

## Use a program and undo the change

1. On a current card or in the comparison, select **Use this program**.
2. In **My program**, check the order and the new assessment.
3. To restore the previous program, select **Undo adoption** before the next edit.

The editor replaces all interchangeable entries. Required occurrences keep their identity and required status.
The new entries are interchangeable. The editor marks the program as fully described and assesses it again.
The usual automatic save applies to adoption and undo.

Undo restores the previous entries, their order, their required status and the previous completeness setting.
If you adopt A and then B, undo restores A. Only one undo is available.
There is no time limit. Changing the language, comparing programs or switching planning areas keeps undo available.
Any program or restriction change ends this option. This includes reordering and changes to the completeness setting.

[Original draft](../evidence/166/original-390.png) · [Program B](../evidence/166/adopted-390.png) · [Program A after undo](../evidence/166/restored-390.png)

## Recover from a problem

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
