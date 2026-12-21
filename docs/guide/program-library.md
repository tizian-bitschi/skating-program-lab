# Save and use programs

[User guide](README.md) · [Program entry](program.md) · [Suggestions](suggestions.md) · [Tests](program-tests.md#program-library-and-history)

## Keep a version

The browser saves the open draft automatically. A version keeps one state of a program in **Library**.
A change to the open program does not change a saved version.

1. In **My program**, open the [**Program menu**](images/program-menu.png) beside **Redo**.
2. Select **Rename**.
3. Enter a **Program name**, for example *Evening skate*.
4. Open **Program menu** again.
5. Select **Save version**.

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

Select **Library**. Read the category and **Credited BV** for each program.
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
Each program has zero category findings and zero personal conflicts.

The app checks up to two saved programs at a time.
**Assessing…** means that the result is pending.
For the active draft and saved versions, **Unknown** means that a value is not available.
If you see **Input cannot be assessed**, check the category and element codes.
If you see **Assessment unavailable. Try again.**, check the service.
For the active draft, select **Try again** in **My program**.
For other programs, leave **Library** and return to it.
Until you reload the page, the app uses previous results for unchanged inputs.
These checks do not open a program or change versions, edit history or search results.

![A program, a copy and the controls for earlier versions](images/library.png)

## Start or open a program

To name the next program, enter its name in the toolbar. Select **New program** for an empty draft with the current category, limits, rotation preference and exclusions.
Select **Open** for the last version of a program.
For an earlier version, expand **Edit** beside **Versions**. Select **Open version** for the applicable date and time.

When you change programs, the app saves a changed draft before the switch.
The app checks the selected version with the service before it opens the program.
If storage is full during a switch, the original program stays open.
After you free space, use the recovery control and select the program again.
The display language stays the same. The change ends the previous search and starts a new edit history.
Select **Save version** to keep an earlier version as the latest one after you change it.

## Make a copy

Check the source after **Make a copy**. Each copy starts a separate program with one version.
The original program stays open.

- In **Library**, select **Make a copy** with **Draft** to copy the open entries and settings.
  For a named program, you can enter a name for the copy first.
- For a different program, expand **Edit**. Select **Make a copy** with its name to copy its latest version.
- For a suggestion, expand the program. Select **Make a copy** with the correct suggestion number.

For example, save *Winter* with 1T. Make a copy.
Select the pencil beside *Winter · Copy*. Enter *Summer* and select **Rename**.
Add 1S to *Winter* and select **Save version**. *Summer* still contains only 1T.

[Saved suggestion](images/variant.png) · [Compare the alternatives](suggestions.md#compare-the-alternatives)

Select the star to put a favorite first. The star becomes solid.
Select it again to remove the program from your favorites.
The focus stays on the same program.
To remove a program and its versions, select **Move to trash**. Check the name and select **Move**.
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

The separate **Undo adoption** button restores the previous program until the next edit.
The text fields and the open element catalog use their own keyboard controls.

## Take the plan to training

1. In **My program**, open **Program menu** and select **Training sheet**.
2. Check the program name, category, season, status and total base value.
3. Read the numbered rows in skating order. Each row gives the code, name and credited base value.
4. To print the program, select **Print / PDF**. To save a PDF, select a PDF destination if available.
   The [print view](images/training-print.png) excludes controls and navigation.
5. For a plain text copy, select **Download text**.
6. Select **Back to program** to return to the editor.
   If you opened the sheet from **Program menu**, browser Back also returns to the editor.
   The **Program menu** button gets the focus.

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

[Training sheet](images/training.png) · [Training on a phone](images/phone-training.png)

## Local storage

Use the same browser profile and application address for access to saved programs.
The library stays in that browser. There is no account synchronization.
A text or PDF export is a copy for reading. You cannot import it as a workspace.

If another tab changes the library, use **Reload library** before you save again.
If another tab changes the draft, automatic saves stop in this tab.
**Retry local workspace** reloads the page. This replaces your edits with the stored draft and ends the search.
If storage is full, keep the page open and check the available storage.
If the library cannot be read, the app blocks library writes to protect the saved data.
See [workspace recovery](program.md#save-and-recover-a-workspace) for problems with the active draft.
