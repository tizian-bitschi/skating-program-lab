# 0004. Keep one local training note per saved program

[ADR 0005](0005-independent-practice.md) replaces this decision for #209.

A skater can repeat the same exercise with different versions of one program.
A change to the exercise must have no effect on the plan or its exports.

Use one localStorage key with the prefix `skating-c2-note-v1:` and the stable library program ID.
Keep the step order, positions, state paths and generator settings together.
Read and check the note separately from the library and workspace.
Open the saved pattern without a service request.
Only an explicit action can attach, replace or remove the note.
Check the active program ID and the stored note again before a write.
Use one synchronous write for replacement. If it fails, keep the old note and the visible exercise.

All versions use the same key. Keep it when the program goes to the trash.
A copy has a new ID and starts without a note.
The note stays outside assessment, search, version history and program exports.
The same browser profile and site are necessary for access.
