# Feature coverage and screenshot index

[User guide](README.md) · [Browser instructions](program.md) · [Library](library.md)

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
| Six categories, versioned rules, table, source links, three languages | [Start and inspect a plan](program.md) | [Profiles](../../web/tests/repertoire.spec.ts), [sources](../../web/tests/source-links.spec.ts) |
| Four areas, phone navigation, keyboard controls, two entry paths | [Workspace](program.md) | [Panels](../../web/tests/panels.spec.ts), [layout](../../web/tests/layout.spec.ts) |
| Jump, spin, step, Waltz and choreography limits, removal and undo | [Ability](program.md#adjust-ability) | [Sliders](../../web/tests/ability.spec.ts), [settings](../../web/tests/mixer.spec.ts) |
| Element lookup, duplicates, requirements, order, draft, complete plan, credited values and findings | [Editor](program.md#edit-the-plan) | [Manual tests](../../web/tests/manual.spec.ts) |
| Rotation direction, combinations, sequences, Euler and exact exclusions | [Connections](program.md#connect-jumps) | [Exclusion tests](../../web/tests/exclusions.spec.ts) |
| Eligibility, repetitions, required roles, reduced values and zero credit | [Category tables](categories.md) | [Construction inventory](../specs/planning-compliance.md) |
| Maximum proof, alternatives, pause, continue, cancel, retry and session loss | [Calculation](suggestions.md) | [Search tests](../../web/tests/search.spec.ts) |
| Pagination, selection, common elements and differences | [Comparison](suggestions.md#compare-the-alternatives) | [Large lists](../../web/tests/large-results.spec.ts), [identity](../../web/tests/comparison-identity.spec.ts), [comparison](../../web/tests/comparison.spec.ts) |
| Exclusion from results, outdated values and recalculation | [Update suggestions](suggestions.md#exclude-a-connection-and-calculate-again) | [Result exclusions](../../web/tests/suggestion-exclusions.spec.ts) |
| Replacement, required occurrences and adoption undo | [Adoption](suggestions.md#use-a-program-and-undo-the-change) | [Adoption tests](../../web/tests/adoption.spec.ts) |
| Local save, reload, invalid data and recovery | [Workspace recovery](program.md#save-and-recover-a-workspace) | [Storage](../../web/tests/workspace.spec.ts), [complete workflows](../../web/tests/continuation.spec.ts) |

## Other interfaces

The local HTTP service provides the browser operations.
See [profile and repertoire requests](../c2-repertoire.md), [connection and assessment requests](../c2-manual.md)
and [search sessions](../c2-search.md). The browser saves the workspace. The service holds live searches in memory.

Use the [Rust feature inventory](library.md) for catalog lookup, event profiles, detailed evidence checks,
legality coverage, scoring scenarios, panel replay, candidate generation, finite optimization and ordered completion.
The [solver comparison](../solver-comparison.md) and [benchmarks](../senior-grand-prix-benchmarks.md) are developer tools.

## Screenshots

The five English images below show the local application in Chrome 158 at 1060 × 1200 CSS pixels.
Each image shows the relevant control or area. Use the [Bronze instructions](program.md#check-a-bronze-program)
and the [Gold connection example](program.md#connect-jumps) to reproduce them.

| Screen | What to check |
| --- | --- |
| [Element picker](images/picker.png) | Search by name and check the table value. |
| [Bronze program](images/bronze.png) | Three required entries give 5.70 BV. |
| [Rule finding](images/findings.png) | The second sit spin increases BV but violates the rule. |
| [Original sources](images/sources.png) | Check profile, edition and source locations. |
| [Gold connection](images/connection.png) | Finish a pair or select a third part. |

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
