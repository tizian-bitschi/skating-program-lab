# Feature coverage and screenshot index

[User guide](README.md) · [Browser instructions](program.md) · [Library](library.md)

## Find the test for a feature

| Area | Expected results and named tests |
| --- | --- |
| Browser workspace | [Program entry, assessment, ability, exclusions and recovery](program-tests.md) |
| Suggestions | [Calculation, comparison, adoption and search failures](suggestion-tests.md) |
| Free Skating rules | [Six profiles, jump counts, spins, sequences and credit](category-tests.md) |
| Rust library | [Selection, technical evidence, scoring, replay, search and ordered completion](library-tests.md) |

Each row in these four tables gives a result that a user or caller can check.
For a new feature, add a row with the expected result and the exact test name.
Use the source title for a test with parameters.
Run `python tools/check_guide_tests.py` from the repository root.
This check detects missing test references and renamed tests.
Review the assertions separately. A link alone cannot establish that a test detects incorrect behavior.

## Documentation review

The review covers the application and library at commit `35e049b`.
The [requirements](../requirements.md) describe an earlier scope that excludes the browser and storage.
The [implementation status](../implementation-status.md) includes both.
The original [repertoire report](../c2-repertoire.md) predates the saved workspace.
The [acceptance report](../c2-acceptance.md) also contains observations from earlier layouts.

The project already had detailed rule sources, API contracts and test reports.
A reader had to combine them to determine which controls to use, what could remove a required entry,
and which results would survive a reload. The guide now covers those decisions in task order.
Use the reports for the conditions of each test. Use the guide for the current workflow.

## Browser feature inventory

