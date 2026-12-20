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
| Six categories, versioned rules, table, source links, three languages | [Start and inspect a plan](program.md) | [Choose a profile and use the workspace](program-tests.md#choose-a-profile-and-use-the-workspace) |
| Side menu, phone navigation and the More menu, keyboard controls, two entry paths | [Workspace](program.md) | [Choose a profile and use the workspace](program-tests.md#choose-a-profile-and-use-the-workspace) |
| Full program order, last addition from this visit and search controls | [Correct the last addition](program.md#correct-the-last-addition) | [Program entry tests](program-tests.md#enter-and-assess-a-program) |
| Phone icons, current page, addition and replacement of one occurrence | [Use the picker](program.md#check-a-bronze-program) | [Navigation and entry tests](program-tests.md#choose-a-profile-and-use-the-workspace) |
| Step practice from the training sheet, return position, help and separate downloads | [Training sheet](program-library.md#take-the-plan-to-training) | [Step patterns](program-tests.md#step-patterns) |
| One local training note per program, replacement, removal and recovery | [Keep a training note](steps.md#keep-a-training-note) | [Step patterns](program-tests.md#step-patterns) |
| S patterns, free patterns, required steps, repeat sides and swipe | [Step generator](steps.md) | [Step patterns](program-tests.md#step-patterns) |
| Phone practice, full tracing, pass selection and return from settings | [Practise on a phone](steps.md#practise-on-a-phone) | [Step patterns](program-tests.md#step-patterns) |
| Full semicircles without a step, held edges and step count | [Glide on a lobe](steps.md#glide-on-a-lobe) | [Step patterns](program-tests.md#step-patterns) |
| Step tracings, circular arcs, Rocker, Counter and Choctaw marks, entry edges, repeat view and SVG download | [Read and save the tracing](steps.md#read-and-save-the-step-tracing) | [Step patterns](program-tests.md#step-patterns) |
| Jump, spin, step, Waltz and choreography limits, removal and undo | [Ability](program.md#adjust-ability) | [Set personal limits](program-tests.md#set-personal-limits) |
| Direct replacement of an affected occurrence or whole connection, movement, removal and undo | [Correct a violation](program.md#correct-a-violation) | [Occurrence tests](program-tests.md#enter-and-assess-a-program) |
| Draft, one-time and continuous checks, grouped findings, personal conflicts and original sources | [Read the result](program.md#edit-the-plan) | [Assessment tests](program-tests.md#enter-and-assess-a-program) |
| Element lookup, duplicates, requirements, order, draft, complete plan, credited values and findings | [Editor](program.md#edit-the-plan) | [Enter and assess a program](program-tests.md#enter-and-assess-a-program) |
| Rotation direction, combinations, sequences, Euler and exact exclusions | [Connections](program.md#connect-jumps) | [Connect jumps and exclude exact connections](program-tests.md#connect-jumps-and-exclude-exact-connections) |
| Eligibility, repetitions, required roles, reduced values and zero credit | [Category tables](categories.md) | [Profiles and base value](category-tests.md#profiles-and-base-value) |
| Maximum proof, alternatives, pause, continue, cancel, retry and session loss | [Calculation](suggestions.md) | [Proof and collection](suggestion-tests.md#proof-and-collection) |
| Names, codes and credit for differences, including repeated elements | [Eight Bronze programs](suggestions.md#example-with-eight-bronze-programs) | [Cards and comparison](suggestion-tests.md#cards-and-comparison) |
| Pagination, selection, complete rows on a phone, common elements and differences | [Comparison](suggestions.md#compare-the-alternatives) | [Cards and comparison](suggestion-tests.md#cards-and-comparison) |
| Exclusion from results, outdated values and recalculation | [Update suggestions](suggestions.md#exclude-a-connection-and-calculate-again) | [Exclusion and recalculation](suggestion-tests.md#exclusion-and-recalculation) |
| Adoption from a numbered summary in the list or comparison, required occurrences and undo after replacement | [Adoption](suggestions.md#use-a-program-and-undo-the-change) | [Adoption and undo](suggestion-tests.md#adoption-and-undo) |
| Active limits, exclusions and category rules | [Check the search settings](suggestions.md#check-the-search-settings) | [Search settings](suggestion-tests.md#search-settings) |
| Check required entries, release a repeated jump and review search diagnostics | [Check the required entries](suggestions.md#check-the-required-entries) and [recovery](suggestions.md#recover-from-a-problem) | [Conflict recovery](suggestion-tests.md#conflict-recovery) |
| Release one required occurrence or a whole connection | [Release one occurrence](suggestions.md#release-one-occurrence) | [Release and undo](suggestion-tests.md#release-and-undo) |
| Local save, reload, invalid data and recovery | [Workspace recovery](program.md#save-and-recover-a-workspace) | [Save and recover the workspace](program-tests.md#save-and-recover-the-workspace) |
| Category, permitted elements and search objective on an empty plan | [Choose a task](README.md#choose-a-task) | [Workspace tests](program-tests.md#workspace-controls) |
| Two starting points, group controls, limits and browser history | [Workspace](program.md) | [Workspace tests](program-tests.md#workspace-controls) |
| Continuous entry, reading and editing, retention summary, guided corrections and draft check | [Editor](program.md#edit-the-plan) | [Editor tests](program-tests.md#workspace-controls) |
| Partial and final counts, common BV, delivery order and filter reset | [Calculation status](suggestions.md#read-the-calculation-status) and [filters](suggestions.md#compare-the-alternatives) | [Proof and collection](suggestion-tests.md#proof-and-collection) and [result controls](suggestion-tests.md#result-controls) |
| Differences by row, code filter, selection, comparison history, single warning and restart | [Compare programs](suggestions.md#compare-the-alternatives) | [Result tests](suggestion-tests.md#result-controls) |
| Draft status, versions, independent copies, rename and changes in another tab | [Make a copy](program-library.md#make-a-copy) | [Program library and history](program-tests.md#program-library-and-history) |
| Live draft and latest versions, check mode, credited BV and separate counts | [Compare programs](program-library.md#compare-programs-in-library) | [Program checks](program-tests.md#program-library-and-history) |
| Saved programs, favorites, trash and library recovery | [Save programs](program-library.md) | [Program library and history](program-tests.md#program-library-and-history) |
| Undo and redo, keyboard shortcuts, print view and text export | [Undo and training](program-library.md#undo-and-redo) | [Program library and history](program-tests.md#program-library-and-history) |
| Catalog modes, pasted connections, row replacement, level and drag controls | [Edit a program](program.md#edit-the-plan) | [Program library and history](program-tests.md#program-library-and-history) |
| Jump and spin filters, distance from the current plan, BV difference and saved proposals | [Compare programs](suggestions.md#compare-the-alternatives) | [Result controls](suggestion-tests.md#result-controls) |
| Solo preference, checked alternatives and saved programs | [Solo jumps](suggestions.md#plan-with-solo-jumps) | [First use](program-tests.md#first-use) |
| Level names, catalog position, language changes, current library data and draft checks in Training | [Edit a program](program.md#edit-the-plan) and [Library](program-library.md) | [First use](program-tests.md#first-use) |

## Other interfaces

The local HTTP service provides the browser operations.
See [profile and repertoire requests](../c2-repertoire.md), [connection and assessment requests](../c2-manual.md)
and [search sessions](../c2-search.md). The browser saves the workspace. The service holds live searches in memory.

Use the [Rust feature inventory](library.md) for catalog lookup, event profiles, detailed evidence checks,
legality coverage, scoring scenarios, panel replay, candidate generation, finite optimization and ordered completion.
The [solver comparison](../solver-comparison.md) and [benchmarks](../senior-grand-prix-benchmarks.md) are developer tools.

## Screenshots

These images show the English application in Chrome.
The desktop workspace uses 1280 × 900 CSS pixels.
Bronze program uses 1280 × 920 CSS pixels.
Original sources shows the full page at 1280 × 1174 pixels. Duplicate spin uses 1280 × 1024 CSS pixels.
Edit mode and Category findings use 1280 × 1240 CSS pixels.
The desktop step generator views use 1280 × 800 CSS pixels.
Suggestions, Code filter, More filters, Comparison, Outdated results and Paused collection use 1280 × 940 CSS pixels.
Search diagnostics shows the full page at 1280 × 829 pixels.
Full program uses 1280 × 1200 CSS pixels.
The other desktop views use a 1440 × 940 CSS pixel viewport.
Element controls, Replacement, Silver draft and Three toe loops use 390 × 1080 CSS pixels.
The long sequence uses 320 × 800 CSS pixels.
The full page for Ability measures 1440 × 1500 pixels. Checked alternative uses 390 × 1180 CSS pixels.
The other phone views use a 390 × 844 CSS pixel viewport.

| Screen | What to check |
| --- | --- |
| [Desktop workspace](images/start.png) | Enter a program or check the category and search objective. |
| [Phone workspace](images/mobile.png) | Both tasks, the default settings the category control and four icons with labels. |
| [More](images/menu.png) | Current training sheet, step generator, ability, exclusions and sources. |
| [Step generator](images/steps.png) | Select an S pattern and four required steps. |
| [Glides](images/glides.png) | Hold the same edge on each semicircle. Only the two Rockers have step numbers. |
| [Phone settings](images/step-settings.png) | Edit the selection or return to the previous pattern. |
| [Help](images/step-help.png) | Check the edge codes and close the dialog. |
| [Practice card](images/pattern.png) | Read the steps from the bottom and select a pass below the tracing. |
| [Training note](images/training-note.png) | Check the program name before you attach a pattern. |
| [Saved note](images/note-saved.png) | Open, replace or remove the note for Winter. |
| [Tracing only](images/steps-full.png) | Read all the step codes on the selected pass. |
| [Long pattern](images/steps-long.png) | Check the complete list and the controls for a 16-step pass. |
| [Step tracing](images/step-tracing.png) | Compare the Rocker point with the crossing tracks of the Choctaw. Select a pass and download the SVG. |
| [Library](images/library.png) | The favorite Summer has 0.40 BV. The active program Winter has 0.80 BV. |
| [Jumps](images/jumps.png) | Group settings and jump limits. |
| [Spin settings](images/spin.png) | Regular spins and the choreographic spin. |
| [Ability](images/limits.png) | Limits and available levels. |
| [Element picker](images/picker.png) | Clear the search, reset the filters or select **+** beside the Lutz. |
| [Replacement](images/replace-element.png) | Select **Replace** with the two arrows beside the toe loop. |
| [Multiple entries](images/adding.png) | Two toe loops, the return count, the undo button and the next search. |
| [Bronze program](images/bronze.png) | Three required entries give 5.70 BV. |
| [Edit mode](images/edit.png) | Use the arrows to move an entry or the trash can to remove it. |
| [Phone program](images/phone-plan.png) | Check the local save and the values in skating order. |
| [Element controls](images/row.png) | Replace an entry or change its level. |
| [Silver draft](images/draft.png) | One-time complete check for a missing spin. |
| [Three toe loops](images/toe-repetition.png) | One repetition finding and **Replace** on each of the three rows. |
| [Duplicate spin](images/error.png) | Find **Replace** on rows 2 and 4. |
| [Category findings](images/findings.png) | Rule and source of a violation. |
| [Original sources](images/sources.png) | Bronze requirements, edition and source locations. |
| [Search settings](images/restrictions.png) | Gold limits, an exclusion and a required connection. |
| [Gold connection](images/connection.png) | Select **+** for the pair or select a third part. |
| [Sequence exclusion](images/phone-exclusion.png) | Restore the sequence or undo the exclusion. |
| [Solo settings](images/solo-config.png) | Allow only solo jumps in the results. |
| [Checked alternative](images/solo.png) | The checked layout can have a lower BV. |
| [Solo program](images/solo-used.png) | Check the actual elements after adoption. |
| [Repeated jump](images/search-conflict.png) | Three required toe loops in Adult Bronze. |
| [Search diagnostics](images/search-diagnostics.png) | Rule IDs and positions for three required spins. |
| [Required entries on a phone](images/requirements.png) | Only the first two toe loops are required. |
| [Suggestions](images/results.png) | Three confirmed programs at 10.30 BV and the difference from Winter. |
| [Code filter](images/overview.png) | Restrict the list to a connection. |
| [More filters](images/filters.png) | Jump and spin restrictions and sorting by similarity. |
| [Phone selection](images/phone-results.png) | Select two programs or adopt one directly. |
| [Comparison](images/compare.png) | Compare the Flip and the Loop at 0.50 BV each. |
| [Bronze comparison](images/bronze-comparison.png) | Check the six common elements and the two jumps at 0.40 BV each. |
| [Phone comparison](images/phone-compare.png) | Read the differences. Use the back arrow to return to page 2. |
| [Long sequence](images/phone-sequence.png) | Check the complete code and credited BV on a narrow screen. |
| [Full program](images/detail.png) | Element values, origins and actions. |
| [Saved suggestion](images/variant.png) | The draft has 2.20 BV. The saved suggestion has 10.20 BV. |
| [Adoption](images/adoption.png) | Local save, changes since the last version and undo. |
| [Adopted program on a phone](images/phone-adoption.png) | Check the order and retained elements. |
| [Outdated results](images/stale.png) | A single warning applies to all results. The adoption buttons are disabled. |
| [Paused collection](images/pause-desktop.png) | Check the partial count and select **Continue collection**. |
| [Phone navigation](images/paused.png) | A pause stays visible in another area. |
| [Training](images/training.png) | Program order, print, text export and step practice. |
| [Phone training sheet](images/phone-training.png) | Open step practice below the total. |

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
