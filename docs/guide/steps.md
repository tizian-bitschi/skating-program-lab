# Practise a step pattern

Open **Step generator**. On a phone, select **More** first.
The generator is independent of your category, program and ability settings.

1. Select the **Starting edge**. The first letter gives the foot (L or R).
   The second gives the direction (F for forward or B for backward).
   The last gives the edge (O for outside or I for inside).
2. Set **Length** to the number of steps in one pass, from 1 to 16.
3. Under **Repeat on**, select **Same side** to finish in the starting state.
   Select **Alternate sides** to change foot and direction and keep the edge.
4. Set each step to **Off**, **Allowed** or **Required**.
   A required step occurs at least once. A permitted step can occur more than once.
5. Select **Generate pattern**. If no pattern fits, change the length, step selection or side.
   For example, one Mohawk changes sides. Two consecutive Mohawks return to the starting state.

See the [settings](images/steps.png) and the [practice card](images/pattern.png).
Read down the first column of edge codes. Each row gives the state after that step.
In the example, start at LFO. Do a Loop, Three Turn, Choctaw and Rocker.
You finish at RBO. Follow **Repeat** for the same steps from RBO to LFO.

Swipe the card left or right, or select **Next pattern**, for another random draw.
The same pattern can occur again. Select **Change settings** to edit your selection.
A reload clears the pattern and its settings.

## What the generator checks

The Rust service checks each transition and the state at the end of the pass.
It assumes that you can continue on the exit edge without an intermediate step.

| Step | Changes from entry to exit |
| --- | --- |
| Three Turn, Bracket | Direction and edge |
| Rocker, Counter | Direction |
| Loop, Twizzle with full revolutions | None |
| Mohawk | Foot and direction |
| Choctaw | Foot, direction and edge |

The check does not cover speed, balance, the path on the ice or competition credit.
The pattern does not add a step sequence to your program.
