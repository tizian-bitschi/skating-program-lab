# Enter and check a program

[User guide](README.md) · [Category rules](categories.md) · [Suggestions](suggestions.md) · [Feature tests](program-tests.md)

The instructions use the English controls. Choose German, English or Russian under **Language**.
The app first uses the saved language, then a supported browser language. The fallback is English.
Element codes stay the same. Names, messages and number formats follow the selected language.

On a wide screen, scroll between the four areas. **My program** and **Suggestions** appear side by side.
Below 1100 CSS pixels, use the four buttons at the bottom.
Each area keeps its reading position while the page stays open.
You can change areas during a calculation.

## Check a Bronze program

Use an empty workspace with the default limits for this example.
If you have a saved plan, use a separate browser profile for the example.

1. Under **Category**, select **Adult Bronze**.
2. Select **Specify elements first**.
3. In **My program**, select **Add an element**.
4. Enter `Lutz` in **Find an element by name or code**.
5. Select **Add 1Lz**.

   ![The name Lutz finds the single jump 1Lz with a table value of 0.60](images/picker.png)

6. Open **Add an element** again.
7. Replace the search text with `SSp1`.
8. Select **Add SSp1**.
9. Use the same procedure to add `ChSq1`.
10. Select **Program is fully described**.

The assessment shows **Construction complies with category rules**.
The single Lutz, sit spin and choreographic sequence give 0.60 + 1.60 + 3.50 = **5.70 BV**.
A compliant program can have unused places.

![Adult Bronze program with three required entries and a credited BV of 5.70](images/bronze.png)

### Correct a violation

1. Add a second `SSp1`.
2. Expand **Category findings**.
3. Expand `spin-distinct-abbreviation`.

The total increases to **7.30 BV**, but the two spins have the same abbreviation.
A change of level alone cannot correct this violation.
Use **Open original source** to check the cited document where a link is available.

![The duplicate sit spin causes a violation. The finding identifies the code and the source page.](images/findings.png)

To correct the violation, select **×** on the second `SSp1` row.
Check that the total returns to **5.70** and the construction complies.

To check the selected profile, expand **Rules and scoring table** below the planning areas.
Compare the rule edition, table identifier and source locations with the event requirements.

![Bronze profile, technical announcement, scoring table and links to the original documents](images/sources.png)

## Edit the plan

Each row represents one occurrence of a whole element. Two identical rows are separate occurrences.

| Control | Effect |
| --- | --- |
| **Add an element** | Search by part of a translated name or code. Clear the query to see all available individual choices. Select **Done** or press Escape to close without adding an element. |
| **↑** or **↓** | Move one occurrence by one place. Its required status moves with it. Check the credited values again after a move. |
| **×** | Remove this row. The same element can appear in a later calculation. |
| **Required for calculation** | Keep this occurrence in suggestions. Clear the box to permit replacement. Both types of rows still count in the manual assessment. |
| **Program is fully described** | Check the complete plan, including missing requirements. Clear the box to work on a draft. This control does not start a search. |
| **Calculate around required elements** | [Start a search](suggestions.md) that can move required elements and replace all other entries. |

Wait for **Assessing…** to finish after each edit. The picker shows table values.
The program shows credited values for the current order. A dash means that no value is available.
A value of 0.00 is a known value.

- **Draft** permits omissions. Check the findings for problems that already apply.
- **Construction breaks category rules** means the complete plan has a violation. Expand **Category findings**.
- **Personal conflicts** identify a limit or preference. Check these separately from the category findings.
- **Input cannot be assessed** gives no verdict. Check the category and the selected codes.
- If assessment or repertoire loading fails, check the service. Select **Try again**.

## Adjust ability

Select the category first. A category change keeps existing rows, personal settings and exclusions.
The app checks the plan again. A choice from the previous category can now be invalid.

In **Ability**, move each slider to the highest choice you want to permit.
Lower eligible choices remain available. **Off** disables the form.
**Unavailable** means that the category does not offer the form.
The slider shows the highest permitted choice under both limits.
A lower category maximum does not erase a higher saved personal maximum.

