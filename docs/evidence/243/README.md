# G. Program names in the library

[Issue 243](https://github.com/tizian-bitschi/skating-program-lab/issues/243) implements correction G in [issue 234](https://github.com/tizian-bitschi/skating-program-lab/issues/234).
The checks cover US-13, US-14 and US-18.

## Browser checks

Use the [library tests](../../../web/tests/library.spec.ts) with the local service and one worker.
The first two tests failed on `09d24f5`. Both passed after the change.

| Test | Before | After |
| --- | --- | --- |
| `empty library offers a new program without shared naming or save controls` | [One name field instead of zero](empty-before.png) | [Only New program](../../guide/images/library-empty.png) |
| `independent draft has its own rename and copy actions` | [No Edit control on the draft](draft-before.png) | [One draft](../../guide/images/library-draft.png) with [its own actions](../../guide/images/draft-menu.png). Cancel both actions and reload. Adult Silver and 1T stay in the draft. |
| `save, copy and rename only the target at ${width}px` | [Save version above the list](library-before.png) | [Favorite Summer and active Winter](../../guide/images/library.png). Use Program menu to save a version. |
| `Summer opens with the Winter draft and edits stay independent after reload` | [New program](new-program-before.png), [Rename](rename-program-before.png), [Make a copy](copy-program-before.png) | Cancel [New program](../../guide/images/new-program.png), [Rename](../../guide/images/rename-program.png) and [Make a copy](../../guide/images/copy-program.png). Reload Winter. Then copy 1T and 1S to Summer. Add 1Lo only to Summer. |
| [`a saved suggestion leaves the current draft unchanged and training exports the original order`](../../../web/tests/app-workflow.spec.ts) | [Copy a suggestion](copy-suggestion-before.png), [saved copy](variant-before.png) | [Copy Suggestion 1](../../guide/images/copy-suggestion.png). Check focus, selection, scroll position and the original draft. [Final and the draft](../../guide/images/variant.png) have separate rows. |

The tests for the two copy procedures also passed before the change.
The touch tests use German, English and Russian at 320 × 568, 390 × 844, 844 × 390 and 1280 × 900.

The first run of `library.spec.ts`, `product-behavior.spec.ts` and `app-workflow.spec.ts` passed all 87 tests.
After the spacing change and the additional dialog checks, all nine selected tests passed again.
