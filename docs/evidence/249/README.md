# B · Offer only parts with a complete connection (#249)

#247 B, US-03 to US-05. See the P05, P06, P14, P21 and P22 images in #249.

## Cause

`POST /api/v1/connections/options` used solo jumps to make the list of first parts.
A solo jump can be available although no connection starts with it. The service now uses only complete connections.
The request and response fields are the same.

The service also offered 18 single-jump sequences with three occurrences of 1A in Silver, for example `1A+1A+W+SEQ`.
A Waltz counts as a downgraded 1A, so each of these sequences violates the repetition rule. The service now offers a Waltz only where a 1A fits.
You can still open and assess a saved program or exclusion with one of these sequences.

## Checks

| ID | Initial state | Test | Result at 7a3a393 |
| --- | --- | --- | --- |
| B1 | Empty Adult Bronze program | [`both builders offer only first jumps that permit a pair and explain when none exists`](../../../web/tests/builder.spec.ts) | Failed. The builder showed six first parts. Bronze permits five. |
| B2 | Same direction, then 1T and 1Lo off, then 1Lo on | The same test and [`bronze_parts_lead_only_to_the_permitted_pairs`](../../../service/tests/manual.rs) | Failed. The service offered 1Lz without a second jump. |
| B3 | Adult Silver and Gold, then Axel off | [`Silver keeps W+1T until Axel is off and Gold keeps the triple after its pair is excluded`](../../../web/tests/builder.spec.ts) and [`waltz_and_axel_limits_control_silver_and_gold_parts`](../../../service/tests/manual.rs) | The browser control case passed. The values of W+1T did not change. |
| B4 | Adult Gold with 1Lz+1Lo excluded | The same browser test, [`optional_pair_completion_third_jump_and_exact_exclusion_are_independent`](../../../service/tests/manual.rs) and [`Gold corrections preserve the prefix and leave the program intact until replacement`](../../../web/tests/builder.spec.ts) | The control cases passed. |

The [Adult announcement, page 9](https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Fansite/Figure-Skating/2026-2027/Events/Adult-Skating/Documents/IAFSC-Technical-Announcement---2026-27--1--1786956273-6936.pdf#page=9) permits one Bronze pair of single jumps without Axel.
The landing edge permits only a toe loop or loop in the same direction. This gives ten pairs. With mixed directions, there are 25 pairs.
The service test makes these sets from the rules and follows each offered part to its end.
The repetition count and the downgrade of the Waltz stay in
[`bronze_waltz_is_ignored_and_retains_planned_identity`](../../../tests/waltz_planning.rs) and the
[Waltz tests for Silver and Gold](../../../tests/category_features.rs).
For Silver, [`silver_parts_lead_to_every_permitted_connection`](../../../service/tests/manual.rs) makes all 366 permitted
connections from the rules and compares them with the offered parts.

All tests pass with the correction. B1 covers US-03. B2 covers US-03 and US-05. B3 and B4 cover US-04.

An exact exclusion is a personal preference. It does not remove a part, because the skater can add the connection and see the conflict.
**Exclusions** also needs the excluded connection for **Restore connection**.

## Screenshots

The first images show the Bronze builder without a selected part. W is not in the list after the correction.
The [Gold triple](after/gold-triple-390.png) stays available after the exclusion of its pair (B4).
[Silver W+1T](after/silver-waltz-390.png) gives 0.40 (B3). The control cases look the same before the correction.
**Exclusions** shows the same [parts](after/exclusions-390.png) as the program builder. [Before](before/exclusions-390.png), it also showed W.
The second images show the builder with toe loop and loop off. Before the correction, 1Lz was selectable and led to an error.

| Viewport | First parts before | First parts after | No connection before | No connection after |
| --- | --- | --- | --- | --- |
| 320 × 568 | [Before](before/bronze-parts-320.png) | [After](after/bronze-parts-320.png) | [Before](before/no-toe-loop-or-loop-320.png) | [After](after/no-toe-loop-or-loop-320.png) |
| 390 × 844 | [Before](before/bronze-parts-390.png) | [After](after/bronze-parts-390.png) | [Before](before/no-toe-loop-or-loop-390.png) | [After](after/no-toe-loop-or-loop-390.png) |
| 844 × 390 | [Before](before/bronze-parts-844.png) | [After](after/bronze-parts-844.png) | [Before](before/no-toe-loop-or-loop-844.png) | [After](after/no-toe-loop-or-loop-844.png) |
| 1280 × 900 | [Before](before/bronze-parts-1280.png) | [After](after/bronze-parts-1280.png) | [Before](before/no-toe-loop-or-loop-1280.png) | [After](after/no-toe-loop-or-loop-1280.png) |

## P1 comparison

Only the first parts and the message for an empty list changed. The layout and the control sizes are the same.
