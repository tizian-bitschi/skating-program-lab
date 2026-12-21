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
On a [phone](images/tools-phone.png), select **Start** in the planner or **Start page** in the generator.
On a computer, select **Start page**. The focus returns to the tool that you selected.

In **Program planner**, select the category at the top of the page.
An empty program shows **No elements yet**.

- To enter a plan in skating order, select **Add an element**.
- To set your limits, open **Ability**. On a phone, select **More** first.
- To open **Suggestions** from an empty program, select **Find suggestions**.
  If the program has entries, **Find suggestions** starts the search.

On a short screen, scroll down to show **Adjust ability** above the navigation buttons.

The default settings permit all elements in the category and one rotation direction in each connection.
The [summary](program.md#adjust-ability) changes with the category and your settings.
<<<<<<< HEAD
The search starts only when you select **Find highest base value** or **Update suggestions**.
See the [desktop](images/start.png), [phone](images/mobile.png) and [320 px phone](images/planner-320.png) examples.
=======
In **Suggestions**, select **Find highest base value** or **Update suggestions**.
See the [desktop](images/start.png) and [phone](images/mobile.png) examples.
>>>>>>> 6760c0d (feat(editor): keep one program list and edit individual occurrences (#212))

| Goal | Start here |
| --- | --- |
| Practise a sequence on one side or alternate sides | [Generate a step pattern](steps.md) |
| Name a program, start a new one or keep an earlier version | [Library and versions](program-library.md) |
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
**Construction** tells you if a fully described plan meets the supported category rules.
**Personal conflicts** identify choices outside your settings.
Read all three before you use a plan.

A manual assessment checks the entries in their current order. It runs after an edit.
A calculation searches for the highest credited BV. It starts only when you request it.
The best composition can still be difficult for you to perform.

For definitions, see the [glossary](../../GLOSSARY.md).
For implementation details, see [implementation status](../implementation-status.md) and [architecture](../architecture.md).
