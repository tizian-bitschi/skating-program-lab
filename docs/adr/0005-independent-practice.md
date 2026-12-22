# 0005. Keep step practice independent of the program library

Accepted for #209. This decision replaces [ADR 0004](0004-training-note.md).
[ADR 0006](0006-stored-practice.md) changes how the browser keeps the pattern.

A skater can practise without a program. Start the generator from the start page.
Keep the pattern in memory. Give the generator only the language and display size.
Do not pass a program ID. Do not start the planner to generate a pattern.

Keep existing training notes in browser storage. Do not read, convert or delete them.
A skater can download the tracing of a pass as an SVG file.
