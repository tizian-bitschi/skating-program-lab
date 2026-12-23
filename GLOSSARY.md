# Skating Program Planning

Vocabulary for technical program planning under a selected competition profile.

## Language

**Program**:
A named plan with one category, its elements in skating order, personal settings and versions.
**My programs** lists all programs.
_Avoid_: Library entry

**Program state**:
The current content of a program, with all changes. The browser stores it automatically.
Each program has its own state.
_Avoid_: Draft without a program

**Version**:
A numbered copy of a program state that the skater saves with **Save version**.
A later change to the program does not change it.

**Step pattern**:
An ordered list of practice steps. The exit foot, direction and edge of each step give the entry state of the next step.
The final state permits a repeat on the same side or, as a mirror image, on the opposite foot in the same direction and on the same edge.
A change of foot can connect the final state to the mirror image.

**Change of foot**:
A step onto the other foot in the same direction at the end of a pass on alternate sides. It is not a numbered step.

**Training note** (retired):
A step pattern that an earlier release saved for all versions of one program.
The step generator no longer reads or changes these data.

**Axis**:
The straight reference line along a step pattern.

**Step tracing**:
A diagram of the blade path for one pass. Each numbered label gives the entry edge and step code.

**Lobe**:
A curve on one side of the axis. At the end of a lobe the pattern crosses the axis and curves the other way.

**Glide**:
In an S pattern, a full lobe on the same foot, direction and edge without a numbered step.
At the start of a mirrored repeat, the glide can continue the last lobe of the previous pass.

**Jump element**:
A solo jump, jump combination or jump sequence occupying one jump-element place in a program.

**Same-direction connection**:
A connection whose listed jumps all rotate in the same direction. The direction can be clockwise or counterclockwise.

**Mixed-direction connection**:
A connection containing listed jumps that rotate in different directions.
_Avoid_: Illegal connection

**Planning preference**:
A personal restriction on proposed program content, separate from competition-rule eligibility.
_Avoid_: Competition rule

**Personal maximum**:
An upper bound on one exact regular-spin abbreviation's planned level, one
jump kind's listed rotation class, or the step-sequence planned level. It intersects other planning preferences and
competition eligibility without changing scoring or competition rules.

**Listed rotation class**:
The notation class Single through Quintuple. Single Axel means 1A; it does not
mean a literal count of physical turns.

**Distinct optimal composition**:
A multiset of whole counted elements at the proved maximum credited base value
under the selected profile and personal restrictions. Whole-element order does
not distinguish compositions; permitted internal jump order in a compound does.
Optional movements ignored by the resolved profile mechanism do not distinguish
compositions. Every required occurrence retains its exact multiplicity and caller
identity, including required ignored movements. Counted zero-value elements remain
part of composition identity.
