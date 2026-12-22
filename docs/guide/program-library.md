# Save and use programs

[User guide](README.md) · [Program entry](program.md) · [Suggestions](suggestions.md) · [Tests](program-tests.md#program-library-and-history)

## Keep a version

The browser saves each change to the open program automatically. Automatic storage does not create a version.
A version keeps one state of a program. You create it with **Save version**.
A later change does not change a saved version.

1. Open the program.
2. Open the [**Program menu**](images/program-menu.png) beside **Redo**.
3. Select **Save version**.

The line below the program title shows the category and the version state:

- **No version yet**: you did not save a version of this program.
- **Version 1**: the program is the same as its latest version. The number is the number of the latest version.
- **Version 1, changed**: the program is different. The browser keeps the changes, but they are not in a version.

An unchanged program does not need another version.
If the browser cannot store a change, a message replaces the version state.
To save a version, first [restore workspace storage](program.md#save-and-recover-a-workspace).

## Change the program name

1. In **Program menu**, select **Rename**.
2. Enter a **Program name**, for example *Evening skate*.
3. Select **Rename** in the [dialog](images/rename-program.png).

The title shows the new name. The browser saves the name immediately.
**Rename** changes only the name. It does not create a version.
In **My programs**, the [menu in each row](images/draft-menu.png) (three dots) has the same action.

To close a name dialog without changes, select **Cancel** or **×**. You can also touch the page outside the dialog, press Escape or use the Back button.
After Back, select Forward to open the dialog again with the text and category you entered.
This works while the program and the list stay the same. Check the inputs before you confirm them.
To see the [menu label](images/menu-label.png), move the pointer over the three dots or use Tab.

## Compare your programs

Select **Program planner** on the start page. The planner opens [**My programs**](images/library.png).
From an open program, select **My programs** at the left of the header.
In an [empty list](images/library-empty.png), select **New program**.

Favorites come first. The open program follows. Then the program with the most recent change comes first.
Each row shows the name, category, version state, **Credited BV**, check result and element codes.
The row shows the program with all its changes, also if they are not in a version.
**Latest version** gives the date and time of the last explicit save.
**Active** identifies the open program.

Select the active row to return to the editor. Your search and edit history stay available.
The active row uses the current [assessment](program.md#read-the-assessment).
The list and the training sheet use the same [symbols and colors](program.md#read-the-assessment) as the editor.

- **Category findings** gives the number of problems with category rules.
  The same repetition can affect more than one row and count as one finding.
  The check includes missing requirements.
- **Personal conflicts** gives the number of conflicts with your settings.
  These conflicts do not change the credited BV.

For example, enter the [six complete programs](categories.md) with the default limits.
Bronze has 5.40 BV, Silver 8.90, Gold 14.30 and Masters 15.70.
Senior Women and Senior Men each have 32.50 BV.
The app hides each count that is zero.
A program without elements shows **Empty** and no BV.

For example, save *Winter* in Adult Bronze with 1Lz, SSpB and ChSq1.
Change SSpB to SSp1. Select **My programs**.
The row shows 5.70 BV and **Version 1, changed**.
Open **Program menu** in the row. Select **Versions**. Version 1 still shows SSpB and 5.40 BV.

The app checks up to two programs at a time.
**Assessing…** means that the result is pending. **Unknown** means that a value is not available.
If you see **Input cannot be assessed**, check the category and element codes.
If you see **Assessment unavailable. Try again.**, check the service.
For the active program, open it and select **Try again**.
For other programs, open a program and return to **My programs**.
Until you reload the page, the app uses previous results for unchanged inputs.
These checks do not open a program or change versions, edit history or search results.

## Start or open a program

1. In **My programs**, select **New program**.
2. Select a **Category** in the [dialog](images/new-program.png). The app does not select one for you.
3. Keep the automatic name or enter a **Program name**.
4. Select **Create**. The button is available after you select a category.

The empty program opens immediately. It keeps the limits, rotation preference and exclusions of the last open program.
All other programs stay the same. For example, *26/27* in Adult Silver keeps its category and elements
when you create *Test* in Adult Gold. This does not depend on a saved version.

Select the row of a different program to open it. The program opens with its last changes.
For an earlier version, use the [version list](#open-an-earlier-version).

Before a program opens, the app checks it with the service.
If you change the open program or the list during this check, the app [stops the switch](images/switch-cancelled.png).
The current program stays open with your changes. Select the other program again.
If you leave the planner during the check, the app cancels the switch.
If storage is full during a switch, the original program stays open. The search and edit history stay available.
After you free space, use the recovery control and select the program again.
The display language stays the same. The change ends the previous search and starts a new edit history.

## Change the category of a program

Each program has one category. The line below the title shows it.
**Ability** also has this control. **Suggestions** shows the category without a control.

1. Select the category name below the program title.
2. Select a category in the [list](images/categories.png).
   An empty program changes immediately.
3. If the program has elements, [select what to change](images/change-category.png):
   - **Make a copy in Adult Gold** creates a program with the same elements in the new category.
     The original keeps its category, elements and versions.
   - **Change this program** keeps the elements and checks them with the new rules. Saved versions keep their category.
   - **Cancel** changes nothing.

For example, *26/27* in Adult Silver contains 1A. Select **Make a copy in Adult Gold**.
The copy has the name *26/27 · Adult Gold*. *26/27* stays in Adult Silver.
To reverse **Change this program**, select **Undo**.

## Open an earlier version

1. In **My programs**, open **Program menu** in the row of the program.
2. Select **Versions**. The number in parentheses gives the number of saved versions.
   A program without a version does not have this action.
3. In the [version list](images/versions.png), check the number, date, time, category and codes.
   The first version in the list has the mark **Latest**.
4. Select **Open version** for the applicable version.
   To return without changes, select **Back to my programs** or use the browser Back button.
5. If the program has changes without a version, select what to do with them:
   - **Save version first** keeps the changes in a new version. Then the earlier version opens.
   - **Discard changes** removes the changes. Then the earlier version opens.
   - **Cancel** changes nothing.

When you read versions, the open program, its edit history and the search results stay the same.
The editor uses the category and personal settings of the selected version.
The display language stays the same. All later versions stay in the list.
For example, open version 1 of *Winter* with 1Lz in Adult Silver.
Add 1A. Select **Save version**.
Version 3 now contains 1Lz and 1A. Version 2 still contains 1Lz and 1T in Adult Bronze.
If you save version 3 again without changes, the list still has three versions.

## Make a copy

1. In **Program menu**, select **Make a copy**.
   In **My programs**, each row has the same action.
2. Check the source in the [dialog](images/copy-program.png).
   The copy contains the current entries and settings of the source, also if they are not in a version.
3. Keep the automatic name or enter a **Program name**.
4. Select **Make a copy**.

The copy opens immediately and has **No version yet**. A change to the copy does not change the original.

For example, save *Winter* with 1T. Add 1S without a manual save.
Make a copy with the name *Summer*. Add 1Lo to *Summer*.
After a reload, *Summer* has 1T, 1S and 1Lo. *Winter* has 1T and 1S.

For a [suggestion](suggestions.md#use-a-program-and-undo-the-change), the app saves the copy and keeps the results open.

[Saved suggestion](images/variant.png) · [Compare the alternatives](suggestions.md#compare-the-alternatives)

Select the star to put a favorite first. The star becomes solid.
Select it again to remove the program from your favorites.
The focus stays on the same program.

## Remove and restore a program

1. In **My programs**, open **Program menu** in the row of the program.
2. Select **Move to trash**.
3. Check the name in the [confirmation](images/remove-program.png).
4. Select **Move**. To keep the program in the list, select **Cancel**.

**Trash** keeps the program with its versions and its changes.
If you remove the active program, no program is open. Select or create a program to continue.
If you remove a different program, the active program stays open.
If the save fails, the program and its versions stay available.
[Check browser storage](#local-storage) before you try again.

To recover a program, expand [**Trash**](images/trash.png) in **My programs**.
Select **Restore** beside the name. The program returns to the list with its versions and changes.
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

While the message is on the screen, [**Undo adoption**](suggestions.md#use-a-program-and-undo-the-change) has the same effect as **Undo**.
Select **Redo** to restore the adopted program.
The text fields and the open element catalog use their own keyboard controls.

## Take the plan to training

1. In **Program**, open **Program menu** and select **Training sheet**.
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
Return to **Program** to try again.
The text download [message](program.md#read-short-messages) identifies the requested file. Check the downloads in your browser.
It gives the base values for planning. It cannot give an official score.

[Training sheet](../evidence/237/training.png) · [Training on a phone](../evidence/237/phone-training.png)

## Local storage

Use the same browser profile and application address for access to saved programs.
The library stays in that browser. There is no account synchronization.
A text or PDF export is a copy for reading. You cannot import it as a workspace.

Programs from an earlier release stay in the list with their versions.
An unnamed draft from an earlier release becomes a program without a version.

If the list cannot open or another tab changes it, the open program stays visible.
You can check the codes and credited BV. You cannot save a version until you restore access.
If another tab changes the list, use **Reload library** before you save again.
If another tab changes the open program, automatic saves stop in this tab.
**Retry local workspace** reloads the page. This replaces your edits with the stored program and ends the search.
If storage is full, keep the page open and check the available storage.
If the list cannot be read, the app blocks writes to protect the saved data.
See [workspace recovery](program.md#save-and-recover-a-workspace) for problems with the open program.
