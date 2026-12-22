# Free Skating category rules for 2026/27

[User guide](README.md) · [Manual entry](program.md) · [Suggestions](suggestions.md) · [Feature tests](category-tests.md)

Select the category before you select elements. The planner checks the technical content of a singles program.
It assumes that the skater meets the recognition conditions for each selected code.
It cannot verify the performance, duration or panel decisions from these codes.

The four Adult profiles use the announcement of 16 July 2026.
Senior Women and Senior Men use the same technical rules, effective 12 June 2026.
All six profiles use the Scale of Values in Communication 2786 of 2 June 2026.

## Read the rules of a category

1. Select the category name below the program title.
   A check mark identifies the current category in the [category list](images/categories.png).
   To read the rules of a different category, select that category first.
   If the program has elements, [make a copy or change the program](program-library.md#change-the-category-of-a-program).
2. In **Program**, open **Program menu** and select **Category rules**.
   The [Silver example](images/silver-rules.png) shows the season, jump limits, spin requirements and sequences.
3. Expand **Rules and scoring table** to see the sources for the category you selected.
   The [Bronze example](images/sources.png) shows the topic and page numbers for each published document.
   Each page reference occurs once for a document and edition. Its topics follow the page number.
   Page 11 has the topics jumps, spin types and levels, step sequences and choreography.
   Bronze does not permit a step sequence (`StSq`).
   Page 4 gives the order of application of the rules.
   For Adult categories, see **Application assumption** below the documents.
   The application assumes that each listed jump has a positive rotation count.
   This assumption comes from the application. The ISU documents give the competition rules.
   The [Senior example](images/senior-sources.png) gives Rule 610 for combinations and Rule 612 for jump sequences.
   Select **Open original source** to open the document in a separate tab.
   If a reference has no link, use the title and topic.
4. To close the rules, select **×** or touch the page outside the dialog.
   You can also use the browser Back button or press Escape.

The open program, personal settings, search and results stay available.

The list includes rules for construction, recognition and credit.
It excludes references that apply only to time, deductions or grades of execution.
For example, page 11 of the Adult announcement gives the Bronze jump and spin limits.
The list excludes the fall deduction on the same page. The library keeps all references.

To change the category, select its name in the list. The planner keeps the entries and personal settings.
It checks the program again and stops the previous search. You cannot use the old results.
Start a new search when you are ready.

For example, enter `1A` in Silver and select Bronze. Select **Rule and source**.
The [Axel finding](../evidence/234/bronze-axel.png) gives the Bronze jump restriction on page 11.

For example, enter `1F` in Bronze. Set Lutz to **Off**. Start a search.
You can read the Silver rules and return to the eight Bronze suggestions at 10.70 BV.
Select **Adult Silver** in the list. The Flip keeps its 0.50 BV.
The program is incomplete because it needs a spin in one position without a flying entry.

## Jump elements

Count a solo jump, a combination or a jump sequence as one jump element.
For repetitions, count each listed jump inside the element.
For example, `1Lz+1T` uses one jump element and one occurrence each of Lutz and toe loop.

| Category | Maximum jump elements | Permitted listed jumps | Axel required |
| --- | ---: | --- | --- |
| Adult Bronze | 4 | Singles except Axel | No |
| Adult Silver | 4 | All singles | No |
| Adult Gold | 5 | All singles, plus `2T`, `2S`, `2Lo` | No |
| Adult Masters | 5 | All singles and doubles | Yes |
| Senior Women | 6 | Singles through quadruples, plus solo quintuples except Axel | Yes |
| Senior Men | 6 | Singles through quadruples, plus solo quintuples except Axel | Yes |

The number gives the jump class. The letters identify the kind of jump.
`T` means toe loop, `S` Salchow, `Lo` loop, `F` flip, `Lz` Lutz and `A` Axel.
An Axel in a combination or sequence also meets the Axel requirement.

### Combinations and jump sequences

In Bronze, use at most one combination of two listed jumps. Bronze excludes jump sequences and the Euler (`Eu`).

In all other categories, apply these limits to the full program.

- Use at most two combinations or one combination and one jump sequence. A jump sequence alone is also permitted.
- Use at most three listed jumps in one of these elements. The other can contain only two.
- Use an Euler at most once, between listed jumps. It adds no base value (BV) and uses no listed jump place.
- If the program contains a jump sequence, keep the separate combination free of Euler.

A combination connects the landing and the next takeoff on the same foot.
For a jump sequence (`+SEQ`), plan a direct step from a listed jump into an Axel in second or third position.
An Axel directly after an Euler cannot supply that step.

| Example in Masters | Interpretation |
| --- | --- |
| `2F+1T` | Two listed jumps in a combination |
| `2F+1A+SEQ` | Direct step into the Axel |
| `2F+Eu+1A` | Combination with a turn on the same foot after the Euler |
| `2F+Eu+1A+SEQ` | Invalid sequence because it has no direct step from a listed jump into the Axel |

By default, the planner keeps one rotation direction within each element.
After a listed jump, the next jump in a combination can be a toe loop or loop.
After an Euler, it can be a Salchow, flip or Axel with a turn on the same foot.
Separate elements can have different directions.
If you allow mixed directions, the planner offers more connections. The category limits still apply.
See the [connection rules](../specs/planned-jump-domain.md) and [rotation table](../specs/rotation-preference-proposal.md).

### Repetitions

In every category, use each jump kind at most three times across all rotation classes.
For example, `1T`, `1T`, `2T` and `2T` exceed the limit in Gold.

- **Adult** — Use each exact listed jump at most twice.
  The Adult Technical Announcement of 16 July 2026 gives the applicable rules on page 4 and category limits on pages 8–11.
  The Sports Rules of 12 June 2026, Rule 612, page 71, give the credit rule for extra jumps.
  Count in skating order. Only the extra jump loses its value.
  In Bronze, enter `1T` three times. Select **Rule and source**.
  The [two sources](../evidence/234/bronze-repetition.png) give the limit on page 11 and the credit rule on page 71.
  The third jump gets 0.00. The total stays at 0.80.
  For example, Communication 2786 of 2 June 2026, page 2, gives 0.60 for `1Lz` and 0.40 for `1T`.
  After two solo `1T` jumps, `1Lz+1T` has a table value of 1.00 and a credit of 0.60.
  See the [source editions](../rule-sources.md) and [program example](program.md#edit-the-plan).
- **Senior** — Use each exact double, triple, quadruple or quintuple at most twice.
  Singles have only the limit for the jump kind.
  Repeat at most two different triple, quadruple or quintuple codes in total.
  Of these repeated codes, at most one can be a quadruple or quintuple.

In Senior, if both occurrences of the same triple, quadruple or quintuple are solos, the second earns 80% BV.
The editor shows this [reason below the second solo](../evidence/252/after/second-solo-390.png) (German image).
For example, the English text is **Second solo 3A · 80% of 8.00 = 6.40**.
If one of the two jumps is in a connection, both jumps keep the full value and the reason does not appear.
An extra jump has a category finding instead.
This credit rule permits a valid program with reduced BV.
For example, two solo `3A` jumps earn 8.00 and 6.40.

### Waltz jump

The Waltz jump always adds 0.00 BV. Its effect on the available places depends on the category.

| Category | Code | Effect |
| --- | --- | --- |
| Bronze | `W` | Standalone movement. It uses no jump element and no repetition. |
| Silver and Gold | `W` | The planner counts a downgraded single Axel. |
| Masters and both Senior profiles | `W(1A<<)` | The explicit downgrade meets the Axel requirement. A bare `W` has no supported classification. |

A downgraded Axel counts towards the `1A` repetition limit.
As a solo, it uses one jump element. In a connection, it uses one listed jump place.
For example, `W+1T` in Silver earns only the 0.40 for the toe loop.
In Bronze, search preserves each required `W`. Optional ignored movements do not create more alternatives.
See [Waltz counting and search](../specs/waltz-planning.md).

## Spins and sequences

Count the choreographic spin (`ChSp1`) in the spin total.
The step sequence (`StSq`) and choreographic sequence (`ChSq1`) each have a separate limit of one where permitted.
Neither uses a jump element.

| Category | Spin requirements and limits | Highest regular spin level | Other sequences |
| --- | --- | ---: | --- |
| Bronze | Up to two spins in one position, with or without a change of foot. No flying entry | 1 | Optional `ChSq1` |
| Silver | One spin in one position without flying entry. The optional second spin can be any eligible spin, including `ChSp1`. | 2 | Optional `ChSq1` |
| Gold | One nonflying combination with a change of foot, one flying spin with or without a change of foot, and `ChSp1` | 3 | Optional `StSq` through level 2 |
| Masters | One nonflying combination with or without a change of foot, one flying spin without a change of foot, and `ChSp1` | 4 | Optional `StSq` through level 4 |
| Senior Women and Men | One combination, one separate flying spin without a change of foot or position, and `ChSp1`. The combination can have a flying entry. | 4 | Both `StSq` through level 4 and `ChSq1` are required. |

Use different spin abbreviations. A change of level or the reduced value suffix `V` does not change the abbreviation.
For example, `CCoSp3` earns 3.60 and `CCoSp3V` earns 2.70. Both fill the same combination spin role.
`B` means Basic. The fixed `1` in `ChSp1` and `ChSq1` does not indicate a regular spin or step level.

The codes assume the required positions, revolutions and features. For example, `ChSp1` requires three consecutive revolutions on the same foot.
In Silver, also plan four total revolutions and two revolutions in a basic position.
`ChSq1` requires at least two different movements.
For a Gold step sequence, include a skating movement such as a spiral. Features 3, 4 and 5 give no level credit.

## Check a program against a known example

Use the default personal settings. Enter each code as a separate element in the order shown.
Each example passes the construction check and has no personal conflicts. The examples do not use all available places.

| Category | Elements in order | Credited BV |
| --- | --- | ---: |
| Bronze | `1Lz`, `SSpB`, `ChSq1` | 5.40 |
| Silver | `1A`, `CCoSp2`, `SSpB`, `ChSq1` | 8.90 |
| Gold | `2Lo`, `CCoSp3`, `FSSp2`, `StSq2`, `ChSp1` | 14.30 |
| Masters | `1A`, `CCoSp4`, `FSSp2`, `StSq4`, `ChSp1` | 15.70 |
| Senior Women | `3A`, `3A`, `CCoSp4`, `FSSp2`, `StSq4`, `ChSq1`, `ChSp1` | 32.50 |
| Senior Men | `3A`, `3A`, `CCoSp4`, `FSSp2`, `StSq4`, `ChSq1`, `ChSp1` | 32.50 |

Read the BV and the construction result separately.
For example, a Silver draft with only `1Lz` has 0.60 BV. It still needs a nonflying spin in one position.
The [automatic check](program.md#read-the-assessment) shows **Incomplete**.
A personal limit can also conflict with a valid category choice.

An exact total requires a resolved value for every element. A subtotal includes only the resolved values.
The planner does not automatically lower a level above the category limit.
The BV excludes grades of execution, time factors and deductions.

For the rule editions and the scope of each check, see the [Adult rules](../rules/isu-adult-2026-27.md),
[Senior rules](../rules/isu-senior-2026-27.md) and [construction checks](../specs/planning-compliance.md).
The repository tests cover the [six program examples](../../tests/theoretical_manual_planning.rs),
[reduced spin values](../../tests/planned_v_spins.rs) and [Waltz examples](../../tests/waltz_planning.rs).
