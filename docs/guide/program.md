# Enter and check a program

[User guide](README.md) · [Category rules](categories.md) · [Suggestions](suggestions.md) · [Feature tests](program-tests.md)

On the [start page](README.md#choose-a-task), select **Program planner**.
The instructions use the English controls. Choose German, English or Russian under **Language**.
The start page first uses the saved language, then a supported browser language. The default is English.
If you have no separate language setting, the planner uses the language of your saved workspace.
Element codes stay the same. Names, messages and number formats follow the selected language.

The planner opens [**My programs**](program-library.md#compare-your-programs).
Select a program or [create one](program-library.md#start-or-open-a-program).
In the open program, select **Program**, **Ability** or **Suggestions**.
To return to the list, select **My programs** in the header.
Below 1100 CSS pixels, these buttons are at the bottom of the screen.
On wider screens, the buttons are on the left. The green background identifies the current area.

- To read the [rules](categories.md), select **Program menu** in **Program**, then **Category rules**.
- To change [exclusions](#exclude-or-restore-a-connection), select **Ability**, then **Exclusions**.
- To open the [training sheet](program-library.md#take-the-plan-to-training), select **Program menu** in **Program**.
- To practise steps, return to the start page and select [**Step generator**](steps.md).

Each area keeps its reading position, the open program and the active search.
The planner keeps your filters and selections. A change of area does not start a search.
Use the browser Back and Forward buttons to return to a page.
If a dialog is open, Back closes it first. Focus returns to the button that opened it.
The **×** button and a touch outside the dialog have the same effect as Back.
This applies to the program menu, the category list, the rules and the name dialogs.
On a phone, these dialogs open at the bottom edge of the screen.
A reload keeps the page and saved inputs. It ends access to the live search.

[Desktop workspace](images/start.png) · [Phone controls](images/mobile.png) · [Phone program](images/phone-plan.png)

## Use the program editor

The title shows the name of the open program.
On a narrow screen, a long name can use more than one line.
At 390 px, the buttons stay beside the [long title](images/long-title.png).
On narrower screens, the buttons move below names with more than 16 characters.
To change it, select **Program menu**, then [**Rename**](program-library.md#change-the-program-name).
The line below the title shows the category and the [version state](program-library.md#keep-a-version).
Select **Cancel** to keep the name and all saved versions.
Use **Undo** and **Redo** beside the title to change the entries.

The green area shows **Credited BV** and the result of the category check.
Read the findings and personal conflicts below this area.
Each row shows the position, code, name and credited value.
Read the jump class in the code. For example, `1T` and `2T` both have the name **Toe loop**.
In a connection, `Eu` identifies the Euler.
The code `SSp1` specifies a sit spin at level 1. The 1 in `ChSq1` is part of the fixed code.

Select **Add an element** below the list to continue with the next entry.
Select **Go to suggestions** below this button to check the search conditions.
The app starts the calculation only when you select **Calculate suggestions**.
To return to the start page, select **My programs**, then **Start page** in the header.

## Check a Bronze program

Use the default limits for this example. Your other programs stay the same.

1. In **My programs**, select **New program**.
2. Select **Adult Bronze**. Select **Create**.
   If you do not enter a name, the program gets the first free name: `Program`, `Program 2`, `Program 3`.
3. Select **Add an element**.
4. Enter `Lutz` in **Find an element by name or code**.
5. On the `1Lz` row, select **+**.

   ![The name Lutz finds the single jump 1Lz with a table value of 0.60](images/picker.png)

6. Enter `SSpB` in the empty search field.
7. Under `SSp`, select **SSpB** (1.30).
8. Enter `ChSq1`. Select **+** beside the code.
9. Select **Done (3)** at the bottom.

The assessment shows **Construction complies with category rules** and **5.40**.
Select row 2. Under **Level**, select `SSp1`. The app checks the program again.
The single Lutz, sit spin and choreographic sequence give 0.60 + 1.60 + 3.50 = **5.70 BV**.
A compliant program can have unused places.

![Adult Bronze program with three required entries and a credited BV of 5.70](images/bronze.png)

### Correct a violation

1. Add a second `SSp1` and close the picker.
2. Under **Category findings**, check rows 2 and 4.
3. Select the information symbol (**Rule and source**). Check **Spin types and levels** on page 11 of the Adult announcement.

The total increases to **7.30 BV**, but the two spins have the same abbreviation.
A change of level alone cannot correct this violation.
Use **Open original source** to check the cited document where a link is available.

![The duplicate sit spin causes a violation. The finding identifies the code and the source page.](images/findings.png)

Each [affected row](images/error.png) shows the cause and **Replace**.
A personal conflict shows **Conflicts with your limits** and the cause on the applicable row.
A finding for the program as a whole does not mark a row.

1. On row 4, select **Replace** (two opposite arrows).
2. In the picker, select **SSpB** under `SSp`.
3. Check that the finding stays in the list. Both codes still specify a sit spin.
4. Select row 4.
5. On row 4, select the trash can (**Remove**).

Check that the total returns to **5.70** and the construction complies.

Open **Program menu** and select **Category rules**.
Check the season, category, jumps, spins and sequences. Expand **Rules and scoring table**.
Select **Open original source** to open the document in a separate tab.
Compare the rule edition, table date and source locations with the event requirements.

![Bronze profile, technical announcement, scoring table and links to the original documents](images/sources.png)

## Edit the plan

Each row represents one occurrence of a whole element. Two identical rows are separate occurrences.
Select an element to open [its controls](images/row.png).
If other levels are available for a spin or step sequence, use [**Level**](images/edit.png) to change the level.
For a jump, [**Jump class**](../evidence/258/after/jump-class-390.png) changes the listed rotation class, for example from 1A to 2A.
For example, change `SSp1` to `SSpB`. The Bronze total decreases from 5.70 to 5.40.
`ChSq1` has no level control.
To change the element, select **Replace** beside the arrows. For a spin with levels, [select **Replace** on the new level button](images/replace-spin.png).
For other elements, select **Replace** beside the new element.
The element in the row shows [**Current**](../evidence/258/after/spin-390.png). You cannot select it. For a connection, this applies to the same jumps in the same order.
For example, SSp1 shows **Current**, but you can select SSpB or CSSp1.
For example, to replace `SSp1`, change from **Spins** to **Jumps**.
Select **Replace** beside [`1T`](images/replace-element.png) to change the sit spin to a toe loop.
The number of entries stays the same.
The replacement keeps its position and its **Keep for suggestions** setting.
The catalog opens the group of the original entry. You can select a different group.
After one replacement, the catalog closes and the app checks the program again.
To cancel, select **Cancel** or press Escape. Focus returns to **Replace**. The program stays the same.
Check the position, code, name and credited value of the original entry.
For a connection, the builder opens. Select the complete replacement. To select an individual element, select the arrow at the top. See [a sequence replacement](images/replace-connection.png).
For example, enter `1T`, `1Lz+1T` and `1T` in Adult Bronze.
Row 3 has the excess `1T`. The row values are 0.40, 1.00 and 0.00.
Move row 2 down one position.
The [excess mark](images/connection-repetition.png) moves to the second jump in `1Lz+1T`.
The row values are now 0.40, 0.40 and 0.60. The total stays at 1.40.
Open **Rule and source** to check the [limit and the credit rule](categories.md#repetitions).
Select **Replace** on row 3. In the builder, select `1Lz`, then `1Lo`. Select **Replace**.
Only the two solo toe loops remain in the repetition count. The total increases to 1.90.
The app checks the program again. Other violations stay in the list.
To change the order, drag the row to another position or use the arrow buttons.
After a move, press Enter to move the same row again in the same direction.
At the first or last position, the focus moves to the opposite arrow.
Select the arrow at the right end of a row. The controls for the previous row close.
To see the action, position and code, move the pointer over an arrow or the trash can.
You can also use Tab. A touch screen does not show these labels.
Select the same arrow again to close the controls.
Select **Go to suggestions** below the [program list](images/phone-plan.png).
Check the [required entries](suggestions.md#check-the-required-entries) before you start the calculation.

| Control | Effect |
| --- | --- |
| **Add an element** | Search by part of a translated name or code. Select **Reset filters** to see all available individual choices. Press Escape to close without a new entry. |
| **↑** or **↓** | Move one occurrence by one place. Its required status moves with it. Check the credited values again after a move. |
| Trash can (**Remove**) | Remove this row. The same element can appear in a later calculation. |
| [Select a row in **Suggestions**](suggestions.md#release-one-occurrence) | Clear the check mark for this occurrence. Select the row again to keep it. |
| **Keep for suggestions** | Keep this occurrence in suggestions. Clear the box to permit replacement. Both types of rows still count in the manual assessment. |
| **Calculate suggestions** in **Suggestions** | [Start a search](suggestions.md) that can move required elements and replace all other entries. |

If you remove the last element, the assessment disappears.
The name and edit history stay. The focus moves to **Add an element**.
Select **Undo** to restore the last row with its required status.
Use [Undo and Redo](program-library.md#undo-and-redo) for recent edits.

Wait for **Assessing…** to finish after each edit. The picker shows table values.
The catalog opens at the right on a wide screen. On a phone it fills the screen.
Back closes the catalog before it changes the page.
Use **×** (**Clear search**) to clear only the search field. The selected type and the program stay the same.
Use the filter symbol with a cross (**Reset filters**) to clear the search and show all types.
For a spin with levels, select the level to add one occurrence. For other elements, select **+**. To see the action and code, move the pointer over **+** or use Tab.
The picker stays open after each addition. After you add a connection, the list opens again.
On a touch screen, the keyboard opens only when you select the search field.
If the category does not permit an element, the search gives the reason.
For example, enter `Axel` in Adult Bronze. The picker shows **Not permitted in Adult Bronze.**
Each addition clears the search text. Escape closes the picker and keeps any unused search text.
Check the category at the top. Select **Jumps**, **Spins** or **Choreography & steps**.
A name or code finds individual elements in all groups.
The full list and **Jumps** start with [**Build a combination or sequence**](images/adding.png). See [Connect jumps](#connect-jumps).
If you enter one jump that can start a connection, the row shows [**Start a combination with 1Lz**](images/picker.png).
You can also enter a complete connection, for example `1Lz+1A+SEQ`.
The [spin list](images/catalog-spins.png) groups upright, sit, camel, layback and combination spins by type.
The category and your limits control which forms and levels you can select.
Each variant has a separate group of buttons. Each button shows the code, table value and level.
In Adult Bronze, [enter `SSp`](images/sit-spins.png) to compare the two sit spins.
Under `SSp`, select **SSpB** (1.30) for the basic level or **SSp1** (1.60) for level 1.
For a change of foot, select **CSSpB** (1.90) or **CSSp1** (2.30).
For example, replace `SSp1` with `SSpB` between `1Lz` and `ChSq1`.
The total changes from 5.70 to 5.40 BV. The required setting stays the same.
The fixed 1 in `ChSp1` and `ChSq1` is part of the code. It does not indicate a level.
The search field ignores spaces at the start and end of the text.
When you change the search text, the list starts at the first result.
If you add an element from the list without a query, the list keeps its position.
After a search, the field clears for the next code.
Select **Done** or press Escape to close the catalog.

### Correct the last addition

After each addition, a [message](#read-short-messages) above **Done** shows the code.
The message has its own space. The list and the buttons keep their positions.
The number on **Done** is the number of elements in the program.

1. In an empty program, select **+** beside `1T` twice.
2. Check [**1T added.** and **Done (2)**](images/adding.png).
3. If the second entry was an error, select **Undo**.
4. Check for **Done (1)**.
5. Select **Done (1)**.

**Undo** removes only the last addition. A connection counts as one addition.
If you close the picker, the message disappears. **Undo** at the top of **Program** then cancels the addition.
To remove an earlier entry, use the trash can in its row.

### Read the assessment

The program shows credited values for the current order. A dash means that no value is available.
A value of 0.00 is a known value.

The app checks all entries after a change to the program, category or personal settings.
The check does not start a search. **Keep for suggestions** has no effect on this check.
Read the result and **Credited BV** above the list.

Each result has a symbol, a text and a color. The text and the symbol also identify the result without color.

- **Construction complies with category rules** (green, check mark) means that the plan meets the category requirements.
- **Incomplete** (amber, circle with a line) means that required elements are missing.
  In [Adult Silver](images/draft.png), `1Lz` alone gives 0.60 BV.
  Beside the missing spin, select **Choose**. Add `SSpB`. The plan now complies and has 1.90 BV.
  In Adult Gold, select **Choose** beside **ChSp1 is missing.**
  Under **Choreography & steps**, select **+** beside `ChSp1`.
  In Senior, the app shows one correction for a missing ChSp1.
  Open **Rule and source** to see all applicable references.
- **Construction breaks category rules** (red, warning triangle) means the complete plan has a violation.
  If required elements are also missing, the app shows the violation first.
  Read **Category findings** above **Add an element**.
  Each finding uses one short text and shows the applicable rows if available.
  Select the information symbol (**Rule and source**) for the document edition and the location of the rule.
  **Open original source** appears only if the app has a link for that edition.
- **Personal conflicts** identify a limit or preference. They do not change the category result or the BV.
  They are below the result and have a vertical line at the left. The row also gives the cause.
  For example, disable Lutz. The row shows **Conflicts with your limits · Off in “Ability” · Lutz**.
  A maximum or an exact exclusion has its own cause.
- **Input cannot be assessed** gives no verdict. Check the category and the selected codes.
- A check in progress, a failed check and an input without a verdict have a gray area and no symbol.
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
The [finding for the toe loop](images/gold-repetition.png) shows **4 jumps, maximum 3. Replace 1**.
Count all four toe loops together. Only the second double toe loop loses its value.
The total is 0.40 + 0.40 + 1.30 + 0.00 = 2.10.

In Senior Women, enter `2T`, `3T`, `3T`, `3T` in a new program.
Two repetition findings apply to the last jump.
Rows 2, 3 and 4 have the same code (**maximum 2**).
Rows 1 to 4 have the same jump kind (**maximum 3**).
If all jumps of one kind have the same code, the app shows one finding with both sources.
Select **Rule and source** for each finding to compare the references.

In Senior Women, enter `3A`, `3A`, `3T`, `3T`, `3S`, `3S`.
The Axel and toe loop use the two permitted repeats.
The [excess mark on row 6](images/senior-repetition.png) identifies the second Salchow.
For this invalid Senior program, the dash means that the service cannot give an exact total.

## Adjust ability

Select the category first. A category change keeps existing rows, personal settings and exclusions.
The app checks the plan again. A choice from the previous category can now be invalid.

Try this example with an empty plan and the default settings.

1. Select **Adult Silver**.
2. Open **Ability**.
3. Set **Axel** to **Off**.
4. Select **Adult Bronze**. The list does not show **Axel** because Bronze excludes the Axel.
5. Select **Adult Silver** again. The Axel stays off after a reload.

Select **Ability**.
Select one of the four groups.
The four buttons stay in view when you select [Exclusions](images/ability-exclusions.png).
To change groups, select another button.
For example, go from **Jumps** to **Exclusions**, then select **Spins**.
Select Back. **Exclusions** opens and the **Spins** button has focus.
Select Back again. **Jumps** opens and the **Exclusions** button has focus.
Select Forward twice to return to **Spins**. Each time, the selected group button gets focus.
If you open a setting from **Suggestions**, use Back to return to that setting in **Suggestions**.

| Group | Settings |
| --- | --- |
| **Jumps** | Set the maximum jump class for each jump. Use the switch for the Waltz jump. Select the [rotation preference](#connect-jumps) here. |
| **Spins** | Set each abbreviation separately. The list groups upright, sit, camel, layback and combination spins by type. |
| **Steps & choreography** | Set the step sequence level. Use the switches for the choreographic sequence (ChSq1) and the choreographic spin (ChSp1). |
| **Exclusions** | Open the [connection controls](#exclude-or-restore-a-connection). |

The list shows only forms that the category permits. Forms that you switch off stay in the list.
In Adult Bronze, select **Off** or **Single** for Toe loop, Salchow, Loop, Flip and Lutz.
You can also use Tab to go to a jump and the arrow keys to change the selection.
For the Waltz jump and other forms with a switch, select the switch or press Space.
For other forms, select the maximum on the scale. Lower permitted choices stay available.
Use the arrow keys to change the value by one position. Press Home for **Off** or End for the highest permitted value.
When you drag a slider, the change takes effect on release. **B** means Basic.

For example, select **Adult Bronze**. Under **Spins**, set the sit spin with a change of foot (`CSSp`) to **Off**.
The [sit spin without a change of foot](images/spin.png) still permits `SSpB` and `SSp1`.
Bronze permits [Basic and level 1](images/limits.png). It does not permit a flying entry.
If you set a maximum of 2 in Silver, Bronze shows 1. Select Silver again to see the saved maximum of 2.

Select **Disable all** to switch off the available forms in the group.
**Enable all** restores available forms with their stored limits.
Select the undo symbol beside **Ability** to reverse the last group change. Its label is **Undo ability change**.
The symbol stays in the same position.
You can use the [group controls](images/ability-group.png) with entries in your program.
To start a calculation, open **Suggestions**.

[Jump settings](images/jumps.png) · [Personal conflict](../evidence/251/after/personal-390.png)

A change to a limit, a group or the rotation preference keeps each entry in its position.
The app shows **Conflicts with your limits** on each affected row.
The credited BV, category result and **Keep for suggestions** settings stay the same.

For example, enter `1Lz+1Lo` twice in Adult Silver. Set **Loop** to **Off**.
Each connection stays in the program with 1.10 BV and a personal conflict.
To start a search, permit Loop again or clear **Keep for suggestions** for each affected connection.
In Silver and Gold, **Off** for Axel also prevents selection of the downgraded Waltz jump.

The same symbol restores an individual limit.
Later edits to the program stay in effect. The next limit change replaces this undo.
A change to the category, rotation preference or exclusions clears this undo.
After this undo, the symbol is **Undo** again. If you select it again, the app applies the limit again.

## Connect jumps

In **Ability**, select **Jumps**.
Below the jump limits, find **Jump combinations and sequences**.
To permit both directions, select **Allow mixed rotation directions within a connection**.
If you open a program with `1Lo+1F` and this option is off, **Personal conflicts** shows **Mixed rotation directions are off.**
The default uses one direction within each connection. This preference does not link separate solo jumps.
See [jump rules and Euler examples](categories.md#combinations-and-jump-sequences).

For this example, select **Adult Gold** with Lutz and Loop enabled.

1. In **Program**, select **Add an element**.
2. Select **Build a combination or sequence**. The builder replaces the list.
3. Select `1Lz`, then `1Lo`. The top row shows the selected jumps in order.
4. At the bottom, check `1Lz+1Lo` and **Table value 1.10**.
5. Select **Add connection**. To replace an entry, select **Replace**.
   The list opens again.
6. Select **Done**.

![The builder shows the pair, the jumps that can follow and the add button](images/connection.png)

You can also paste `1Lz+1Lo` in the element search field and select **Add connection**.

For a three-jump combination, select another `1Lo` before you add the connection.
The jump buttons and the add button keep their places. You can tap `1Lo` two times in quick succession.
If the service is slow, the builder uses the second tap when the next jumps are available.
A jump that cannot follow is pale and does nothing.
To remove one jump, select its button with the red **×** in the top row. The other jumps stay.
If the other jumps do not fit together, the builder tells you to remove a jump. You cannot add them.
For example, select `1Lz`, then `Eu`. The Euler requires another jump. No table value appears.
Select `1F` to complete the combination. The table value is 1.10.
To return to the list without a new entry, select the arrow at the top, press Escape or use Back.

The builder and **Exclusions** offer only [jumps](images/jump-parts.png) that lead to a complete connection.
They use the category, the jumps in **Ability** and the rotation preference.
For example, Adult Bronze permits only pairs with **1T** or **1Lo** as the second jump in the same direction.
Waltz stays in **Jumps** with a value of 0.00, but it is not a connection part in Bronze.
If you disable toe loop and loop in Bronze, no pair in the same direction is possible.
The builder then has no jumps and tells you to check **Ability**.
If you change a setting and the selected jumps in **Exclusions** are no longer possible, the builder clears them.
An exact exclusion does not remove a jump. The assessment shows a personal conflict if you add the excluded connection.

For a sequence, select `1Lz` followed by `1A`. Check the code `1Lz+1A+SEQ` and **Table value 1.70**.
You can also enter the full code in the search field.
The table value applies to the connection alone. Check the credited value in the program after insertion.
The planner assumes a direct step into the Axel. Adding two separate rows does not create a sequence.

## Exclude or restore a connection

1. In **Ability**, select **Exclusions**.
2. Select **Add exclusion**.
3. Select the jumps in order or enter the complete code.
4. Select **Exclude connection** for that code.
5. Check the [list of exclusions](images/phone-exclusion.png).
   The builder clears the parts and closes. Focus moves to **Restore connection**.

In Adult Gold, exclude `1Lz+1Lo` under **Jump combinations**.
The solo jumps and `1Lz+1Lo+1Lo` stay available.
Exclude `1Lz+1A+SEQ` separately. **Jump sequences** shows the direct step into the Axel.
The exclusion applies only to the same jump order and direct step assumption.

Each matching row stays in **Program** with its required status and a personal conflict.
To calculate [new suggestions](suggestions.md#exclude-a-connection-and-calculate-again), clear **Keep for suggestions** for each affected row.
To permit the connection again, select **Restore connection**.
This also works after a change to the category or limits.
To cancel the last exclusion, select **Undo exclusion** in the [message](#read-short-messages).
Neither action adds rows.

## Read short messages

A short message confirms an action. It appears [above the navigation buttons](images/save-scrolled.png).
The other controls keep their positions. A touch on the text operates the control below it.
In the element picker, the message is above **Done**.
In the search settings, the message is above **Calculate suggestions**.
During a selection for comparison, the message is at the top of the screen.

- A message without a button disappears after 3.5 seconds.
- A message with an undo button disappears after 10 seconds.
  It stays while the undo button has the keyboard focus or the pointer is on it.

After the message disappears, you can still undo the action:

| Action | How to undo it later |
| --- | --- |
| Adopt a suggestion | In **Program**, select **Undo** before the next edit. |
| Add an element | In **Program**, select **Undo** before the next edit, or open the row and select the trash can. |
| Exclude a connection | In **Exclusions**, select **Restore connection**. |

An error that needs an action stays on the page.

## Save and recover a workspace

The browser saves the open program automatically after each change. Only a failure gives a message.
When you select **Save version**, the [confirmation](images/save-320.png) appears as a [short message](#read-short-messages).
Use the same browser profile and site to open the program again.

The line below the title shows if the program differs from its [latest version](program-library.md#keep-a-version).
A program keeps its changes and its name without a version.
A different browser profile, host or port uses separate storage.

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

**Replace saved workspace with a new empty workspace** removes the damaged data and opens **My programs**.
A program in the list keeps its last stored state. Changes in the damaged data are not available.
Use it only if you want to discard the saved workspace. A successful save replaces the previous copy.
