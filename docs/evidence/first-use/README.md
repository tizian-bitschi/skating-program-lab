# First use of the program planner

Two rounds used separate browser profiles and separate agents for each task.
Each agent received a skating background, a task and the address of the app.
The agents used the visible controls and inspected a screenshot after each action.
The first round used the deployed app at e4e2228. The next round used a local build during development.
These are simulations. The observations do not measure satisfaction or speed for actual skaters.

| Task | First round | Second round and changes after review |
| --- | --- | --- |
| Find three elements by name, check the program and take it to training. Use Adult Bronze as an example only. | The two sit spin levels had the same name. The training sheet was hard to find. | The agent reached Training and requested a download. The next change kept the level explanation visible after the first addition. Training now uses the last complete check until an edit. |
| Prepare an Adult Silver program without an Axel, jump combination or jump sequence. Permit upright and sit spins through level 1. | The filter returned no matching programs at the maximum. The agent stopped without a program. | The agent saved and reopened a compliant program with 8.60 BV. This value applies to a checked alternative. The unrestricted maximum of 10.10 BV no longer appears as its score. |
| Keep the Lutz and release the sit spin in an Adult Bronze program with 5.70 BV. Save two alternatives. | The agent had to scroll back to find the comparison. The saved names did not identify the suggestions. | The agent saved both suggestions with 11.00 BV and kept the original. The difference was 5.30 BV. |
| Correct a repeated sit spin for one skater and start a Silver program for another. | The list moved after an addition. The saved category differed from the open draft. | The agent restored the first program with 5.70 BV. The second program had 6.20 BV and a possible increase of 7.30 BV. The final change also shows the working name on the active library row. |

## Silver results at 390 × 844 CSS pixels

The same category, jump limits and spin levels gave 115 programs with 13.50 BV.
The previous screen showed no full program row before scrolling. The new screen shows five full rows.

[Before](silver-before.png) · [After](silver-after.png)

## Language and small screens

[German](de-results.png) · [English](en-results.png) · [Russian](ru-results.png)

For the jump terms, see the [German rules](https://www.eislauf-union.de/files/users/997/DFBestDKBEKStand13.03.2026.pdf) and the [Russian requirements](https://fsrussia.ru/files/docs/SSPScontent_2627.pdf).
The [browser tests](../../../web/tests/first-use.spec.ts) check the same jump codes and values after a language change.
See the [user guide](../../guide/README.md) for the current tasks.
