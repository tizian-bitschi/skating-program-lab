# Enter and check a program

[User guide](README.md) · [Category rules](categories.md) · [Suggestions](suggestions.md) · [Feature tests](program-tests.md)

On the [start page](README.md#choose-a-task), select **Program planner**.
The instructions use the English controls. Choose German, English or Russian under **Language**.
The start page first uses the saved language, then a supported browser language. The default is English.
If you have no separate language setting, the planner uses the language of your saved workspace.
Element codes stay the same. Names, messages and number formats follow the selected language.

Use the side menu to change pages. Each page keeps its reading position while the app stays open.
Below 1100 CSS pixels, use **Library**, **My program**, **Suggestions** and **More** at the bottom.
The [phone menu](images/menu.png) gives access to **Training sheet**, **Ability**, **Exclusions** and **Rules and sources**.
The green background shows the current page. For a page in **More**, the background of **More** is green.
Open **More** to see which page is current.
A page change keeps the open program and an active search.
Use the browser Back and Forward buttons to return to a page.
A reload keeps the page and saved inputs. It ends access to the live search.

[Desktop workspace](images/start.png) · [Phone controls](images/mobile.png) · [Phone program](images/phone-plan.png)

## Check a Bronze program

Use an empty workspace with the default limits for this example.
To keep an existing plan, [save a version and start a new program](program-library.md).

1. Under **Category**, select **Adult Bronze**.
2. Select **My program**.
3. Select **Add an element**.
4. Enter `Lutz` in **Find an element by name or code**.
5. On the `1Lz` row, select **+**.

   ![The name Lutz finds the single jump 1Lz with a table value of 0.60](images/picker.png)

6. Enter `SSpB` in the empty search field.
7. Select **+** on the `SSpB` row.
8. Use the same procedure to add `ChSq1`.
9. Select **Back to program (3)**.

The assessment shows **Construction complies with category rules** and **5.40**.
Select row 2. Under **Level**, select `SSp1`. The app checks the program again.
The single Lutz, sit spin and choreographic sequence give 0.60 + 1.60 + 3.50 = **5.70 BV**.
A compliant program can have unused places.

![Adult Bronze program with three required entries and a credited BV of 5.70](images/bronze.png)

### Correct a violation

1. Add a second `SSp1` and close the picker.
2. Under **Category findings**, check rows 2 and 4.
3. Expand **Rule and source**. Find `spin-distinct-abbreviation`.

The total increases to **7.30 BV**, but the two spins have the same abbreviation.
A change of level alone cannot correct this violation.
Use **Open original source** to check the cited document where a link is available.

![The duplicate sit spin causes a violation. The finding identifies the code and the source page.](images/findings.png)

Each [affected row](images/error.png) shows **Check this category rule** and **Replace**.
A personal conflict shows **Conflicts with your limits** on the applicable row.
A finding for the program as a whole does not mark a row.

1. On row 4, select **Replace** (two opposite arrows).
2. In the picker, select **Replace** beside `SSpB`.
3. Check that the finding stays in the list. Both codes still specify a sit spin.
4. Select row 4.
5. On row 4, select the trash can (**Remove**).

Check that the total returns to **5.70** and the construction complies.

To check the selected profile, select **Rules and sources**. On a phone, open **More** first.
Check the season, category, jumps, spins and sequences.
Select **Open original source** to open the document in a separate tab.
Compare the rule edition, table identifier and source locations with the event requirements.

![Bronze profile, technical announcement, scoring table and links to the original documents](images/sources.png)

## Edit the plan

Each row represents one occurrence of a whole element. Two identical rows are separate occurrences.
Select an element to open [its controls](images/row.png).
If other levels are available, use [**Level**](images/edit.png) to change the level.
For example, change `SSp1` to `SSpB`. The Bronze total decreases from 5.70 to 5.40.
`ChSq1` has no level control.
To change the element, select **Replace**. In the catalog, select **Replace** beside the new element.
For example, to replace `SSp1`, change from **Spins** to **Jumps**.
Select **Replace** beside [`1T`](images/replace-element.png) to change the sit spin to a toe loop.
The number of entries stays the same.
The replacement keeps its position and its **Keep for suggestions** setting.
The catalog opens the group of the original entry. You can select a different group.
After one replacement, the catalog closes and the app checks the program again.
To cancel, select **Cancel** or press Escape. Focus returns to **Replace**. The program stays the same.
Check the position, code, name and credited value of the original entry.
For a connection, select the complete replacement. See [a sequence replacement](images/replace-connection.png).
For example, enter `1T`, `1Lz+1T` and `1T` in Adult Bronze.
Row 3 has the excess `1T`. The row values are 0.40, 1.00 and 0.00.
Move row 2 down one position.
The [excess mark](images/connection-repetition.png) moves to the second jump in `1Lz+1T`.
The row values are now 0.40, 0.40 and 0.60. The total stays at 1.40.
Open **Rule and source** to check the [limit and the credit rule](categories.md#repetitions).
Select **Replace** on row 3. Enter `1Lz+1Lo` and select **Replace 1Lz+1Lo**.
Only the two solo toe loops remain in the repetition count. The total increases to 1.90.
The app checks the program again. Other violations stay in the list.
To change the order, drag the row to another position or use the arrow buttons.
After a move, press Enter to move the same row again in the same direction.
At the first or last position, the focus moves to the opposite arrow.
Select the arrow beside a row number. The controls for the previous row close.
To see the action, position and code, move the pointer over an arrow or the trash can.
You can also use Tab.
Select the same arrow again to close the controls.
Select **Which elements stay?** below the [program list](images/phone-plan.png) for help.
Check the required entries below the list.

| Control | Effect |
| --- | --- |
| **Add an element** | Search by part of a translated name or code. Select **Reset filters** to see all available individual choices. Press Escape to close without a new entry. |
| **↑** or **↓** | Move one occurrence by one place. Its required status moves with it. Check the credited values again after a move. |
| Trash can (**Remove**) | Remove this row. The same element can appear in a later calculation. |
| [**Allow replacement** in **Suggestions**](suggestions.md#release-one-occurrence) | Clear the check mark for this occurrence. **Undo release** selects the box again. |
| **Keep for suggestions** | Keep this occurrence in suggestions. Clear the box to permit replacement. Both types of rows still count in the manual assessment. |
| **Find highest base value** in **Suggestions** | [Start a search](suggestions.md) that can move required elements and replace all other entries. |

If you remove the last element, the assessment disappears.
The name and edit history stay. The focus moves to **Add an element**.
Select **Undo** to restore the last row with its required status.
Use [Undo and Redo](program-library.md#undo-and-redo) for recent edits.

Wait for **Assessing…** to finish after each edit. The picker shows table values.
The catalog opens at the right on a wide screen. On a phone it fills the screen.
Back closes the catalog before it changes the page.
Use **×** (**Clear search**) to clear only the search field. The selected type and the program stay the same.
Use the filter symbol with a cross (**Reset filters**) to clear the search and show all types.
Select **+** to add one occurrence. To see the action and code, move the pointer over **+** or use Tab.
The picker stays open after each addition.
Each addition clears the search text. Escape closes the picker and keeps any unused search text.
Check the category at the top. Select **Jumps**, **Spins**, **Combinations & sequences** or **Choreography & steps**.
A name or code finds individual elements in all groups. In **Combinations & sequences**, the field also finds the next jump.
For example, after `1Lz`, [enter `Loop`](images/catalog-search.png). Select `1Lo` as the next part or select **+** beside the individual jump.
You can also enter a complete connection, for example `1Lz+1A+SEQ`.
The [spin list](images/catalog-spins.png) groups upright, sit, camel, layback and combination spins by type.
The category and your limits control which forms and levels you can select.
In Adult Bronze, `SSpB` has a table value of 1.30. With a change of foot, `CSSpB` has a value of 1.90.
For spins, read the level beside the name. For example, `SSpB` and `SSp1` are different levels of the sit spin.
The fixed 1 in `ChSp1` and `ChSq1` is part of the code. It does not indicate a level.
The search field ignores spaces at the start and end of the text.
If you add an element from the list without a query, the list keeps its position.
After a search, the field clears for the next code.
Select **Back to program** or press Escape to end this mode.

### Correct the last addition

Read the count and codes in program order.
The count includes entries from earlier visits. The last code stays in view.
To see earlier codes in a long list, scroll up in the list or select the list and press Home.

1. In an empty program, select **+** beside `1T` twice.
2. Check [the two entries](images/adding.png). The picker shows **2 elements · 1T → 1T**.
3. If the second entry was an error, select **Undo last addition**.
4. Check for **1 element · 1T**.
5. Select **Back to program (1)**.

Each use of **Undo last addition** removes one entry from this visit, starting with the last.
A connection counts as one entry. When no additions from this visit remain, the button is disabled.
If you close the picker and open it again, you cannot remove earlier entries with this button.

### Read the assessment

The program shows credited values for the current order. A dash means that no value is available.
A value of 0.00 is a known value.

The app checks all entries after a change to the program, category or personal settings.
The check does not start a search. **Keep for suggestions** has no effect on this check.
Read the result and **Credited BV** above the list.

- **Construction complies with category rules** means that the plan meets the category requirements.
- **Incomplete** means that required elements are missing.
  In [Adult Silver](images/draft.png), `1Lz` alone gives 0.60 BV.
  Select **Choose a spin**. Add `SSpB`. The plan now complies and has 1.90 BV.
  In Adult Gold, select **Choose ChSp1** for a missing choreographic spin.
  Under **Choreography & steps**, select **+** beside `ChSp1`.
- **Construction breaks category rules** means the complete plan has a violation.
  If required elements are also missing, the app shows the violation first.
  Read **Category findings** above **Add an element**.
  Each finding shows the applicable rows if available.
  Expand **Rule and source** for the document edition and the location of the rule.
  **Open original source** appears only if the app has a link for that edition.
- **Personal conflicts** identify a limit or preference. They do not change the category result or the BV.
- **Input cannot be assessed** gives no verdict. Check the category and the selected codes.
- If assessment or repertoire loading fails, check the service. Select **Try again**.

For example, enter two `1T` jumps in a new Adult Bronze program.
There is no repetition finding. Add a third `1T`.
The [repetition finding](images/toe-repetition.png) lists the three rows.
Only row 3 has an excess mark. Its credit is 0.00. The total stays at 0.80.
Select **Replace** on row 2. Select **Replace** beside `1S`. The order becomes `1T`, `1S`, `1T`.

In Adult Silver, enter `1A`, `1A`, `W`.
The repetition check counts the [Waltz jump](../specs/waltz-planning.md) as a single Axel.
Only row 3 has an excess mark. The third row keeps the code `W`.
In Adult Masters, `W(1A<<)` counts as a single Axel.
In Adult Bronze, the check ignores `W`.

In Adult Gold, enter `1T`, `1T`, `2T`, `2T`.
The [finding for the toe loop](images/gold-repetition.png) shows **Maximum 3**.
Count all four toe loops together. Only the second double toe loop loses its value.
The total is 0.40 + 0.40 + 1.30 + 0.00 = 2.10.

In Senior Women, enter `2T`, `3T`, `3T`, `3T` in a new program.
Two repetition findings apply to the last jump.
Rows 2, 3 and 4 have the same code (**Maximum 2**).
Rows 1 to 4 have the same jump kind (**Maximum 3**).
Expand **Rule and source** for each finding to compare the references.

In Senior Women, enter `3A`, `3A`, `3T`, `3T`, `3S`, `3S`.
The Axel and toe loop use the two permitted repeats.
The [excess mark on row 6](images/senior-repetition.png) identifies the second Salchow.
For this invalid Senior program, the dash means that the service cannot give an exact total.

## Adjust ability

Select the category first. A category change keeps existing rows, personal settings and exclusions.
The app checks the plan again. A choice from the previous category can now be invalid.

Try this example with an empty plan and the default settings.

1. Select **Adult Silver**.
2. Open **Ability**. On a phone, select **More** first.
3. Set **Axel** to **Off**.
4. Check that the summary shows **My limits: 1**.
5. Open the category list.
6. Select **Adult Bronze**. The summary shows **All permitted elements** because Bronze excludes the Axel.
7. Select **Adult Silver** again. The Axel stays off after a reload.

Select **Ability**. On a phone, select **More** first.
Select one group at a time. Use **Disable all** to switch off the available forms in the group.
Enable the forms that you can use. **Enable all** restores available forms with their stored limits.
Select **Undo ability change** above **Ability** to reverse the last group change.
You can use the [group controls](images/ability-group.png) with entries in your program.
The summary gives the number of limits below the category maximum, the rotation preference and the exclusion count when applicable.
Find the Waltz jump under **Jumps**. The four regular spin groups separate flying entries and changes of foot. **Spins** also contains the choreographic spin.
See the [ability controls](images/limits.png).

In **Ability**, select a position on the scale or drag to the highest choice you want to permit.
On jump scales, 1× means single and 2× means double. On spin and step scales, B means Basic.
To hide combinations or sequences after calculation, use the [connection filters](suggestions.md#filter-by-connection-type).
Lower eligible choices remain available. **Off** disables the form.
**Unavailable** means that the category does not offer the form.
The slider shows the highest permitted choice under both limits.
A lower category maximum does not erase a higher saved personal maximum.

| Group | Settings |
| --- | --- |
| **Jumps** | Set Toe loop, Salchow, Loop, Flip, Lutz and Axel separately. The scale uses jump classes. A single Axel is **Single**. Enable or disable the Waltz jump separately. |
| **Spins** | Set each of the 20 forms separately. Each of five spin types has variants with or without a flying entry and a change of foot. **Basic** permits a basic spin. The same ceiling applies to eligible reduced-value variants. The group switch also affects the choreographic spin. |
| **Steps & choreography** | Set the step sequence from Basic through the permitted levels. Enable or disable the choreographic sequence. |

For the Waltz jump, choreographic sequence and choreographic spin, use the switch or press Space.
For sliders, use the arrow keys for one increment. Press Home for **Off** or End for the highest available setting.
When you drag a slider, the value is a preview until you release it.

[Desktop sliders](images/limits.png) · [Phone sliders](images/jumps.png) · [Personal conflict](images/ability-conflict.png)

A change to a limit, a group or the rotation preference keeps each entry in its position.
The app shows **Conflicts with your limits** on each affected row.
The credited BV, category result and **Keep for suggestions** settings stay the same.

For example, enter `1Lz+1Lo` twice in Adult Silver. Set **Loop** to **Off**.
Each connection stays in the program with 1.10 BV and a personal conflict.
To start a search, permit Loop again or clear **Keep for suggestions** for each affected connection.
In Silver and Gold, **Off** for Axel also prevents selection of the downgraded Waltz jump.

The same **Undo ability change** button restores an individual limit.
Later edits to the program stay in effect. The next limit change replaces this undo.
A change to the category, rotation preference or exclusions clears this undo.

## Connect jumps

Use **More options** in **Ability** to enable **Allow mixed rotation directions within a connection**.
If you open a program with `1Lo+1F` and this option is off, **Personal conflicts** shows **Mixed rotation directions are off.**
The default uses one direction within each connection. This preference does not link separate solo jumps.
See [jump rules and Euler examples](categories.md#combinations-and-jump-sequences).

For this example, select **Adult Gold** with Lutz and Loop enabled.

1. In **My program**, select **Add an element**.
2. Select **Combinations & sequences**. The parts replace the list of individual elements.
3. In the search field, enter `Lutz`. Select `1Lz`.
4. Select `1Lo`. Check **Table value 1.10**.
5. To finish the pair, select **+** beside `1Lz+1Lo`.
   To replace an entry, select **Replace 1Lz+1Lo**.
6. After an addition, select **Back to program**. To add another connection, open the builder again and select the parts.

![The builder offers the pair and also shows possible next parts](images/connection.png)

You can also paste `1Lz+1Lo` in the element search field.
Check the parts and select the available connection. Select **Jumps** to return to individual jumps.

For a three-jump combination, select another `1Lo` before you add the connection.
To change a part, select its code in the top row. This removes that part and all later parts.
To remove only the last part, select **Undo last part**.
For example, select `1Lz`, then `Eu`. The Euler requires another jump. No table value appears.
Select `1F` to complete the combination. The table value is 1.10.
The category, personal limits and rotation preference control the available parts.

For a sequence, select `1Lz` followed by `1A`. Check the code `1Lz+1A+SEQ` and **Table value 1.70**.
You can also enter the full code in the search field.
The table value applies to the connection alone. Check the credited value in the program after insertion.
The planner assumes a direct step into the Axel. Adding two separate rows does not create a sequence.

## Exclude or restore a connection

1. On a phone, select **More**.
2. Select **Exclusions**. The builder opens automatically.
3. Select the parts as in the connection builder.
4. Select **Exclude connection** for the exact code.
5. Check the number of removed occurrences. The builder clears the parts and selects **Restore connection**.

You can also exclude a connection from a suggestion or comparison.
The exclusion removes every matching row, including required rows.
It keeps the individual jumps and longer connections available.
The exact identity includes jump order and the direct-step assumption.

| Goal | Action |
| --- | --- |
| Reverse the last exclusion and recover removed rows | Select **Undo exclusion** while it is available. |
| Permit the connection again without inserting rows | Select **Restore connection** in the list. This works even if the category or limits now hide the choice. |
| See new results after either change | Select **Update suggestions**. |

[Sequence exclusion](images/phone-exclusion.png) · [Undo exclusion](../evidence/167/undo-390.png)

## Save and recover a workspace

After an edit, wait for **Draft saved on this device** before you close the page.
**Saving draft…** means that the write is still in progress.
Use the same browser profile and site to open the draft again.

**No version yet** identifies a draft without a saved version.
**Changed since the last version** means that the open program differs from its latest version.
For a new draft, select **Save version** to keep the name after a reload.
For a saved program, press Enter in **Program name** to [change only the name](program-library.md#keep-a-version).
For named versions, use the [local library](program-library.md). A different browser profile, host or port uses separate storage.

| After reload | What to expect |
| --- | --- |
| Restored inputs | Category, rule and table editions, ability, rotation preference, exact exclusions and language |
| Restored program | Codes, order, occurrence identities, required flags, including adopted entries |
| Calculated again | Complete assessment of the restored program, including drafts from both earlier check modes |
| Lost | Search session access, results, comparison and undo history. Start a calculation to get suggestions again. |

If saving fails, the previous saved copy remains. Keep the page open.
After you restore storage access or free space, select **Retry local workspace** to save current edits.

If loading fails, retry loads the saved copy again. This can replace edits made in memory.
Check access to the service and the availability of the saved category and editions.
The app does not silently substitute another category.

**Replace saved workspace with a new empty workspace** clears the current plan and restrictions.
Use it only if you want to discard the saved workspace. A successful save replaces the previous copy.
