# Save and use programs

[User guide](README.md) · [Program entry](program.md) · [Suggestions](suggestions.md) · [Tests](program-tests.md#program-library-and-history)

## Keep a version

The browser saves the open draft automatically. A version keeps one state of a program in **Library**.
A change to the open program does not change a saved version.

1. In **My program**, open the [**Program menu**](images/program-menu.png) beside **Redo**.
2. Select **Rename**.
3. Enter a **Program name**, for example *Evening skate*.
4. Select **Rename** in the [dialog](images/rename-program.png).
5. Open **Program menu** again.
6. Select **Save version**.

In **Library**, open **Program menu** (three dots) in the applicable row. Select **Rename**.
A [draft without a version](images/draft-menu.png) has the same action.
To save a version from the list, select the active row. Then use **Program menu** in the editor.
To close a name dialog without changes, select **Cancel**, press Escape or use the Back button.
After Back, select Forward to open the dialog again with the text you entered.
This works while the draft and library stay the same. Check the name before you confirm it.

To see the [menu label](images/menu-label.png), move the pointer over the three dots or use Tab.
The program title shows the new name.
If the program has a saved version, **Rename** changes only the name.
The number of versions stays the same, even if you changed the entries.
To keep a separate copy in **Library**, select **Make a copy** in **Program menu**.
To start another program, select **New program** in the same menu.

If you save without a name, the app supplies a name.
An unchanged program does not need another version.
The active row shows the current category, name and entries. It can differ from the last saved version.
If the browser cannot save the workspace, this row still shows the draft and its assessment.
To save a version, first [restore workspace storage](program.md#save-and-recover-a-workspace).
A name alone gives an empty draft a separate row in **Library**.
For example, name the empty draft *Winter*. Start a new program with the name *Summer*.
The app saves *Winter* before it opens *Summer*.
To keep the name before a reload, select **Save version**. The draft can show **Changed since the last version** after a successful local save.

## Compare programs in Library

Select **Library**. In an [empty library](images/library-empty.png), select **New program** to enter a name.
If you have a [draft without a version](images/library-draft.png), use **Program menu** in its row to rename or copy it.
The app shows the name field only after you select an action.

Favorites come first. The most recent version comes first in each group.
Each row shows the name, category, **Credited BV**, check result and element codes.
**Latest version** gives the date and time of the last explicit save.
**Active** identifies the open program. The text after **Active** compares it with its latest version:

- **No version yet**: you did not save a version of this draft. The draft has a separate row.
- **Saved**: the open program is the same as its latest version.
- **Changed since the last version**: the open program is different. The browser keeps the changes, but they are not in a version.

Automatic storage does not create a version. To create one, select **Save version** in **Program menu**.
If the browser cannot store the draft, the row does not show **Saved**. Read the message above the page.

For example, select Adult Silver in an empty Adult Bronze draft. The row shows Adult Silver.
Select the active row to return to the editor. Your search and edit history stay available.
The active row uses the current [assessment](program.md#read-the-assessment).
For each other program, the app checks the latest saved version.

The library and the training sheet use the same [symbols and colors](program.md#read-the-assessment) as the editor.

- **Category findings** gives the number of problems with category rules.
  The same repetition can affect more than one row and count as one finding.
  The check includes missing requirements in drafts and versions from both earlier modes.
- **Personal conflicts** gives the number of conflicts with your settings.
  These conflicts do not change the credited BV.

For example, save the [six complete programs](categories.md) with the default limits.
Bronze has 5.40 BV, Silver 8.90, Gold 14.30 and Masters 15.70.
Senior Women and Senior Men each have 32.50 BV.
The app hides each count that is zero.
A version without elements shows **Empty** and no BV.

For example, save *Winter* in Adult Bronze with 1Lz, SSpB and ChSq1.
Change SSpB to SSp1. Open **Library**.
The active row shows 5.70 BV and **Changed since the last version**.
Open **Program menu** in the row. Select **Versions**. The latest version still shows SSpB and 5.40 BV.

The app checks up to two saved programs at a time.
**Assessing…** means that the result is pending.
For the active draft and saved versions, **Unknown** means that a value is not available.
If you see **Input cannot be assessed**, check the category and element codes.
If you see **Assessment unavailable. Try again.**, check the service.
For the active draft, select **Try again** in **My program**.
For other programs, leave **Library** and return to it.
Until you reload the page, the app uses previous results for unchanged inputs.
These checks do not open a program or change versions, edit history or search results.

![A favorite and the active program with its version state](images/library.png)

## Start or open a program

1. In **Library** or **Program menu**, select **New program**.
2. Check the category in the [dialog](images/new-program.png).
3. Keep the automatic name or enter a **Program name**.
4. Select **Create**.

The empty program opens immediately. It keeps the category, limits, rotation preference and exclusions.

Select the row of a different program to open its latest version.
For an earlier version, use the [version list](#open-an-earlier-version).

When you change programs, the app saves a changed draft before the switch.
The app checks the selected version with the service before it opens the program.
If you change the draft or library during this check, the app [stops the switch](images/switch-cancelled.png).
The current program stays open with your changes. Select the other program again.
If you leave the planner during the check, the app cancels the switch.
When you return to the planner, select the other program again.
If storage is full during a switch, the original program stays open. The search and edit history stay available. You can still adopt a selected suggestion.
After you free space, use the recovery control and select the program again.
The display language stays the same. The change ends the previous search and starts a new edit history.

## Open an earlier version

1. In **Library**, open **Program menu** in the row of the program.
2. Select **Versions**. The number in parentheses gives the number of saved versions.
3. In the [version list](images/versions.png), check the number, date, time, category and codes.
   The first version in the list has the mark **Latest**.
4. Select **Open version** for the applicable version.
   To return without changes, select **Back to library** or use the browser Back button.

The header has no category selector while you read versions. Each version shows its saved category.
When you read versions, the open program, its edit history and the search results stay the same.
Only **Open version** changes the open program.

The editor uses the category and personal settings of the selected version.
The display language stays the same. All later versions stay in the list.
For example, open version 1 of *Winter* with 1Lz in Adult Silver.
Add 1A. Select **Save version**.
Version 3 now contains 1Lz and 1A. Version 2 still contains 1Lz and 1T in Adult Bronze.
If you save version 3 again without changes, the list still has three versions.

## Make a copy

1. In **Program menu**, select **Make a copy**.
   In **Library**, open **Program menu** in the row of the draft or a saved program. Select **Make a copy**.
2. Check the source in the [dialog](images/copy-program.png).
   **Draft** identifies the open program with its current entries and settings.
   For a different program, the app uses the latest version.
3. Keep the automatic name or enter a **Program name**.
4. Select **Make a copy**.

The copy opens immediately with one version. A change to the copy does not change the original.

For example, save *Winter* with 1T. Add 1S without a manual save.
Make a copy with the name *Summer*. Add 1Lo to *Summer*.
After a reload, *Summer* has 1T, 1S and 1Lo. *Winter* has 1T and 1S.

For a [suggestion](suggestions.md#use-a-program-and-undo-the-change), the app saves the copy and keeps the results open.

[Saved suggestion](images/variant.png) · [Compare the alternatives](suggestions.md#compare-the-alternatives)

Select the star to put a favorite first. The star becomes solid.
Select it again to remove the program from your favorites.
The focus stays on the same program.

## Remove and restore a program

1. In **Library**, open **Program menu** in the row of the program.
2. Select **Move to trash**.
3. Check the name in the [confirmation](images/remove-program.png).
4. Select **Move**. To keep the program in the list, select **Cancel**.

For the active program, the app saves changes with the other versions in **Trash**.
The empty editor keeps the category, limits, rotation preference and exclusions.
A reload or a change to another program does not make a copy of the removed program.
If you then change the category, the empty draft appears in **Library**.
This also occurs if a different program has the same settings.
If the save fails, the draft and the saved versions stay available.
[Check browser storage](#local-storage) before you try again.
If you remove a different program, the active draft stays open.

To recover a program, expand [**Trash**](images/trash.png) in **Library**.
Select **Restore** beside the name. The program and its versions return to the list.
The active program stays the same. Select the restored row to open it.

## Undo and redo

The [history controls](images/editor-history.png) stay at the top when you scroll to the last element.
To see the name of each arrow, move the pointer over it or use Tab.
Select **Undo** (Ctrl+Z) or **Redo** (Ctrl+Y or Ctrl+Shift+Z).
On macOS, use Command instead of Ctrl.
The buttons apply to the open workspace. They include changes to the category, limits, exclusions and program.
A limit change keeps all entries. Undo restores the previous limit.
In **Ability**, the undo symbol has the name [**Undo ability change**](program.md#adjust-ability) after a limit change. It keeps later program edits. Ctrl+Z always reverses the last edit.
The history contains up to 100 changes. A new edit clears the redo list.
A reload or program switch clears the history.
Use **Restore** for a program in the trash. Use the version list for saved programs.

Before the next edit, [**Undo adoption**](suggestions.md#use-a-program-and-undo-the-change) has the same effect as **Undo**.
Select **Redo** to restore the adopted program.
The text fields and the open element catalog use their own keyboard controls.

## Take the plan to training

1. In **My program**, open **Program menu** and select **Training sheet**.
2. Check the program name, category, season, status and total base value.
3. Read the numbered rows in skating order. Each row gives the code, name and credited base value.
4. To print the program, select **Print / PDF**. To save a PDF, select a PDF destination if available.
   The [print view](../evidence/237/training-print.png) excludes controls and navigation.
5. For a plain text copy, select **Download text**.
6. Select **Back to program** to return to the editor.
   If you opened the sheet from **Program menu**, browser Back also returns to the editor.
   The **Program menu** button gets the focus.

The sheet, print view and text file use the same names and values.
For example, the first row in this [German text file](../evidence/237/Winter.txt) gives `1Lz`, **Lutz** and **0,60**.
The second row gives the spin level. **Basiswert** identifies the total.

You cannot edit the program on the sheet. Neither export saves a version.
For example, save the [Bronze program](program.md#check-a-bronze-program) at 5.40.
Change `SSpB` to `SSp1` without a new version.
The sheet, print view and text file show 5.70.
If you move the spin to the first row, all three show `SSp1`, `1Lz`, `ChSq1` in that order.

To practise steps, return to the start page. Select [**Step generator**](steps.md).
Practice keeps the program, its assessment, search results and saved versions.
**Download text** gives the program. **Download SVG** in the generator gives the tracing of the selected pass.

The sheet shows the current program, including changes since the last version.
After an edit, the sheet and the text file show the current check status.
**Assessing…** means that the check is in progress.
If the service fails, the sheet shows **Assessment unavailable. Try again.**
In both cases, the sheet and both exports keep the available element names.
A dash replaces each unknown value.
Return to **My program** to try again.
The text download message identifies the requested file. Check the downloads in your browser.
It gives the base values for planning. It cannot give an official score.

[Training sheet](../evidence/237/training.png) · [Training on a phone](../evidence/237/phone-training.png)

## Local storage

Use the same browser profile and application address for access to saved programs.
The library stays in that browser. There is no account synchronization.
A text or PDF export is a copy for reading. You cannot import it as a workspace.

If the library cannot open or another tab changes it, the active draft stays visible.
You can check the codes and credited BV. You cannot save a version until you restore access.
If another tab changes the library, use **Reload library** before you save again.
If another tab changes the draft, automatic saves stop in this tab.
**Retry local workspace** reloads the page. This replaces your edits with the stored draft and ends the search.
If storage is full, keep the page open and check the available storage.
If the library cannot be read, the app blocks library writes to protect the saved data.
See [workspace recovery](program.md#save-and-recover-a-workspace) for problems with the active draft.
