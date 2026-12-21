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

In **Library**, expand **Edit** for a saved program. Select the pencil to change its name.
To close a name dialog without changes, select **Cancel**, press Escape or use the Back button.

To see the [menu label](images/menu-label.png), move the pointer over the three dots or use Tab.
You can also enter the name directly above the list.
If the program has a saved version, press Enter to change only the name.
The number of versions stays the same, even if you changed the entries.
To keep a separate copy in **Library**, select **Make a copy** in **Program menu**.
To start another program, select **New program** in the same menu.

If you save without a name, the app supplies a name.
An unchanged program does not need another version.
The active row shows the current category, name and entries. It can differ from the last saved version.
If the browser cannot save the workspace, this row still shows the draft and its assessment.
To save a version, first [restore workspace storage](program.md#save-and-recover-a-workspace).
For a new draft, use **Save version** to keep the name. The draft can show **Changed since the last version** after a successful local save.

## Compare programs in Library

Select **Library**. Favorites come first. The most recent version comes first in each group.
Each row shows the name, category, **Credited BV**, check result and element codes.
**Last saved** gives the date and time of the latest version.
**Active** identifies the open draft. A changed draft without a version has a separate row.
For example, select Adult Silver in an empty Adult Bronze draft. The row shows Adult Silver.
Select the active row to return to the editor. Your search and edit history stay available.
The active row uses the current [assessment](program.md#read-the-assessment).
For each other program, the app checks the latest saved version.

- **Category findings** gives the number of problems with category rules.
  The same repetition can affect more than one row and count as one finding.
  The check includes missing requirements in drafts and versions from both earlier modes.
- **Personal conflicts** gives the number of conflicts with your settings.
  These conflicts do not change the credited BV.

For example, save the [six complete programs](categories.md) with the default limits.
Bronze has 5.40 BV, Silver 8.90, Gold 14.30 and Masters 15.70.
Senior Women and Senior Men each have 32.50 BV.
The app hides each count that is zero.

For example, save *Winter* in Adult Bronze with 1Lz, SSpB and ChSq1.
Change SSpB to SSp1. Open **Library**.
The active row shows 5.70 BV and **Changed since the last version**.
Expand **Edit** beside **Versions**. The latest version still shows SSpB and 5.40 BV.

The app checks up to two saved programs at a time.
**Assessing…** means that the result is pending.
For the active draft and saved versions, **Unknown** means that a value is not available.
If you see **Input cannot be assessed**, check the category and element codes.
If you see **Assessment unavailable. Try again.**, check the service.
For the active draft, select **Try again** in **My program**.
For other programs, leave **Library** and return to it.
Until you reload the page, the app uses previous results for unchanged inputs.
These checks do not open a program or change versions, edit history or search results.

![A favorite and the active draft](images/library.png)

## Start or open a program

1. In **Library** or **Program menu**, select **New program**.
2. Check the category in the [dialog](images/new-program.png).
3. Keep the automatic name or enter a **Program name**.
4. Select **New program**.

The empty program opens immediately. It keeps the category, limits, rotation preference and exclusions.

Select the row of a different program to open its latest version.
For an earlier version, expand **Edit** beside **Versions**. Select **Open version** for the applicable date and time.

When you change programs, the app saves a changed draft before the switch.
The app checks the selected version with the service before it opens the program.
If storage is full during a switch, the original program stays open. The search and edit history stay available.
After you free space, use the recovery control and select the program again.
The display language stays the same. The change ends the previous search and starts a new edit history.
Select **Save version** to keep an earlier version as the latest one after you change it.

## Make a copy

1. In **Program menu**, select **Make a copy**.
   In **Library**, expand **Edit** for a saved program and select **Make a copy**.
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
To remove a program and its versions, expand **Edit**. Select **Move to trash**. Check the name and select **Move**.
The open entries stay in the workspace if you remove the active program.
To recover a program, expand **Trash** and select **Restore**.

## Undo and redo

The [history controls](images/editor-history.png) stay at the top when you scroll to the last element.
Select **Undo** (Ctrl+Z) or **Redo** (Ctrl+Y or Ctrl+Shift+Z).
On macOS, use Command instead of Ctrl.
The buttons apply to the open workspace. They include changes to the category, limits, exclusions and program.
A limit change keeps all entries. Undo restores the previous limit.
The history contains up to 100 changes. A new edit clears the redo list.
A reload or program switch clears the history.
Use **Restore** for a program in the trash. Use the version list for saved programs.

Before the next edit, [**Undo adoption**](suggestions.md#use-a-program-and-undo-the-change) has the same effect as **Undo**.
Select **Redo** to restore the adopted program.
The text fields and the open element catalog use their own keyboard controls.

## Take the plan to training

1. In **My program**, open **Program menu** and select **Training sheet**.
   On a phone, you can also select **More** and then **Training sheet**.
2. Check the name, category, program status and order.
3. Select **Print / PDF** for the browser print dialog. Select a PDF destination if available.
4. For a plain text copy, select **Download text**.

To practise steps, return to the start page. Select [**Step generator**](steps.md).
Practice keeps the program, its assessment, search results and saved versions.
**Download text** gives the program. **Download SVG** in the generator gives the tracing of the selected pass.

The sheet shows the current program, including changes since the last version.
After an edit, the sheet and the text file show the current check status.
**Assessing…** means that the check is in progress.
If the service fails, the sheet shows **Assessment unavailable. Try again.**
In both cases, a dash replaces each unknown value.
Return to **My program** to try again.
The text download message identifies the requested file. Check the downloads in your browser.
It gives the base values for planning. It cannot give an official score.

[Training sheet](images/training.png) · [Training on a phone](images/phone-training.png)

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
