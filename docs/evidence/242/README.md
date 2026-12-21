# F · Show each difference once

[Issue 242](https://github.com/tizian-bitschi/skating-program-lab/issues/242) implements [story 12 in issue 234](https://github.com/tizian-bitschi/skating-program-lab/issues/234).
See also issue 225, stories 34 and 35 in issue 208 and decisions Q47, Q49 and Q50.

## Browser checks

All 18 tests passed with one worker.

The [comparison tests](../../../web/tests/comparison.spec.ts) use the local planning service.
Run this command in `web` after `npm run build`.

```sh
npm test -- comparison.spec.ts comparison-identity --workers=1
```

- **Bronze comparison shows each difference once at 390px** failed on c77150d.
  The expanded suggestion showed two occurrences of 1S. The expected count was one.
  See the [original lists](before.png).
- The test passed at 320 × 568, 390 × 844, 844 × 390 and 1280 × 900 in English, German and Russian.
  The [short lists](../../guide/images/bronze-comparison.png) and the [full lists](../../guide/images/bronze-full.png) show the same two Bronze suggestions.
  The images use a width of 390 pixels and extra height to show both lists above the navigation bar.
  Each suggestion contains one different jump at 0.40 BV. The accessibility tree also contains each code once.
- **Bronze comparison marks only the extra solo Flip** checks two actual occurrences at 0.50 BV each.
- **Winter joins a Bronze comparison only on request** checks the current program at 5.70 BV.
- [Whole-element multiplicity, compound order and uncapped selection](../../../web/tests/comparison-identity.spec.ts) uses synthetic results for different credit and reversed jump order.
  Before the change, no full row had the **Different credit** label. The test now finds both changed values, 2.10 and 0.60.
