# 0006. Store the last practice pattern in the browser

Accepted. This decision changes one part of [ADR 0005](0005-independent-practice.md): the pattern no longer stays only in memory.

A skater lost the pattern and all settings after a visit to the start page or a reload.
Store the last pattern with its settings under the localStorage key `skating-steps`.
Use one key for the browser. Do not connect it to a program, the planner or its workspace.

Check the stored data before use. Ignore data that the generator cannot show.
If storage is not available, practice continues in memory.
Keep earlier patterns only in memory until the skater leaves the generator.
