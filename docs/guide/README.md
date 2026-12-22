# Skating Program Lab user guide

Plan the technical content of a singles Free Skating program for **2026/27**.
Choose Adult Bronze, Silver, Gold or Masters, or Senior Women or Men.
The browser assumes recognition of the selected elements and levels.
It cannot determine how a skater performed them or give an official score.

## Start the application

If the local service is already running, open [Skating Program Lab](http://127.0.0.1:3000/).
Otherwise, install Node.js with npm and Rust with rustup.
Run these commands from the repository root.

```sh
npm ci --prefix web
npm run build --prefix web
cargo run --manifest-path service/Cargo.toml
```

Keep the service running while you plan. Open the address that the service prints.
Use the same address each time to access the same browser workspace.
See [local service settings](../c2-repertoire.md) for a different port.

## Choose a task

On the [start page](images/tools.png), select **Program planner** or [**Step generator**](steps.md).
You can change the language on this page and in each tool.
In the planner, select **My programs** at the left of the header to return to your programs.
In **My programs**, select **Start page** to return to the start page.
All planner views have the same [header](../evidence/253/after/conditions-390.png).
Results, the comparison, category rules, saved versions and the training sheet have one return action.
Its text identifies the view that opens, for example **Back to program**.
If you go to the start page and open the planner again, **My programs** opens.
In the generator, select **Start page**.
The focus returns to the tool that you selected.

The planner opens [**My programs**](program-library.md#compare-your-programs).
Select **New program**, then select a [category](images/new-program.png) and **Create**.

Select the category name below the program title to [change the category](program-library.md#change-the-category-of-a-program). To [read the rules](categories.md#read-the-rules-of-a-category), use **Program menu**.
An empty program shows **No elements yet**.

- To enter a plan in skating order, select **Add an element**.
- To set your limits, open **Ability**.
- Select **Go to suggestions** to check the search settings for an empty program or a program with entries.

On a short screen, scroll down to show **Go to suggestions** above the navigation buttons.

The default settings permit all elements in the category and one rotation direction in each connection.
The [list in Ability](program.md#adjust-ability) shows the forms that the category permits.
In **Suggestions**, select **Calculate suggestions**.
See the [desktop](images/start.png), [phone](images/mobile.png) and [320 px phone](images/planner-320.png) examples.

| Goal | Start here |
| --- | --- |
| Practise a sequence on one side or alternate sides | [Generate a step pattern](steps.md) |
| Name a program, start a new one, change its category or keep a version | [Programs and versions](program-library.md) |
| Use a program at the rink | [Training and export](program-library.md#take-the-plan-to-training) |
| Check an existing program | [Enter a Bronze example and correct a violation](program.md) |
| Set personal limits or allow mixed rotations | [Adjust ability](program.md#adjust-ability) |
| Check jump counts, spin roles, levels, Waltz credit or required sequences | [Compare the six categories](categories.md) |
| Build a combination or sequence | [Connect jumps](program.md#connect-jumps) |
| Avoid one connection but keep the individual jumps | [Exclude or restore a connection](program.md#exclude-or-restore-a-connection) |
| Find the highest base value with or without required elements | [Start a calculation](suggestions.md#start-a-calculation) |
| Pause, continue or cancel a search | [Read the calculation status](suggestions.md#read-the-calculation-status) |
| Compare programs with equal values | [Compare the alternatives](suggestions.md#compare-the-alternatives) |
| Replace part of the program or undo the replacement | [Use a program](suggestions.md#use-a-program-and-undo-the-change) |
| Recover saved work | [Check browser storage](program.md#save-and-recover-a-workspace) |
| Test execution, judge grades, panel data or fixed placements | [Use the Rust library](library.md) |
| Find a screen or verify feature coverage | [Screenshot index and documentation review](coverage.md) |

## Read the results

**Credited BV** is the base value of the planned elements after applicable credit adjustments.
The [automatic check](program.md#read-the-assessment) shows if the program meets the category rules.
It identifies violations and missing requirements after each edit.
**Personal conflicts** identify choices outside your settings.
Read all three before you use a plan.

The assessment uses the current order of the entries.
A calculation searches for the highest credited BV. It starts only when you request it.
The best composition can still be difficult for you to perform.

For definitions, see the [glossary](../../GLOSSARY.md).
For implementation details, see [implementation status](../implementation-status.md) and [architecture](../architecture.md).
