# E · Explain the credit of the second Senior solo (#252)

#247 E, US-10. See the P19 and P20 images in #252.

## Checks

| ID | Initial state | Test | Result at 7a3a393 |
| --- | --- | --- | --- |
| E | Senior Women and Senior Men with 3A, 3A, CCoSp4, FSSp2, StSq4, ChSq1 and ChSp1 | [`${category} explains the 80 percent credit only on the second solo 3A`](../../../web/tests/product-behavior.spec.ts) | Failed. The values were correct, but the row gave no reason. |
| E, service | Two solos, a solo and a connection in both orders, two solo 2A and three solo 3A | [`only_the_second_identical_senior_solo_reports_a_reduced_credit`](../../../service/tests/manual.rs) | Failed. The response had no reason. |
| E, order | Two solo 4T, then a move | [`Senior credit follows the second solo 4T after a move`](../../../web/tests/product-behavior.spec.ts) | Control case. Passed. |

All tests pass with the correction.

[Rule 612, page 71](https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Governance/Isu-Regulations/2026-FS---Pair-Sports-Rules-FINAL-20260513-1778685370-9916.pdf#page=71)
gives 80% for the second identical solo. Communication 2786 gives 8.00 for 3A.
The expected total is 8.00 + 6.40 + 4.20 + 2.80 + 4.10 + 3.50 + 3.50 = 32.50.

The reason comes from the scorer. The scorer marks the reduced row with `+REP`, and the service reads this mark.
The browser does not compare codes or values. The [response field](../../c2-manual.md#integration-boundary) is optional.
The scoring rules and the values did not change.

## Screenshots

| Viewport | Before | After |
| --- | --- | --- |
| 320 × 568 | [Before](before/second-solo-320.png) | [After](after/second-solo-320.png) |
| 390 × 844 | [Before](before/second-solo-390.png) | [After](after/second-solo-390.png) |
| 844 × 390 | [Before](before/second-solo-844.png) | [After](after/second-solo-844.png) |
| 1280 × 900 | [Before](before/second-solo-1280.png) | [After](after/second-solo-1280.png) |