| Feature and boundary | Instructions | Verification |
| --- | --- | --- |
| [Read the rules or change the category](categories.md#read-the-rules-of-a-category) | Keep the current search when you read the rules. | [Category tests](category-tests.md#read-and-select-a-category) |
| Application assumption for Adult jumps and separate competition rules | [Read the rules](categories.md#read-the-rules-of-a-category) | [Source tests](program-tests.md#choose-a-profile-and-use-the-workspace) and [correction D](../239-sources.md) |
| Sources for construction, recognition and credit by category and edition | [Read the rules](categories.md#read-the-rules-of-a-category) | [Source links](program-tests.md#choose-a-profile-and-use-the-workspace) and [findings](program-tests.md#enter-and-assess-a-program) |
| Six categories, versioned rules, table, source links, three languages | [Start and inspect a plan](program.md) | [Choose a profile and use the workspace](program-tests.md#choose-a-profile-and-use-the-workspace) |
| List of programs, three planner areas, one header, clear return actions, browser history and keyboard focus | [Start page](README.md#choose-a-task) and [workspace](program.md) | [Choose a profile and use the workspace](program-tests.md#choose-a-profile-and-use-the-workspace) |
| Empty editor, program menu, rename without a new version, required entries and history | [Edit the plan](program.md#edit-the-plan) and [program menu](program-library.md#keep-a-version) | [Editor tests](program-tests.md#enter-and-assess-a-program) |
| Reason, table value and percentage for the second identical Senior solo | [Senior rules](categories.md) | [Category tests](category-tests.md#repetitions-and-waltz) |
| Jump classes in codes, spin levels, names and credited values | [Read a row](program.md#use-the-program-editor), [compare](suggestions.md#compare-the-alternatives) and [export](program-library.md#take-the-plan-to-training) | [Element names](program-tests.md#enter-and-assess-a-program) and [correction B](../237-element-names.md) |
| Connection builder with fixed jump buttons, removal of one jump and fast taps | [Connect jumps](program.md#connect-jumps) | [Program entry tests](program-tests.md#connect-jumps-and-exclude-exact-connections) |
| Calculation button in view with a long program, and calculation commands in one row | [Start a calculation](suggestions.md#start-a-calculation) | [Suggestion tests](suggestion-tests.md#search-settings) |
| First free name for a new program | [Check a Bronze program](program.md#check-a-bronze-program) | [Program library tests](program-tests.md#program-library-and-history) |
| Message after an addition, undo of the last addition and search controls | [Correct the last addition](program.md#correct-the-last-addition) | [Program entry tests](program-tests.md#enter-and-assess-a-program) |
| Phone icons, current page, addition and replacement of one occurrence | [Use the picker](program.md#check-a-bronze-program) | [Navigation and entry tests](program-tests.md#choose-a-profile-and-use-the-workspace) |
| Tool selection, language and keyboard return | [Start page](README.md#choose-a-task) | [Step patterns](program-tests.md#step-patterns) |
| Back arrow label on hover and keyboard focus | [Practice settings](steps.md) | [Step patterns](program-tests.md#step-patterns) |
| Practice without a program, help and preservation of old notes | [Step generator](steps.md) | [Step patterns](program-tests.md#step-patterns) |
| One tap or one key to select a step condition | [Step types](steps.md) | [Step patterns](program-tests.md#step-patterns) |
| S patterns, free patterns, required steps, repeat sides and length controls with button names | [Step generator](steps.md) | [Step patterns](program-tests.md#step-patterns) |
| Change of foot at the end of a pass with one-foot steps | [Change foot at the end](steps.md#change-foot-at-the-end) | [Step patterns](program-tests.md#step-patterns) |
| Mirrored repeat on the other foot | [Repeat on the other side](steps.md#repeat-on-the-other-side) | [Step patterns](program-tests.md#step-patterns) |
| Entry and exit edge labels and the edge legend | [Read the tracing](steps.md#read-and-save-the-step-tracing) | [Step patterns](program-tests.md#step-patterns) |
| Step count, start edge and end edge of the selected pass | [Practise on a phone](steps.md#practise-on-a-phone) | [Step patterns](program-tests.md#step-patterns) |
| Previous pattern, stored settings and pattern | [Change a pattern](steps.md#change-a-pattern) | [Step patterns](program-tests.md#step-patterns) |
| Pattern code, shared link and entry of a code | [Share a pattern](steps.md#share-a-pattern) | [Step patterns](program-tests.md#step-patterns) |
| Number of possible patterns and position of the current pattern | [Step generator](steps.md) and [Change a pattern](steps.md#change-a-pattern) | [Step patterns](program-tests.md#step-patterns) |
| Different next pattern, all patterns before a repetition and the message for one pattern | [Change a pattern](steps.md#change-a-pattern) | [Step patterns](program-tests.md#step-patterns) |
| Next pattern, instructions for the input device, swipe to the left, cancellation and service failure | [Change a pattern](steps.md#change-a-pattern) | [Step patterns](program-tests.md#step-patterns) |
| Phone practice, menu for more actions, full tracing, pass selection and return from settings | [Practise on a phone](steps.md#practise-on-a-phone) | [Step patterns](program-tests.md#step-patterns) |
| Full semicircles without a step, held edges and step count | [Glide on a lobe](steps.md#glide-on-a-lobe) | [Step patterns](program-tests.md#step-patterns) |
| Start arrow, size of short tracings, Three Turn and Bracket points, step codes in each language and long patterns | [Read the tracing](steps.md#read-and-save-the-step-tracing) | [Step patterns](program-tests.md#step-patterns) |
| Step tracings, circular arcs, Rocker, Counter and Choctaw marks, entry edges, repeat view and SVG download | [Read and save the tracing](steps.md#read-and-save-the-step-tracing) | [Step patterns](program-tests.md#step-patterns) |
| Four group buttons, direct Bronze jump selection and rotation below the jump limits | [Adjust ability](program.md#adjust-ability) | [Group selection and Bronze jumps](program-tests.md#set-personal-limits) |
| Category limits, separate spin variants, jump classes, rotation preference, steps, choreography, group changes, personal conflicts and undo | [Ability](program.md#adjust-ability) | [Set personal limits](program-tests.md#set-personal-limits) |
| Program title, credited value, check result, entry actions and save confirmation | [Program editor](program.md#use-the-program-editor) | [Winter and the program menu](program-tests.md#enter-and-assess-a-program) |
| Dialogs at the bottom edge of a phone, close button and touch outside | [Move between the areas](program.md) | [Dialogs](program-tests.md#program-library-and-history) |
| Short messages with undo that move no control | [Read short messages](program.md#read-short-messages) | [Messages](program-tests.md#program-library-and-history) |
| Direct replacement of an affected occurrence or whole connection, movement, removal and undo | [Correct a violation](program.md#correct-a-violation) | [Occurrence tests](program-tests.md#enter-and-assess-a-program) |
| Automatic checks with a symbol, text and color for each result, missing requirements and violations, grouped findings, personal conflicts and original sources | [Read the result](program.md#read-the-assessment) | [Assessment tests](program-tests.md#enter-and-assess-a-program) |
| Element lookup, duplicates, requirements, order, draft, complete plan, credited values and findings | [Editor](program.md#edit-the-plan) | [Enter and assess a program](program-tests.md#enter-and-assess-a-program) |
| Only parts with a complete connection, table values, part removal, undo and replacement of a connection | [Connect jumps](program.md#connect-jumps) | [Builder tests](program-tests.md#connect-jumps-and-exclude-exact-connections) |
| Separate lists for combinations and sequences, required conflicts, release and undo | [Exclude or restore](program.md#exclude-or-restore-a-connection) | [Exact exclusions](program-tests.md#connect-jumps-and-exclude-exact-connections) |
| Rotation direction, combinations, sequences, Euler and exact exclusions | [Connections](program.md#connect-jumps) | [Connect jumps and exclude exact connections](program-tests.md#connect-jumps-and-exclude-exact-connections) |
| [Correct an extra jump](program.md#edit-the-plan) | [Adult credit](categories.md#repetitions) | [Browser](program-tests.md#enter-and-assess-a-program) and [library](category-tests.md#repetitions-and-waltz) |
| Eligibility, repetitions, required roles, reduced values and zero credit | [Category tables](categories.md) | [Profiles and base value](category-tests.md#profiles-and-base-value) |
| Search settings, results, Back and Forward, suggestion numbers and the eight Bronze compositions | [Start a calculation](suggestions.md#start-a-calculation) | [Proof and collection](suggestion-tests.md#proof-and-collection) |
| Partial and final counts, filter counts and the connection type below each applicable code | [Read the list](suggestions.md#compare-the-alternatives) | [Cards and comparison](suggestion-tests.md#cards-and-comparison) |
| Maximum proof, alternatives, pause, continue, cancel, retry and session loss | [Calculation](suggestions.md) | [Proof and collection](suggestion-tests.md#proof-and-collection) |
| Compare one or more suggestions with your current program | [Select your program](suggestions.md#compare-the-alternatives) | [Cards and comparison](suggestion-tests.md#cards-and-comparison) |
| Short and full lists with each difference once, including repeated elements and changes in credit | [Eight Bronze programs](suggestions.md#example-with-eight-bronze-programs) | [Cards and comparison](suggestion-tests.md#cards-and-comparison) |
| All codes in each summary, comparison button above navigation, visible actions after each selection, selection across pages and filters, removal of hidden selections and keyboard focus | [Comparison](suggestions.md#compare-the-alternatives) | [Cards and comparison](suggestion-tests.md#cards-and-comparison) |
| Exclusion from results, outdated values and recalculation | [Calculate suggestions](suggestions.md#exclude-a-connection-and-calculate-again) | [Exclusion and recalculation](suggestion-tests.md#exclusion-and-recalculation) |
| Adoption from the list or comparison, required occurrences, undo and redo in the program history | [Adoption](suggestions.md#use-a-program-and-undo-the-change) | [Adoption and undo](suggestion-tests.md#adoption-and-undo) |
| Complete or improve the program | [Select a goal](suggestions.md#complete-or-improve-the-program) | [Search settings](suggestion-tests.md#search-settings) |
| Reason for a blocked calculation beside the button | [Start a calculation](suggestions.md#start-a-calculation) | [Search settings](suggestion-tests.md#search-settings) |
| Category for the first program | [Choose a task](README.md#choose-a-task) | [Workspace tests](program-tests.md#workspace-controls) |
| Program menu symbols, dismissal and one execution for each action | [Program menu](program-library.md) | [Program library and history](program-tests.md#program-library-and-history) |
| Active limits, exclusions and category rules | [Check the search settings](suggestions.md#check-the-search-settings) | [Search settings](suggestion-tests.md#search-settings) |
| Check required entries, release a repeated jump and review search diagnostics | [Check the required entries](suggestions.md#check-the-required-entries) and [recovery](suggestions.md#recover-from-a-problem) | [Conflict recovery](suggestion-tests.md#conflict-recovery) |
| Check settings before calculation and select one occurrence or a whole connection | [Release one occurrence](suggestions.md#release-one-occurrence) | [Release and undo](suggestion-tests.md#release-and-undo) |
| Local save, reload, invalid data and recovery | [Workspace recovery](program.md#save-and-recover-a-workspace) | [Save and recover the workspace](program-tests.md#save-and-recover-the-workspace) |
| Category, permitted elements and search objective on an empty plan | [Choose a task](README.md#choose-a-task) | [Workspace tests](program-tests.md#workspace-controls) |
| Two starting points, group controls, limits and browser history | [Workspace](program.md) | [Workspace tests](program-tests.md#workspace-controls) |
| Continuous entry, reading and editing, retention summary, guided corrections and automatic checks | [Editor](program.md#edit-the-plan) | [Editor tests](program-tests.md#workspace-controls) |
| Partial and final counts, common BV, delivery order and filter reset | [Calculation status](suggestions.md#read-the-calculation-status) and [filters](suggestions.md#compare-the-alternatives) | [Proof and collection](suggestion-tests.md#proof-and-collection) and [result controls](suggestion-tests.md#result-controls) |
| Differences by row, code filter, selection, comparison history, single warning and restart | [Compare programs](suggestions.md#compare-the-alternatives) | [Result tests](suggestion-tests.md#result-controls) |
| Changes to the draft or tool during a program switch | [Start or open a program](program-library.md#start-or-open-a-program) | [Program library and history](program-tests.md#program-library-and-history) |
| Name dialogs and actions for a program without a version | [Library](program-library.md#compare-your-programs) | [Program library and history](program-tests.md#program-library-and-history) and [checks for G](../evidence/243/README.md) |
| Names for new programs, copies and suggestions, automatic names, cancellation and Forward | [New program](program-library.md#start-or-open-a-program) and [suggestion copy](suggestions.md#use-a-program-and-undo-the-change) | [Program library and history](program-tests.md#program-library-and-history) |
| Separate state for each program, category decision and earlier versions | [Change the category](program-library.md#change-the-category-of-a-program) and [ADR 0007](../adr/0007-program-state.md) | [Program library and history](program-tests.md#program-library-and-history) |
| Active program and version states | [Compare programs](program-library.md#compare-your-programs) | [Program library and history](program-tests.md#program-library-and-history) |
| Draft status, versions, independent copies, rename and changes in another tab | [Make a copy](program-library.md#make-a-copy) | [Program library and history](program-tests.md#program-library-and-history) |
| Active row, return to the editor, latest versions, credited BV and separate counts | [Compare programs](program-library.md#compare-your-programs) | [Program checks](program-tests.md#program-library-and-history) |
| Numbered versions, the saved category of each version, earlier settings and later changes | [Open an earlier version](program-library.md#open-an-earlier-version) | [Program library and history](program-tests.md#program-library-and-history) |
| Removal, storage failure and recovery of all versions | [Remove and restore](program-library.md#remove-and-restore-a-program) | [Program library and history](program-tests.md#program-library-and-history) |
| Saved programs, favorites, trash and library recovery | [Save programs](program-library.md) | [Program library and history](program-tests.md#program-library-and-history) |
| Current training sheet, print view, text download and return to the editor | [Training sheet](program-library.md#take-the-plan-to-training) | [Training tests](program-tests.md#first-use) |
| One expansion control for each suggestion | [Compare the alternatives](suggestions.md#compare-the-alternatives) | [Cards and comparison](suggestion-tests.md#cards-and-comparison) |
| Undo and redo, arrow labels and keyboard shortcuts | [Undo and redo](program-library.md#undo-and-redo) | [Program library and history](program-tests.md#program-library-and-history) |
| Codes of the choreographic elements in **Ability** | [Adjust ability](program.md#adjust-ability) | [Workspace controls](program-tests.md#workspace-controls) |
| Current element during a replacement, jump class and spin level | [Edit a program](program.md#edit-the-plan) | [Workspace controls](program-tests.md#workspace-controls) |
| Catalog groups, direct selection of a level for each spin variant, pasted connections, row replacement, level and drag controls | [Edit a program](program.md#edit-the-plan) | [Workspace controls](program-tests.md#workspace-controls) |
| Sort order for received suggestions | [Compare programs](suggestions.md#compare-the-alternatives) | [Result controls](suggestion-tests.md#result-controls) |
| Jump and spin filters, similarity after a category change or removal of the last entry, BV difference and saved proposals | [Compare programs](suggestions.md#compare-the-alternatives) | [Result controls](suggestion-tests.md#result-controls) |
| Independent combination and sequence filters, count and reset | [Connection filters](suggestions.md#filter-by-connection-type) | [Result controls](suggestion-tests.md#result-controls) |
| Level names, catalog position, language changes, current library data and live checks on the training sheet | [Edit a program](program.md#edit-the-plan) and [Library](program-library.md) | [First use](program-tests.md#first-use) |

## Other interfaces

The local HTTP service provides the browser operations.
See [profile and repertoire requests](../c2-repertoire.md), [connection and assessment requests](../c2-manual.md)
and [search sessions](../c2-search.md). The browser saves the workspace. The service holds live searches in memory.

Use the [Rust feature inventory](library.md) for catalog lookup, event profiles, detailed evidence checks,
legality coverage, scoring scenarios, panel replay, candidate generation, finite optimization and ordered completion.
The [solver comparison](../solver-comparison.md) and [benchmarks](../senior-grand-prix-benchmarks.md) are developer tools.

## Screenshots

The images show the application in Chrome. They include examples in English, German and Russian.
The phone views include portrait screens 320 or 390 pixels wide and landscape screens 844 pixels wide.
The desktop images show screens 1280, 1366 or 1440 pixels wide.
Two images show the change in navigation between 1099 and 1100 pixels.
Some images show the full page. On a smaller screen, scroll to see the remaining controls.

| Screen | What to check |
| --- | --- |
| [Start page](images/tools.png) | Select the planner or the generator. |
| [Phone start page](images/tools-phone.png) | Change the language or select a tool. |
| [Goals](images/goals.png) | Select **Improve program** for a full Bronze program. |
| [Desktop workspace](images/start.png) | Select the category name to change the category. |
| [Cancelled switch](images/switch-cancelled.png) | Check the message after a change to the draft. |
| [History controls](images/editor-history.png) | Check the last row of a long program. Undo and Redo stay in view. The pointer shows the Undo label. |
| [Menu label](images/menu-label.png) | Use Tab or move the pointer over the three dots. |
| [Long program title](images/long-title.png) | At 390 px, the title uses two lines beside the history controls. |
| [Save after a scroll](images/save-scrolled.png) | After you save at row 16, check the message above the navigation buttons. |
| [Save confirmation](images/save-320.png) | Check the message above the navigation buttons on a 320 px screen. |
| [Program menu](images/program-menu.png) | Each action has a symbol. The close button is at the top right. The page behind the menu is dark. |
| [Planner at 320 px](images/planner-320.png) | Both entry actions are above the navigation buttons. |
| [Practice at 320 px](images/practice-320.png) | The pattern position, **Settings** and the menu are at the top. Both passes are above the card. Only the arrow and **Next pattern** are at the bottom. |
| [Three steps on alternate sides](images/three-steps.png) | Open SA-LFO-185 and select **Repeat**. The pass starts and ends with a step on a lobe. |
| [Open a code](images/open-code.png) | Below the step types, enter a code and select **Open**. |
| [Pattern menu](images/pattern-menu.png) | Select the three dots. Each action has a symbol and a name. |
| [Phone workspace](images/mobile.png) | Select **My programs** to return to the list. Check the category below the title and three navigation buttons. |
| [Ability at 1099 px](images/navigation-phone.png) and [1100 px](images/navigation-desktop.png) | The navigation buttons move from the bottom to the left. |
| [Step generator](images/steps.png) | Select **Same side**. Under **Step types**, select **Required** for Three Turn, Bracket and Rocker. Use **−** and **+** to change the length. |
| [Header of the conditions](../evidence/253/after/conditions-390.png) and [training sheet](../evidence/253/after/training-390.png) | Compare the back arrow with the home symbol. The training sheet has one return action. |
| [Back arrow on a phone](images/practice-back.png) | Use Tab to show **Start page** below the arrow. |
| [Length on a phone](images/step-length-phone.png) | Under **Starting edge and length**, use **−** and **+** on each side of the number. |
| [Length buttons](images/step-length.png) | Use Tab to show **Increase length** above **Length (2–16)**. |
| [Mirrored pattern](images/mirrored.png) and [repeat](images/mirrored-repeat.png) | Compare the lobes of LFO, Choctaw, Three Turn with the repeat from RFO. At the Choctaw, find the free ends of the two tracks. |
| [Change of foot](images/change-foot.png) and [its setting](images/change-foot-settings.png) | The last row has no number. After a Three Turn and a Rocker, step from LFI to RFO on the same lobe. |
| [Glides](images/glides.png) | Hold the same edge on each semicircle. Only the two Rockers have step numbers. |
| [Number of patterns](images/pattern-count.png) | Two steps without Twizzle, Choctaw and a change of foot. **4 possible patterns** stays beside **Step types** when you scroll. |
| [Only one pattern](images/only-pattern.png) | Two Rockers on the same side. The message is above the disabled **Next pattern** button. |
| [Change settings on a phone](images/step-settings.png) | Select **Generate new pattern** or **Cancel**. |
| [Help](images/step-help.png) | Check the edge codes and the step codes. |
| [Practice card](images/pattern.png) | Read the steps from the bottom. Compare the Bracket and the Three Turn. |
| [Edge legend](../evidence/254/after/legend-390.png) | Read the three letters of an edge code. |
| [Tracing only](images/steps-full.png) | Read all the step codes on the selected pass. |
| [Long pattern](images/steps-long.png) and [finish](images/steps-long-end.png) | Scroll from the start of a 16-step pass to the last glide and Rocker. |
| [Landscape start](images/steps-long-landscape.png) and [finish](images/steps-long-landscape-end.png) | Read the same pass with the phone horizontal. |
| [Step tracing](images/step-tracing.png) | Compare the points on the two lobes. Download the SVG. |
| [Empty library](images/library-empty.png) | Select New program to select a category and enter a name. |
| [Program without a version](images/library-draft.png) and [Program menu](images/draft-menu.png) | The program has 1T in Adult Silver. You can rename it or make a copy. |
| [Change the category](images/change-category.png) | Make a copy in Adult Gold or change the program. |
| [New program](images/new-program.png) | Autumn is the name. **Create** is available after you select a category. |
| [Rename](images/rename-program.png) | The old name is Winter. The new name is Spring. |
| [Make a copy](images/copy-program.png) | Summer is a copy of the Winter draft. |
| [Copy a suggestion](images/copy-suggestion.png) | Final is a copy of Suggestion 1. |
| [Versions](images/versions.png) | Winter has two versions with different categories. The latest contains 1Lz and 1T. |
| [Remove a program](images/remove-program.png) | Check the name Winter before you move it to the trash. |
| [Trash](images/trash.png) | Summer stays active when you restore Winter. |
| [Library](images/library.png) | The list shows 0.40 BV for the favorite Summer and 0.80 BV for the active program Winter. Each row shows its version state. |
| [Ability with a program](images/ability-group.png) | Group controls and the undo symbol after a change to Loop. |
| [Suggestion list](../evidence/261/after/closed-390.png) and [open suggestion](../evidence/261/after/open-390.png) | The arrow is beside **Alle Elemente anzeigen** and **Elemente ausblenden**. |
| [Disabled Lutz in Winter](../evidence/251/after/personal-390.png) | The result stays green with 5.70 BV. The conflict and its cause are separate. |
| [Jumps](images/jumps.png) and [three languages at four sizes](../evidence/238/README.md) | Bronze with Lutz off. The rotation switch is below the jump limits. |
| [Second selection](../evidence/250/after/second-tap-390.png) | Both suggestions are selected. The last action is above the comparison button. |
| [Exclusions](images/ability-exclusions.png) | The four buttons stay in view. **Exclusions** is selected. |
| [Spin settings](images/spin.png) | Adult Bronze with CSSp off and SSp at level 1. |
| [Ability](images/limits.png) | The eight eligible Bronze spins with Basic and level 1. |
| [Element picker](images/picker.png) | Clear the search, reset the filters select **+** beside the Lutz or start a combination with it. |
| [Replace an entry with a spin](images/replace-spin.png) | Each level button shows **Replace**, the code, table value and level. |
| [Current choice](../evidence/258/after/spin-390.png) | SSp1 shows **Aktuell** and is disabled. SSpB is available. |
| [Jump class](../evidence/258/after/jump-class-390.png) | The Axel has **Sprungklasse**. |
| [Sit spin search](images/sit-spins.png) | Select one of the four Bronze sit spin codes. |
| [Spin catalog](images/catalog-spins.png) | Compare Basic and level 1 with and without a change of foot. |
| [Replacement](images/replace-element.png) | Select **Replace** with the two arrows beside the toe loop. |
| [Multiple entries](images/adding.png) | The message for the second toe loop is above **Done (2)**. The first row opens the connection builder. |
| [Bronze program](images/bronze.png) | A change from SSpB to SSp1 gives 5.70 BV. |
| [Selected spin](images/edit.png) | Check 5.70 BV after the level change. Use the arrows to move an entry. |
| [Phone program](images/phone-plan.png) | Check the values in skating order. |
| [Element controls](images/row.png) | Replace the sit spin or change its level. |
| [Silver draft](images/draft.png) | Amber area with **Incomplete** for a missing spin with 0.60 BV. |
| [Three toe loops](images/toe-repetition.png) | Red area with one finding. Only row 3 has an excess mark. |
| [Four toe loops in Gold](images/gold-repetition.png) | Two singles and two doubles exceed the limit of three toe loops. |
| [Third repeated triple](images/senior-repetition.png) | The second triple Salchow exceeds the Senior limit on row 6. |
| [Extra jump in a connection](images/connection-repetition.png) | Row 3 keeps the Lutz value. The expanded finding shows both sources. The focus outline stays clear of the code. |
| [Second solo Axel](../evidence/252/after/second-solo-390.png) | German view. Row 2 has 6.40 BV and the reason below the code. The total is 32.50. |
| [Duplicate spin](images/error.png) | Find **Replace** on rows 2 and 4. |
| [Category findings](images/findings.png) | Check the spin rule on page 11 of the Adult announcement. |
| [Category list](images/categories.png) | Select a name to change the category. A check mark shows the current category. |
| [Silver rules](images/silver-rules.png) | Check the jump limits, spin requirements and sequences. |
| [Senior sources](images/senior-sources.png) | Check Rules 610 and 612 for jump combinations and sequences. |
| [Bronze Axel](../evidence/234/bronze-axel.png) | Check the jump restriction after a change from Silver. |
| [Original sources](images/sources.png) and [German view](images/bronze-sources-de.png) | Five documents and the separate application assumption for Bronze. Page 11 occurs once with four topics. |
| [Bronze repetition](../evidence/234/bronze-repetition.png) | Page 11 gives the repetition limit. Rule 612 gives the credit rule. |
| [Search settings](../evidence/237/restrictions.png) | Gold excludes 1Lz+1Lo. The required 1F+1Lo stays in the program. |
| [First parts in Bronze](images/jump-parts.png) | The builder shows five first jumps. Each jump is a button with a border. Waltz is not in the list. |
| [Gold connection](images/connection.png) | Check 1.10 for the pair. Select a third jump or remove one with the red **×**. |
| [Sequence replacement](images/replace-connection.png) | Check the original row and the sequence value of 1.70. |
| [Gold exclusions](images/phone-exclusion.png) | Check the separate lists and the direct step into the Axel. |
| [Required Loop](../evidence/237/required-loop.png) | Only the first of two identical connections blocks the calculation. |
| [Blocked calculation](../evidence/257/after/blocked-390.png) | Lutz is off and 1Lz is required. Check the reason and the disabled button above the navigation. |
| [Repeated jump](../evidence/247/after/repeated-1280.png) | Three required toe loops in Adult Bronze. The third row and the reason show **Überzähliger Sprung · 3 · 1T**. |
| [Search diagnostics](images/search-diagnostics.png) | Reasons and positions for three required spins. |
| [Required entries on a phone](../evidence/237/requirements.png) | One check box per occurrence. Only the first two toe loops are required. |
| [Results](../evidence/259/after/results-390.png) | Check the maximum of 10.70 BV and the count of eight suggestions. |
| [Code filter](../evidence/234/overview.png) | Restrict the list to a connection. |
| [Filters](../evidence/259/after/filters-390.png) | In Bronze, the examples are Lz, 1T and SSp1. |
| [Sort order](../evidence/259/after/sorted-390.png) | Suggestion 4 is first. Its number stays the same. |
| [Empty list](../evidence/259/after/empty-390.png) | The filter hides all eight programs. The text explains the scope. |
| [One selection](../evidence/234/one.png) | **Compare (1)** stays disabled until you select a second program. |
| [Phone selection](../evidence/234/en-390.png) | Check **Compare (2)** above the navigation buttons. You can adopt suggestion 8. |
| [Selection states](../evidence/241/README.md) | Check the first selection and the last action in three languages. |
| [Comparison](../evidence/234/compare.png) | Compare the Flip and the Loop at 0.50 BV each. |
| [Current program](../evidence/234/current-comparison.png) | Check the change of +7.20 BV and the common `ChSq1`. |
| [Bronze comparison](../evidence/234/bronze-comparison.png) | Check the six common elements and the two jumps at 0.40 BV each. |
| [Full Bronze lists](../evidence/234/bronze-full.png) | Find the **Difference** label on the Salchow and the toe loop. |
| [Search settings with a long program](images/calculate.png) | Select **Calculate suggestions**. The button stays in view. |
| [Commands during a calculation](images/calculation-commands.png) | Select **Pause collection** or **Cancel calculation**. |
| [Phone comparison](images/phone-compare.png) | Read the differences. Select **Back to results** to return. |
| [Long sequence](../evidence/234/phone-sequence.png) | Check the complete code and credited BV on a narrow screen. |
| [Full program](../evidence/234/detail.png) | The first match for 1F+1Lo shows element names, values and the exact combination to exclude. |
| [Saved suggestion](images/variant.png) | The draft has 2.20 BV. The saved suggestion has 10.20 BV. |
| [Adoption](images/adoption.png) | The app checks Winter after adoption. Check the version status and the message with the undo button. |
| [Adopted program on a phone](images/phone-adoption.png) | Check the credited BV and the two required elements, 1Lz and SSp1. |
| [Empty editor after undo](images/empty-redo.png) | Check the message above the navigation buttons and the available **Redo** button. |
| [Outdated results](../evidence/234/stale.png) | After you disable the toe loop, all codes stay visible. You cannot compare, copy or adopt these programs or exclude their connections. |
| [Search status and suggestion cards](../240-results.md) | Compare collection, cancellation and all eight Bronze summaries before and after the change. |
| [Partial filter count](../evidence/234/pending-filter.png) | Two of eight confirmed suggestions are available. Both match the filter. |
| [Partial count](../evidence/259/after/partial-390.png) and [paused collection](../evidence/259/after/partial-1280.png) | Check the partial count and select **Continue collection**. |
| [Phone navigation](../evidence/234/paused.png) | A pause stays visible in another area. |
| [Print view](../evidence/237/training-print.png) | Program data without controls. |
| [Winter in the editor](../evidence/237/editor.png) and [on the sheet](../evidence/237/sheet.png) | Check the same three codes and the total of 5.70. |
| [Conditions](../evidence/237/conditions.png), [suggestion](../evidence/234/suggestion.png) and [comparison](../evidence/234/comparison.png) | Read the name and code of each jump. |
| [German comparison](../evidence/234/current.png) | **Basiswert 5,70** is the current total. The difference is +4.50. |
| [Training](../evidence/237/training.png) | Program order, print and text export. |
| [Phone training sheet](../evidence/237/phone-training.png) | Check the total and select an export format. |

The archive contains 133 earlier screenshots. The number in each file name identifies the viewport width where applicable.
The language suffixes are `de`, `en` and `ru`. Earlier screens can omit later controls.

| Archive | Images | Examples |
| --- | ---: | --- |
| [Planning areas](../evidence/165/) | 9 | [Required elements](../evidence/165/required-390.png), [suggestions](../evidence/165/suggestions-1280.png) |
| [Adoption](../evidence/166/) | 15 | [Before](../evidence/166/original-390.png), [after](../evidence/166/adopted-390.png), [undo](../evidence/166/restored-390.png) |
| [Exact exclusions](../evidence/167/) | 15 | [Sequence](../evidence/167/sequence-390.png), [exclusion list](../evidence/167/exclusions-1280.png) |
| [Ability](../evidence/168/) | 22 | [German](../evidence/168/ability-390-de.png), [English](../evidence/168/ability-390-en.png), [Russian](../evidence/168/ability-390-ru.png) |
| [Comparison](../evidence/169/) | 18 | [Differences](../evidence/169/comparison-1280-en.png), [long connection](../evidence/169/connection-320-en.png) |
| [Complete workflows](../evidence/170/) | 54 | [Start without requirements](../evidence/170/discovery-ability-390.png), [required entry on a card](../evidence/170/required-card-390.png), [after reload](../evidence/170/required-reload-390-de.png) |

These are browser captures. They do not establish physical phone usability, screen reader support or translation accuracy.