| Group | Settings |
| --- | --- |
| **Jumps** | Set Toe loop, Salchow, Loop, Flip, Lutz and Axel separately. The scale uses jump classes. A single Axel is **Single**. |
| **Spins** | Set each of the 20 forms separately. Each of five spin types has variants with or without a flying entry and a change of foot. **Basic** permits a basic spin. The same ceiling applies to eligible reduced-value variants. |
| **Steps & choreography** | Set the step sequence from Basic through the permitted levels. Enable or disable the choreographic sequence, choreographic spin and Waltz jump separately. |

Use the arrow keys for one increment. Press Home for **Off** or End for the highest available setting.
When you drag a slider, the value is a preview until you release it.

[Desktop sliders](../evidence/168/ability-1280-en.png) · [Phone sliders](../evidence/168/jumps-390-en.png) · [Removal message](../evidence/168/removal-390.png)

**A reduction can remove required entries.** After assessment, the app removes each affected whole row.
For example, disabling Loop removes both copies of `1Lz+1Lo` if you entered it twice.
It does not convert them to solo Lutz jumps. In Silver and Gold, disabling Axel also disables the downgraded Waltz choice.

Check the list of removed codes. Select **Undo ability change** to restore the last setting and the rows removed by that setting.
Later manual edits remain. A second slider change replaces this undo.
A category change, exclusion edit or adoption clears it.

## Connect jumps

Use **More options** in **Ability** to enable **Allow mixed rotation directions within a connection**.
The default uses one direction within each connection. This preference does not link separate solo jumps.
See [jump rules and Euler examples](categories.md#combinations-and-jump-sequences).

For this example, select **Adult Gold** with Lutz and Loop enabled.

1. In **My program**, select **Add an element**.
2. Expand **Build a connection**.
3. Under **Find a part by name or code**, select `1Lz`.
4. Select `1Lo`.
5. To finish the pair, select **Add connection 1Lz+1Lo**.

![The builder offers the pair and also shows possible next parts](images/connection.png)

For a three-jump combination, select another `1Lo` before you add the connection.
To change a part, select its code in the top row. This removes that part and all later parts.
Select **Start again** to clear the entire connection.

For a sequence, select `1Lz` followed by `1A`. Check the code `1Lz+1A+SEQ`.
The planner assumes a direct step into the Axel. Adding two separate rows does not create a sequence.

## Exclude or restore a connection

1. Open **Exclusions**.
2. Expand **Excluded connections**.
3. Select the parts as in the connection builder.
4. Select **Exclude connection** for the exact code.
5. Check the number of removed occurrences.

You can also exclude a connection from a suggestion or comparison.
The exclusion removes every matching row, including required rows.
It keeps the individual jumps and longer connections available.
The exact identity includes jump order and the direct-step assumption.

| Goal | Action |
| --- | --- |
| Reverse the last exclusion and recover removed rows | Select **Undo exclusion** while it is available. |
| Permit the connection again without inserting rows | Select **Restore connection** in the list. This works even if the category or limits now hide the choice. |
| See new results after either change | Select **Update suggestions**. |

[Sequence exclusion](../evidence/167/sequence-390.png) · [Undo exclusion](../evidence/167/undo-390.png)

## Save and recover a workspace

Check for **Workspace saved on this browser.** The app saves one workspace in local browser storage.
It has no account sync or list of earlier versions. A different browser profile, host or port uses separate storage.

| After reload | What to expect |
| --- | --- |
| Restored inputs | Category, rule and table editions, ability, rotation preference, exact exclusions and language |
| Restored program | Codes, order, occurrence identities, required flags and draft or complete state, including adopted entries |
| Calculated again | Ordinary assessment of the restored program |
| Lost | Search session access, results, comparison and undo history. Start a calculation to get suggestions again. |

If saving fails, the previous saved copy remains. Keep the page open.
After you restore storage access or free space, select **Retry local workspace** to save current edits.

If loading fails, retry loads the saved copy again. This can replace edits made in memory.
Check access to the service and the availability of the saved category and editions.
The app does not silently substitute another category.

**Replace saved workspace with a new empty workspace** clears the current plan and restrictions.
Use it only if you want to discard the saved workspace. A successful save replaces the previous copy.
