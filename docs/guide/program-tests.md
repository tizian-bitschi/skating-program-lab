# Tests for program entry and the workspace

[Program guide](program.md) · [Feature inventory](coverage.md) · [Category tests](category-tests.md) · [Suggestion tests](suggestion-tests.md)

Each link names a test in the selected file. Titles with variables cover several runs.

## [Step patterns](steps.md)

| Expected result | Test |
| --- | --- |
| A reload and a visit to the start page keep the pattern and its settings. **Previous pattern** restores the first pattern. Unfinished settings do not replace it. | [`the generator keeps its settings and pattern and returns to the previous pattern`](../../web/tests/simple-flows.spec.ts) |
| The generator ignores incomplete stored data and opens the settings. | [`the generator ignores damaged stored data`](../../web/tests/simple-flows.spec.ts) |
| Four Three Turns from LFO have the entries LFO, LBI, LFO, LBI and the exits LBI, LFO, LBI, LFO. The labels are above their columns. | [`a Three Turn from LFO shows LBI as its exit and the entry of the next step`](../../web/tests/edge-roles.spec.ts) |
| The edge legend opens in each language. On a phone, it is in the menu. The tracing does not move. | [`the edge legend opens in each result view at ${width} x ${height}`](../../web/tests/edge-roles.spec.ts) |
| The legend names both edges for rows such as LFO → LBI. It names only the exit edge for rows with one edge. | [`the legend names the edges that the step rows show`](../../web/tests/edge-roles.spec.ts) |
| The first pass shows LFO → RFO and the repeat shows RFO → LFO with 4 or 16 steps. The line stays in view at the start, middle and end. | [`${name} keeps its length and boundary edges in view in both passes`](../../web/tests/long-patterns.spec.ts) |
| 16 steps with glides (Rocker, Loop and Mohawk) count as 16 steps in both passes. The line also stays in view in the full tracing. | [`glides do not count and the summary follows the selected pass`](../../web/tests/long-patterns.spec.ts) |
| One Loop from LFO shows one step and LFO → LFO in each language. | [`one step uses the singular in each language`](../../web/tests/long-patterns.spec.ts) |
| In landscape from 568 × 320, the card uses at least 90% of the height below the header. All buttons are beside it. | [`landscape gives the full height to the card and keeps the controls beside it`](../../web/tests/long-patterns.spec.ts) |
| Without a touch screen, the instructions name **Next pattern** only. The mouse and the keyboard request a new pattern. | [`mouse users read how to select the next pattern and get it with the mouse and the keyboard`](../../web/tests/edge-roles.spec.ts) |
| With a touch screen, the instructions also name the swipe. | [`touch users read about the swipe and can use the button`](../../web/tests/edge-roles.spec.ts) |
| Each pass, settings and SVG action has the same name on a phone and on a desktop. | [`pass, settings and SVG actions have the same names on a phone and on a desktop`](../../web/tests/edge-roles.spec.ts) |
| The settings, the result and the full tracing have the same header. Practice stores only the language, its settings and the pattern. | [`practice keeps one header from the settings to the tracing at ${width}px`](../../web/tests/headers.spec.ts) |
| The eight step types each have three buttons. A tap or Space changes the selection directly. | [`each step condition changes with one tap or one key`](../../web/tests/step-conditions.spec.ts) |
| The back arrow shows its name in three languages. The language selector shows the code and has a full name for each option. | [`the practice back arrow shows its local name on hover and keyboard focus`](../../web/tests/start.spec.ts) |
| At 320 × 568, scroll to Choctaw. All three buttons and **Generate pattern** are visible together. | [`Choctaw choices and Generate stay in reach together at 320 × 568`](../../web/tests/step-conditions.spec.ts) |
| The German settings show all eight rows at 390 × 844. | [`all eight step rows fit above Generate at the reference size`](../../web/tests/step-conditions.spec.ts) |
| Two one-foot turns have no mirrored repeat without a change of foot. With it, 12 patterns fit. | [`a_change_of_foot_joins_one_foot_turns_to_the_mirrored_repeat`](../../service/tests/steps.rs) |
| **Required** gives only patterns with a change of foot. | [`a_required_change_of_foot_excludes_passes_that_already_end_on_the_other_foot`](../../service/tests/steps.rs) |
| SA-LFO-13 opens a pattern that ends on LFI and repeats from RFO. | [`a_code_opens_a_pattern_with_a_change_of_foot`](../../service/tests/steps.rs) |
| The setting changes the number of patterns, returns after a reload and is hidden for the same side. | [`one-foot turns reach the other side with a change of foot`](../../web/tests/change-foot.spec.ts) |
| The change of foot is on the lobe after LFI and on the axis after LFO. It has no number and is not counted. | [`the change of foot follows the last step without a number at ${width} x ${height}`](../../web/tests/change-foot.spec.ts) |
| Stored settings from an earlier release permit the change of foot. | [`settings from an earlier release permit the change of foot`](../../web/tests/change-foot.spec.ts) |
| Help opens after you reload the settings. | [`practice settings and Help return after reload`](../../web/tests/step-conditions.spec.ts) |
| All eight steps give the specified exits from each of the eight states. | [`original_eight_state_transition_table`](../../service/src/steps.rs) |
| Only the steps on the axis reverse the curve. | [`only_axis_steps_reverse_the_curve`](../../service/src/steps.rs) |
| The service supports lengths from 2 to 16 with a Loop and Counter on the same side. It rejects a pattern without axis steps. | [`serpentine_places_each_step_and_closes_both_passes`](../../service/tests/steps.rs) |
| Two Rockers permit a same-side repeat. They do not permit a mirrored repeat, also with an additional Mohawk. | [`empty_lobes_keep_the_edge_and_do_not_count_as_steps`](../../service/tests/steps.rs) |
| With an empty library, only the two step requests occur. The first pass ends at RFO. Back selects the generator. | [`practice starts without a planner or library and Back restores focus`](../../web/tests/start.spec.ts) |
| The planner uses the language of an earlier workspace until you select a language. | [`the planner restores the old workspace language unless a language was selected`](../../web/tests/start.spec.ts) |
| The desktop help button shows its name when you move the pointer over it or use the keyboard. | [`desktop help shows its label on hover and keyboard focus in both views`](../../web/tests/start.spec.ts) |
| Back closes the dialog and returns the focus to Help. | [`Back closes help before leaving practice`](../../web/tests/start.spec.ts) |
| Both tools have readable controls at four screen sizes in German, English and Russian. | [`touch and keyboard access in ${language}`](../../web/tests/start.spec.ts) |
| For Winter with 1Lz and an old Mohawk pattern, practice leaves the stored data unchanged. No note access occurs. | [`practice leaves the old note, draft, settings and versions untouched`](../../web/tests/library.spec.ts) |
| The training sheet has controls for print and text only. | [`training exports without a practice link ${locale} ${width}`](../../web/tests/app-workflow.spec.ts) |
| Step practice keeps the search result, saved data and text export. The tracing has a separate SVG file. | [`a saved suggestion leaves the current draft unchanged and training exports the original order`](../../web/tests/app-workflow.spec.ts) |
| The card shows the held edges. Two numbered steps with two glides give two full semicircles. | [`two axis steps draw two complete unnumbered glides`](../../web/tests/steps.spec.ts) |
| The phone shows the S pattern by default. Each new card gives the positions and the repeat state. | [`S pattern alternates lobes and axis crossings on a phone`](../../web/tests/steps.spec.ts) |
| At 320 x 568 px, a tap starts the generator and a second tap downloads the SVG in each language. | [`generate and download by touch at 320x568 in ${locale}`](../../web/tests/start.spec.ts) |
| With wide text at 320 px, the pass buttons, the settings button and the menu fit on the screen. | [`both practice passes and tools fit a 320px phone with wide text`](../../web/tests/start.spec.ts) |
| After a scroll to step 16 or step 1, the complete number stays in view at four text sizes. | [`step numbers stay fully visible at fractional line heights`](../../web/tests/steps.spec.ts) |
| On a phone, the path starts at the bottom. The card and actions fit the screen. A skater can switch views and return from settings without a new draw. | [`phone practice shows the entire pass from the bottom and keeps both actions in reach`](../../web/tests/steps.spec.ts) |
| The tracing and SVG file give the entry edge and code for each step of the selected pass. | [`tracing labels use the entry edge of the selected pass and export as SVG`](../../web/tests/steps.spec.ts) |
| The SVG description gives the name of the Mohawk. The repeat starts at RFO and ends at LFO. | [`the selected pass uses local labels and keeps its edge codes in the SVG`](../../web/tests/tracing.spec.ts) |
| Four steps fit on a 320 px phone. The tracing is more than 330 px high at a screen height of 780 px. | [`four steps use the available width on a narrow phone`](../../web/tests/tracing.spec.ts) |
| The four-step tracing keeps its shape. The Three Turn points inwards. The Bracket points outwards. A reversal of the first point changes the result. | [`rotated Three Turn and Bracket cusps point in and out on opposite lobes`](../../web/tests/tracing.spec.ts) |
| For 16 Rockers, the card shows 16 glides. Each step stays next to its mark. The last glide and Rocker stay in view at the end. | [`long S patterns keep glides and steps beside their marks in landscape`](../../web/tests/tracing.spec.ts) |
| A failed request keeps the end of the repeat in view. A new pattern shows the start of the first pass. | [`only a successful replacement returns the card to the starting edge`](../../web/tests/tracing.spec.ts) |
| The start arrow points up on both passes and in both SVG files. Both passes have the same step order. The first ends at RFO. The second ends at LFO. | [`both 16-step passes join every exit to the next entry and export the same arcs`](../../web/tests/tracing.spec.ts) |
| A change of starting foot reflects the lobes across the same axis. | [`opposite starting feet mirror the lobes and keep both crossings on the axis`](../../web/tests/steps.spec.ts) |
| The arcs between turns have a constant radius. Their tangents at the axis are perpendicular to it. | [`the tracing follows circular lobes and crosses the axis at right angles`](../../web/tests/steps.spec.ts) |
| Rockers and Counters have opposite points. Choctaws show two tracks in both pattern types. | [`rockers point into the entry lobe, counters point out and choctaws have two tracks`](../../web/tests/steps.spec.ts) |
| The two tracks of a Choctaw cross one time. Each track joins its arc and has a free end inside the entry lobe. This is also correct for the repeat, backward entries and unequal lobes. | [`a Choctaw joins two opposite lobes with two separate tracks`](../../web/tests/tracing.spec.ts) |
| A free pattern with 16 loops stays on one side and finishes in a horizontal direction. | [`a long free lobe keeps all turns on the same side and returns horizontally`](../../web/tests/steps.spec.ts) |
| On the same side, two lobes and two crossings accept two steps of each type. Three required lobe steps do not fit. | [`serpentine_permits_at_most_one_step_per_lobe`](../../service/src/steps.rs) |
| In a free pattern, a Mohawk and a Rocker take LFO to RFO. The repeat returns to LFO. | [`free_mohawk_and_rocker_mirror_then_return_to_start`](../../service/tests/steps.rs) |
| A Choctaw and a Three Turn take LFO to RFO. The repeat returns to LFO. The pass starts with a glide or a Three Turn. | [`alternate_sides_mirrors_the_choctaw_and_three_turn_exercise`](../../service/tests/steps.rs) |
| From each edge, a mirrored S pattern has an odd number of crossings and at most one step on each lobe in a pass. Three steps have a step on the first and the last lobe. | [`mirrored_passes_have_odd_crossings_and_can_share_a_lobe`](../../service/tests/steps.rs) |
| The repeat of a glide, a Choctaw and a Three Turn shows the lobes on the opposite sides. | [`the mirrored repeat of glide, Choctaw and Three Turn starts on the other foot`](../../web/tests/steps.spec.ts) |
| A stored pattern that changes the direction for the repeat does not return. Its settings stay available. | [`a pattern from an earlier release with a changed direction does not return`](../../web/tests/simple-flows.spec.ts) |
| A four-step return with required Rocker and Loop needs two of each. These steps cannot change feet. | [`required_steps_fit_exact_length_or_report_no_pattern`](../../service/tests/steps.rs) |
| From RBI, 2 or 16 Rockers return to RBI. Two or 16 Mohawks also return to RBI. Other steps are off. Lengths outside the limits prevent generation. | [`practice boundaries preserve every entry, exit and repeat condition`](../../web/tests/practice.spec.ts) |
| A late reply cannot close Help or take the skater back from the planner. | [`late generation keeps ${destination} open`](../../web/tests/practice.spec.ts) |
| The length buttons show their names in all three languages. | [`length buttons show their names on hover and keyboard focus`](../../web/tests/practice.spec.ts) |
| Back and Cancel keep the second pass and its settings after edits or a service failure. | [`Back and Cancel restore the selected pass after a failed edit`](../../web/tests/practice.spec.ts) |
| At 320 pixels with wide text, tap **+** to change 4 to 5. Tap **−** to return to 4. Both buttons stay in view in all three languages. | [`wide text leaves both length buttons usable at 320 pixels`](../../web/tests/practice.spec.ts) |
| The controls fit four screen sizes in three languages. | [`readable settings in ${locale}`](../../web/tests/practice.spec.ts) |
| Four patterns fit the settings. **Next pattern** shows all four before one occurs again. The line shows the position from 1 to 4. After a reload, the next pattern is different. | [`Next pattern shows all four patterns before one occurs again`](../../web/tests/steps.spec.ts) |
| The settings show 16, 160, 179,200 and 174 billion patterns for 3, 4, 8 and 16 steps. Rockers alone give no mirrored pattern. The number stays in view at 320 x 568. | [`the settings show the number of possible patterns before generation`](../../web/tests/steps.spec.ts) |
| Without the number, the generator gives a pattern. | [`a failed count does not prevent a pattern`](../../web/tests/steps.spec.ts) |
| On a phone, the menu names four actions. A tap outside closes it and keeps the pattern. Two buttons are at the bottom. | [`the phone menu names each action and closes without a change`](../../web/tests/steps.spec.ts) |
| The link for SA-LFO-81 opens a glide, a Choctaw and a Three Turn. The settings agree. The address no longer contains the code. | [`a shared link opens its pattern and leaves a clean address`](../../web/tests/pattern-code.spec.ts) |
| A link in the open generator keeps the current pattern as the previous one. | [`a link in the open generator keeps the current pattern as the previous one`](../../web/tests/pattern-code.spec.ts) |
| The settings accept a code in small letters and a full link. SA-LFO-48 gives a message and keeps the last pattern. | [`the settings open a code or a link and keep the pattern after an invalid code`](../../web/tests/pattern-code.spec.ts) |
| A computer copies the link. If it cannot copy, the page shows the link. | [`a computer copies the link and shows it if the clipboard is not available`](../../web/tests/pattern-code.spec.ts) |
| A phone opens its share dialog in three languages. A cancellation shows no message. | [`a phone uses its share dialog and accepts a cancellation`](../../web/tests/pattern-code.spec.ts) |
| The service opens generated codes of 2, 5 and 16 steps for all edges, sides and pattern types without a change. | [`a_code_opens_the_same_pattern`](../../service/tests/steps.rs) |
| The service rejects codes with incorrect parts and patterns that the generator cannot give. | [`codes_that_the_generator_cannot_give_are_invalid`](../../service/tests/steps.rs) |
| A Three Turn, a Choctaw and a Loop start and end on a lobe. The drawing and the rows agree in both passes. | [`three steps on alternate sides start and end on a lobe`](../../web/tests/steps.spec.ts) |
| Two Rockers are the only pattern. The message is in view in three languages and **Next pattern** is disabled. | [`the only pattern gives the reason and disables Next at ${width} x ${height}`](../../web/tests/steps.spec.ts) |
| The service returns each of four patterns once and then starts a new round with a different pattern. | [`each_pattern_occurs_once_before_one_occurs_again`](../../service/tests/steps.rs) |
| The service returns the only pattern again. Exclusions that do not fit have no effect. | [`the_only_pattern_stays_available_and_other_exclusions_have_no_effect`](../../service/tests/steps.rs) |
| On alternate sides, 2, 3, 4 and 5 steps give 8, 16, 160 and 960 patterns. Three Rockers give zero. | [`the_count_includes_each_permitted_order`](../../service/tests/steps.rs) |
| For a required Mohawk and Rocker, a left swipe and Next pattern each send one request. A right swipe sends none. | [`swipe a repeatable step pattern and correct impossible settings`](../../web/tests/steps.spec.ts) |

## [Local service](README.md#start-the-application)

| Expected result | Test |
| --- | --- |
| The service offers six categories and twenty spin forms. It rejects an unknown context. | [`six_profiles_and_twenty_forms_are_real_and_unknown_context_is_rejected`](../../service/tests/http.rs) |
| The catalog and the registry have the same profiles. The service adds the extra references only to the response. | [`listed_profiles_match_the_registered_profiles`](../../service/tests/http.rs) |
| Only the exact source edition supplies the original document link. The service gives separate Bronze references for jumps, spins, steps and choreography. | [`original_source_urls_match_exact_document_editions`](../../service/tests/http.rs) |
| A registered profile changes the available elements in the browser. | [`an independently registered policy uses the unchanged browser and HTTP path`](../../web/tests/repertoire.spec.ts) |
| The service distinguishes Off, Basic and an omitted maximum. The spin limit also applies to V variants. | [`off_basic_and_omitted_maxima_are_distinct_and_v_levels_share_the_form`](../../service/tests/http.rs) |
| A category change preserves a previously selected element and reports personal conflicts. | [`category_switch_keeps_unavailable_content_and_personal_conflict`](../../service/tests/manual.rs) |
| The maximum and the manual assessment agree with independent values for four workflows in each of seven profiles. | [`seven_profiles_four_workflows_prove_literal_bounds_at_public_http`](../../service/tests/workflow_matrix.rs) |

## [Choose a profile and use the workspace](program.md#check-a-bronze-program)

| Expected result | Test |
| --- | --- |
| Each built-in category opens its own repertoire. | [`every service-advertised built-in profile renders through the same UI`](../../web/tests/repertoire.spec.ts) |
| The six categories show the applicable topics, editions, pages and links. The Bronze list excludes fall deductions on page 11. | [`each category cites the applicable editions and locations without deductions`](../../web/tests/source-links.spec.ts) |
| Page 11 occurs once with all its topics. A different edition or document keeps its own page 11 and link. | [`a repeated page keeps all topics but stays apart from other documents and editions`](../../web/tests/source-links.spec.ts) |
| The same edition shows pages 1 and 11 once each in the order received. | [`one edition keeps page 1 and page 11 in either order without duplicates`](../../web/tests/source-links.spec.ts) |
| After a change from Silver to Bronze, the source for `1A` gives the jump restriction on page 11. | [`the Bronze finding for a Silver Axel cites only jump eligibility`](../../web/tests/source-links.spec.ts) |
| A transition finding for Rule 610 shows only the combination rule on page 65. | [`a Rule 610 transition finding cites only the combination rule`](../../web/tests/source-links.spec.ts) |
| An unknown location keeps its text. The planner adds no link. | [`unmapped locations keep their original text and have no inferred link`](../../web/tests/source-links.spec.ts) |
| In all three languages, the Bronze list gives the topic, page, edition and link for each of five documents. A separate note gives the application assumption. The third `1T` gets 0.00. The total stays at 0.80. | [`Bronze separates the application assumption, repetition limit and credit in ${locale}`](../../web/tests/source-links.spec.ts) |
| The original document link identifies the table edition in each language. | [`original source edition link preserves exact reference`](../../web/tests/source-links.spec.ts) |
| A saved language takes priority. An unsupported browser language gives English. | [`saved locale wins over browser locale; unsupported browser falls back to English`](../../web/tests/workspace.spec.ts) |
| The program, suggestions and exclusions have separate pages in each language. | [`desktop gives the program, suggestions and exclusions separate pages with one scroll`](../../web/tests/layout.spec.ts) |
| The four buttons have the same order, icons and focus behavior in all three languages. | [`labelled destinations and current child ${locale} ${width}`](../../web/tests/icons.spec.ts) |
| Back returns focus to **Exclusions**. After the rules, Back returns focus to the program menu. Practice opens from the start page. | [`return to the caller from exclusions and rules at ${width}px`](../../web/tests/icons.spec.ts) |
| Each selection adds one entry. Replace changes only the second of two identical entries. | [`add once and replace only the selected entry ${locale} ${width}`](../../web/tests/icons.spec.ts) |
| Keyboard navigation opens the selected phone area without hiding active controls. | [`phone navigation exposes full panels with keyboard focus and bottom clearance`](../../web/tests/layout.spec.ts) |
| Switching areas preserves the element query and the active search. | [`phone panel changes preserve an in-flight real search and editor query`](../../web/tests/panels.spec.ts) |
| A change of area keeps the code filter and both Bronze matches. | [`navigation keeps the Bronze code filter and its two matches`](../../web/tests/panels.spec.ts) |
| Both starting paths use the correct required entries. Selection and page position survive navigation. | [`both planning paths preserve required occurrences and search ownership at ${width}px`](../../web/tests/panels.spec.ts) |

## [Enter and assess a program](program.md#edit-the-plan)

| Expected result | Test |
| --- | --- |
| Four `1T` in Adult Gold give one finding: 4 jumps, maximum 2, replace 2. | [`four equal jumps give one finding with the correct number of replacements`](../../web/tests/simple-flows.spec.ts) |
| The Bronze program gives 0.60, 1.60 and 3.50 in order. The sheet and text file give a total of 5.70. | [`Bronze element names from catalog to print and download in ${locale}`](../../web/tests/element-names.spec.ts) |
| A suggestion keeps the three Bronze elements. The comparison gives the credited values without a BV suffix on each row. | [`Bronze suggestion and comparison show each required name and credit`](../../web/tests/element-names.spec.ts) |
| The German name for 1T and 2T is Toeloop. The connection has a Lutz, an Euler and a Flip in this order. | [`Gold distinguishes rotation classes in codes and spells out Euler`](../../web/tests/element-names.spec.ts) |
| A new program keeps the original and the copy in the library. | [`program menu copies the draft and starts a new program without losing the original`](../../web/tests/continuous-editor.spec.ts) |
| The new name stays after a reload. The version count stays at one. | [`Enter renames an active program without saving a changed draft as a version`](../../web/tests/continuous-editor.spec.ts) |
| Hover and keyboard focus show the menu label in each language. | [`program menu label is visible on hover and keyboard focus in all languages`](../../web/tests/continuous-editor.spec.ts) |
| At row 16, the confirmation stays in view and the menu keeps the focus. | [`saving from the sticky menu keeps the confirmation clear of controls`](../../web/tests/continuous-editor.spec.ts) |
| Winter shows 5.70 above three rows. A touch on the confirmation reaches the page below it. | [`Winter shows one title, credited points and ordered actions clear of confirmation`](../../web/tests/continuous-editor.spec.ts) |
| The search conditions show the change to a required entry. | [`row requirement changes the search conditions`](../../web/tests/continuous-editor.spec.ts) |
| Undo and Redo stay in view when you change row 16. | [`history stays visible and leaves the last row accessible on long programs`](../../web/tests/continuous-editor.spec.ts) |
| The menu closes on Back. Rename selects the name field. | [`continuous editor keeps the title and returns focus after Back and Rename`](../../web/tests/continuous-editor.spec.ts) |
| The Bronze total changes from 5.70 to 5.40. Only the spin has a level control. | [`Bronze 2026/27 checks the selected spin level only`](../../web/tests/continuous-editor.spec.ts) |
| Press Enter to move the toe loop down twice and up twice. The focus changes direction only at the ends. | [`keyboard moves keep the same direction until the first or last row`](../../web/tests/continuous-editor.spec.ts) |
| Move one of two toe loops. Undo restores the last row and its required status. | [`moving one toe loop preserves its flag and undo restores the last removed row`](../../web/tests/continuous-editor.spec.ts) |
| [Replace a connection](program.md#edit-the-plan) to correct a jump repetition. The spin finding and required settings stay. | [`replacing one affected connection keeps the other finding and all occurrence identities`](../../web/tests/product-behavior.spec.ts) |
| [Replace, move or remove one repeated jump](program.md#correct-a-violation) in each language. Escape returns focus. Undo restores the removed jump. | [`correct a repeated jump and move the chosen occurrence ${locale}`](../../web/tests/icons.spec.ts) |
| Each category permits the maximum number of jumps. One more jump causes a violation. The check identifies each missing role. | [`${category} checks the jump limit and each missing role`](../../web/tests/product-behavior.spec.ts) |
| The app checks saved data from both earlier modes without a write. | [`legacy complete=${complete} checks the draft and version without writing`](../../web/tests/product-behavior.spec.ts) |
| A Bronze Waltz gives 0.00 BV. | [`an ignored Bronze Waltz has known zero credit`](../../web/tests/product-behavior.spec.ts) |
| Two toe loops in Bronze pass the repetition check. Three give one finding after a page change. | [`Bronze reports one repetition for three toe loops after navigation`](../../web/tests/product-behavior.spec.ts) |
| [Move the connection](program.md#edit-the-plan). The excess mark moves to its second jump. The total stays at 1.40 until replacement. | [`Bronze excess follows the component in skating order`](../../web/tests/product-behavior.spec.ts) |
| The current draft keeps its BV when an earlier complete check finishes. | [`a late complete response cannot replace the edited draft`](../../web/tests/product-behavior.spec.ts) |
| Winter gives a green check mark and 5.70. Silver with 1Lz gives amber and 0.60. Three 1T in Bronze give red and 0.80. The library and the training sheet agree. A violation has priority over a missing spin. | [`compliant, incomplete and noncompliant programs have different text, symbols and colors in each view`](../../web/tests/check-states.spec.ts) |
| Lutz off keeps 5.70 and the compliant result. The row and the conflict list give the cause in each language. | [`a personal conflict keeps the compliant result and names its cause in each language`](../../web/tests/check-states.spec.ts) |
| A maximum and an exact exclusion give a different cause in each language. | [`a maximum and an exact exclusion give their own cause`](../../web/tests/check-states.spec.ts) |
| A third 1A as a called Waltz has the code 1A in both views. | [`a called Waltz has the code 1A in both repetition findings`](../../web/tests/check-states.spec.ts) |
| The third 1T has the name **Extra jump** in the editor and in the search settings. | [`the same extra jump has one name in the editor and the search settings`](../../web/tests/check-states.spec.ts) |
| Pending and failed checks stay gray. A late reply does not replace the failed check. **Try again** gives 0.60. | [`pending and failed checks stay neutral and a late reply cannot replace the current result`](../../web/tests/check-states.spec.ts) |
| A disabled Lutz in a saved program gives one personal conflict. The compliant program keeps 5.70 BV. | [`a restored personal conflict preserves Bronze compliance and credit`](../../web/tests/product-behavior.spec.ts) |
| The [called Waltz](../specs/waltz-planning.md) and three Axels with different rotations count as four jumps of one kind. | [`called Waltz shares the Axel kind across rotations`](../../web/tests/adoption.spec.ts) |
| After two triple Axels and two triple toe loops, only the second triple Salchow has an excess mark. | [`Senior marks the second execution of the third repeated triple`](../../web/tests/product-behavior.spec.ts) |
| Gold shows a maximum of 3 for all toe loops together. Only the fourth toe loop loses credit. | [`Gold counts three jumps of one kind across rotation classes`](../../web/tests/product-behavior.spec.ts) |
| In Senior Women, the last of `2T`, `3T`, `3T`, `3T` exceeds two limits. The findings show different rows and sources. The missing ChSp1 has one correction. | [`Senior keeps exact and same-kind repetitions on the same jump distinct`](../../web/tests/product-behavior.spec.ts) |
| Four equal toe loops give one finding for both limits. All three languages show the result and source. | [`localized check results and original links stay readable`](../../web/tests/product-behavior.spec.ts) |
| In Bronze, a change from SSpB to SSp1 increases the BV from 5.40 to 5.70. A duplicate sit spin gives 7.30 and a rule finding with the code and source. A level change keeps the finding. Removal clears it. Undo restores it. | [`Bronze explains a duplicate spin and clears the finding after removal`](../../web/tests/product-behavior.spec.ts) |
| Silver shows **Incomplete** and 0.60 BV for 1Lz. Adding the spin corrects the plan. German changes the number format and keeps both codes. | [`Silver automatically reports a missing spin without losing credit`](../../web/tests/product-behavior.spec.ts) |
| The second solo 4T earns 7.60 after a change of order. The first earns 9.50. The sum stays at 17.10. | [`Senior credit follows the second solo 4T after a move`](../../web/tests/product-behavior.spec.ts) |
| Moving or removing a duplicate changes only the selected occurrence. The remaining Lutz keeps 0.60 BV after a category change. | [`manual edits preserve occurrences and assess automatically`](../../web/tests/manual.spec.ts) |
| All six complete plans and the registered test plan pass. Adding a duplicate spin produces a violation. Removing it restores compliance. | [`independent complete fixtures work across six profiles and registered policy`](../../web/tests/manual.spec.ts) |
| A delayed assessment cannot replace the sum for newer entries. | [`late real assessment response cannot replace newer edits`](../../web/tests/manual.spec.ts) |
| Escape closes the picker and returns focus to the program. | [`Escape closes the picker even while a search query is filled and restores focus`](../../web/tests/layout.spec.ts) |
| An unsupported input and a service interruption have separate messages. Retry restores the correct credit for the same plan. | [`assessment errors preserve the plan and retry restores the credited value`](../../web/tests/product-behavior.spec.ts) |
| A personal conflict identifies the connection. Correcting the preference permits a new search. | [`a rotation conflict identifies the required connection and permits correction`](../../web/tests/suggestion-behavior.spec.ts) |
| Releasing one requirement and adding another changes the next calculation. | [`releasing and adding requirements invalidates adoption and submits the new occurrences`](../../web/tests/adoption.spec.ts) |

## [Set personal limits](program.md#adjust-ability)

| Expected result | Test |
| --- | --- |
| After Lutz is off, the undo symbol stays in its position. Its name is **Undo ability change**. The program stays the same. The next undo applies the limit again. | [`the undo symbol keeps its position and names the Ability change at ${width} x ${height}`](../../web/tests/undo-and-expansion.spec.ts) |
| Back restores focus to the button that opened the group. Forward moves focus to the selected group. | [`Forward restores Spins and focus after two visits to Ability`](../../web/tests/ability-groups.spec.ts) |
| In Exclusions, select any other group directly. Back restores focus. | [`Exclusions keeps all four groups accessible and Back restores focus`](../../web/tests/ability-groups.spec.ts) |
| The rotation switch follows the jump limits. Select Off or Single for each listed Bronze jump. | [`Bronze jump choices precede rotation and support touch and keyboard in ${locale}`](../../web/tests/ability-groups.spec.ts) |
| Bronze shows eight eligible spin forms. Basic permits the basic spin. Off removes it. | [`category changes preserve explicit limits and eligible spin controls`](../../web/tests/repertoire.spec.ts) |
| Category limits determine which jumps and step levels the user can select. | [`one category-bounded slider provides Off, Basic and only eligible maxima`](../../web/tests/mixer.spec.ts) |
| In Bronze, switch off CSSp and then SSp separately. Check the catalog, conflict and search result each time. | [`Bronze sit spin variants have independent limits in the catalog and search`](../../web/tests/mixer.spec.ts) |
| The displayed maximum follows the category. A higher personal maximum returns when eligible. | [`category changes clamp the displayed ceiling without erasing saved personal maxima`](../../web/tests/mixer.spec.ts) |
| Search by name shows the full and reduced spin values. Closing the picker adds nothing. A lower ceiling removes both level 3 choices. | [`a named spin search respects the level limit and preserves reduced values`](../../web/tests/product-behavior.spec.ts) |
| Dragging a slider previews the value. Keyboard changes distinguish Off and Basic. | [`fader pointer preview stays local and keyboard preserves Off versus Basic`](../../web/tests/layout.spec.ts) |
| A change to the jump group keeps both connections after a reload. Undo restores the settings. | [`group changes keep duplicate connections and undo restores only the preference`](../../web/tests/ability.spec.ts) |
| The Basic limit keeps SSp1 and the Bronze total of 5.70. | [`Basic keeps the Bronze SSp1 credit and flags only the personal conflict`](../../web/tests/ability.spec.ts) |
| Loop Off keeps both connections. Release the required connection to permit calculation. | [`Loop Off keeps both connections and blocks only the required occurrence`](../../web/tests/ability.spec.ts) |
| A lower limit identifies only the jumps and spins above it. | [`lowering jump and spin ceilings marks only the unavailable occurrences`](../../web/tests/ability.spec.ts) |
| Step and choreography limits keep all entries. | [`step and choreography changes keep whole entries`](../../web/tests/ability.spec.ts) |
| Turn Lutz off and add 1T. The undo symbol in **Ability** restores Lutz and keeps 1T. Turn Lutz off again and add 1S. Ctrl+Z removes 1S. Lutz stays off. | [`the Ability undo keeps later edits and Ctrl+Z reverses the last edit`](../../web/tests/undo-and-expansion.spec.ts) |
| Labels, values and focus in **Ability** are readable in each language. | [`ability labels, values and focus remain readable at ${width}px`](../../web/tests/ability.spec.ts) |
| After several changes, undo reverses only the last limit. A reload keeps both connections and their required flags. | [`rapid changes keep all occurrences and undo only the latest limit`](../../web/tests/ability.spec.ts) |
| A late assessment cannot restore a conflict. | [`late ability assessment cannot restore a conflict after undo`](../../web/tests/ability.spec.ts) |
| Axel Off causes a personal conflict for the called Waltz. | [`called Waltz stays in the program with an Axel Off conflict until undo`](../../web/tests/search.spec.ts) |
| The mixed direction setting survives reload and reaches the assessment. | [`direct rotation preference is localized, persisted and reaches assessment`](../../web/tests/mixer.spec.ts) |
| Mixed directions change the actual set of suggested connections. | [`Bronze mixed directions add two compositions at the same maximum`](../../web/tests/product-behavior.spec.ts) |

## [Connect jumps and exclude exact connections](program.md#connect-jumps)

| Expected result | Test |
| --- | --- |
| In Bronze, tap 1Lz and 1Lo. The value is 1.10 and the search field is empty. Direct entry of 1Lz+1Lo gives the same value. | [`1Lz and 1Lo by touch give 1.10 and an empty search field`](../../web/tests/menu-and-parts.spec.ts) |
| Jump buttons have a border and a focus outline. A tap during a request waits for the answer. A jump that cannot follow is disabled. | [`part buttons show focus and keep a tap while the next parts load`](../../web/tests/menu-and-parts.spec.ts) |
| The full list, **Jumps** and a search lead to the builder. A search for `1F` starts it with `1F`. | [`the full list, Jumps and a jump search lead to the connection builder`](../../web/tests/connection-builder.spec.ts) |
| At 390 px and 320 px, tap `1F` and then `1Lo` two times without a pause. The slow service gives `1F+1Lo+1Lo`. No button moves. | [`two fast taps on 1Lo after 1F give 1F+1Lo+1Lo and no button moves`](../../web/tests/connection-builder.spec.ts) |
| Remove the second of three jumps. The first and third jumps stay. Jumps that do not fit give a message and no addition. | [`the x removes exactly one jump and explains jumps that do not fit`](../../web/tests/connection-builder.spec.ts) |
| Back, Escape and the arrow return from the builder to the list. The next Back closes the list. | [`Back leaves the builder first, then the list`](../../web/tests/connection-builder.spec.ts) |
| **Done** immediately after an addition closes the picker. The page stays in **Program**. | [`Done directly after an added connection returns to the program`](../../web/tests/connection-builder.spec.ts) |
| A pair can end or take a third jump. Keyboard entry and reordering preserve the selected codes. | [`optional pair and third jump, translated names, keyboard reorder and reflow`](../../web/tests/manual.spec.ts) |
| The Gold pair gives 110 hundredths. A third Loop remains available. The Axel sequence gives 170 hundredths. | [`optional_pair_completion_third_jump_and_exact_exclusion_are_independent`](../../service/tests/manual.rs), [`sequence_assumption_is_preserved_and_malformed_transport_is_typed`](../../service/tests/manual.rs) |
| The builder shows a value only for a complete choice. Check the Euler, correction, cancellation and replacement. | [`Gold corrections preserve the prefix and leave the program intact until replacement`](../../web/tests/builder.spec.ts) |
| Bronze offers five first jumps and no Waltz. With 1T and 1Lo off, both builders explain the empty list. With 1Lo on, 1Lz+1Lo gives 1.10. | [`both builders offer only first jumps that permit a pair and explain when none exists`](../../web/tests/builder.spec.ts) |
| W+1T gives 0.40 in Silver. Axel off removes W and 1A as first parts. An excluded Gold pair keeps the longer connection and both solo jumps. | [`Silver keeps W+1T until Axel is off and Gold keeps the triple after its pair is excluded`](../../web/tests/builder.spec.ts) |
| In Bronze, each offered part leads to one of the permitted pairs. | [`bronze_parts_lead_only_to_the_permitted_pairs`](../../service/tests/manual.rs) |
| In Silver, the offered parts lead to all 366 permitted connections and to no others. | [`silver_parts_lead_to_every_permitted_connection`](../../service/tests/manual.rs) |
| In Silver and Gold, each offered part leads to a complete connection. Axel off removes all Axel and Waltz parts. | [`waltz_and_axel_limits_control_silver_and_gold_parts`](../../service/tests/manual.rs) |
| The sequence action and the selected jumps stay in view in all three languages. | [`Gold sequence action stays accessible in all three languages`](../../web/tests/builder.spec.ts) |
| After a reset, searching by part name selects a new connection. The direct step into Axel gives one required sequence worth 1.70 BV after reload. | [`reset a connection and save an Axel sequence as one required entry`](../../web/tests/product-behavior.spec.ts) |
| An excluded pair leaves the solo jumps and a longer connection available. Restoration works even with an unavailable component. | [`exact exclusion preserves pair components and longer wholes, survives reload and unavailable limits`](../../web/tests/exclusions.spec.ts) |
| Editing a part keeps the prefix. Restoring a pair leaves the separate sequence exclusion in place. | [`sequence keys, change-from-position controls and translated touch-sized restore survive categories`](../../web/tests/exclusions.spec.ts) |
| Both Gold pairs keep 1.10 BV. Only the required pair prevents calculation. | [`an exclusion keeps both pairs and only the required pair blocks search after reload`](../../web/tests/exclusions.spec.ts) |
| Release permits a new search without the excluded pair. | [`excluding a required pair blocks calculation until release and preserves the program`](../../web/tests/exclusions.spec.ts) |
| An exclusion from comparison keeps both occurrences. Undo keeps later edits. | [`comparison exclusion preserves both occurrences and undo keeps later edits`](../../web/tests/suggestion-exclusions.spec.ts) |
| Filtering available choices keeps a calculation current. Committing an exclusion invalidates it. | [`committing an exclusion invalidates in-flight creation while catalog search stays presentation-only`](../../web/tests/exclusions.spec.ts) |

## [Save and recover the workspace](program.md#save-and-recover-a-workspace)

| Expected result | Test |
| --- | --- |
| Reload restores the occurrence, requirement and language. The assessment shows 0,60 without a search. | [`workspace reload preserves entries, retention, limits and locale without a search`](../../web/tests/workspace.spec.ts) |
| A category change preserves the saved connection, rotation setting and requirement. | [`exact connection exclusions and rotation preference survive category changes`](../../web/tests/workspace.spec.ts) |
| Both workflows preserve saved program content after adoption, removals and undo. Reload starts no calculation. | [`${path} continuation journey at ${width}px`](../../web/tests/continuation.spec.ts) |
| The saved record contains only workspace inputs. | [`snapshot allowlist contains only bounded workspace inputs`](../../web/tests/workspace.spec.ts) |
| A damaged record stays intact until the user explicitly replaces it. Then **My programs** opens. | [`corrupt snapshot stays intact until explicit replacement`](../../web/tests/workspace.spec.ts) |
| After the replacement of a damaged record, Winter keeps its last stored state with 1T. | [`replacing a damaged workspace keeps the last stored state of the program`](../../web/tests/my-programs.spec.ts) |
| An unsupported format, unknown context or invalid element key cannot overwrite the saved plan. | [`unsupported schema and missing context never fall back or overwrite`](../../web/tests/workspace.spec.ts) |
| A failed save preserves the old copy. Retry saves the current edits for reload. | [`quota failure preserves previous save and explicit retry saves current edits`](../../web/tests/workspace.spec.ts) |
| If storage access fails, the user sees the error and the saved record stays intact. | [`inaccessible storage reports failure and retains its snapshot`](../../web/tests/workspace.spec.ts) |

## Workspace controls

| Expected result | Test |
| --- | --- |
| The first program needs a category. A reload keeps it. | [`the first program asks for a category and a reload keeps it`](../../web/tests/simple-flows.spec.ts) |
| **Level** shows SSp1 after a change to Adult Silver and a reload. You can then select SSp2. | [`the level choice shows the element code after a category change and a reload`](../../web/tests/simple-flows.spec.ts) |
| On a touch screen, the picker opens without the keyboard. A tap does not leave a label on the screen. | [`the picker does not open the keyboard and a tap does not leave a name on the screen`](../../web/tests/simple-flows.spec.ts) |
| Back and Forward keep the search and restore the active area. | [`phone history restores focus and reading position without restarting the search`](../../web/tests/workspace-ux.spec.ts) |
| Both tasks keep the search idle. The Axel limit applies in Silver, has no effect in Bronze and stays off in Silver after a reload. | [`entry shows the selected category and current repertoire without starting a search`](../../web/tests/workspace-ux.spec.ts) |
| At 320 x 568 px, the skater can scroll and tap both planner actions in each language. The navigation buttons stay clear of both actions. | [`reach both planner actions by touch at 320x568 in ${locale}`](../../web/tests/workspace-ux.spec.ts) |
| At 320 px, wide text in each language keeps both entry actions above the navigation buttons. | [`both planner actions stay above navigation with wide text at 320px`](../../web/tests/workspace-ux.spec.ts) |
| The empty editor shows both actions in all three languages. | [`both empty editor actions fit at ${width}px`](../../web/tests/workspace-ux.spec.ts) |
| The desktop has one search action and four spin groups. | [`desktop starts with the plan and one search action, preserving access to limits`](../../web/tests/workspace-ux.spec.ts) |
| The phone shows four groups. Back returns from exclusions. | [`phone offers both paths and a shortcut to edit limits before calculation`](../../web/tests/workspace-ux.spec.ts) |
| In Gold, **Choose ChSp1** opens **Choreography & steps**. Add the spin to clear the finding. | [`Gold opens choreography for the missing ChSp1`](../../web/tests/editor-ux.spec.ts) |
| The Silver check gives direct access to the spin list. | [`Silver prompts for its required spin after each edit`](../../web/tests/editor-ux.spec.ts) |
| **Undo** removes the connection. The first toe loop stays. A reload keeps its ID. | [`undo removes one whole connection and keeps earlier occurrences`](../../web/tests/editor-ux.spec.ts) |
| Add `1F+1Lo+1Lo`, `1T` and `ChSq1`. The message has its own space. **Undo** removes only `ChSq1`. | [`three additions show one message, keep the list in place and undo only the last one`](../../web/tests/connection-builder.spec.ts) |
| Add `1F` and select **Done**. The message disappears. **Undo** in **Program** removes `1F`. | [`Done ends the message about an addition, and Undo still removes the element`](../../web/tests/daily-use.spec.ts) |
| Start with `1T`. Add `SSpB` and `1Lz+1Lo`. **Undo** leaves `1T` and `SSpB`. | [`Bronze catalog searches all groups and undoes the last addition`](../../web/tests/catalog-entry.spec.ts) |
| In Winter, SSp1 shows **Current** and does not respond to a tap, a click or the keyboard. History and versions stay the same. SSpB gives 5.40 BV in the same row. | [`the current spin cannot replace itself and SSpB keeps the position and the required flag`](../../web/tests/replacement.spec.ts) |
| For CSSp1, only CSSp1 is current. SSp1 is available. | [`each spin form and level is a different choice`](../../web/tests/replacement.spec.ts) |
| A solo jump and ChSq1 show **Current** in the list. | [`a jump and a choreographic sequence are current in the list view`](../../web/tests/replacement.spec.ts) |
| For 1T+1Lo, the connection 1Lo+1T is available. | [`only the same connection in the same order is current`](../../web/tests/replacement.spec.ts) |
| The current 1F+1A+SEQ does not respond. 1Lz+1Lo replaces it in the same row and stays required. | [`the current connection and its direct step cannot replace themselves`](../../web/tests/replacement.spec.ts) |
| After a change from Bronze to Silver, SSp1 and 1Lz+1Lo are still current. | [`the current choice stays current after a change of category`](../../web/tests/replacement.spec.ts) |
| At 320 px, the label for the current choice fits in each language. | [`the current label fits in each language at 320 px`](../../web/tests/replacement.spec.ts) |
| In add mode, you can add CCoSp1 and 1Lz+1Lo two times. | [`ordinary addition permits the same element and connection again`](../../web/tests/replacement.spec.ts) |
| 1A has **Jump class**. CCoSp1 and StSq1 have **Level**. | [`jumps have a class and spins have a level in each language`](../../web/tests/replacement.spec.ts) |
| **Ability** shows ChSq1 and ChSp1 and stores the form ChSq. | [`Ability shows the codes of the choreographic elements and keeps the forms`](../../web/tests/replacement.spec.ts) |
| [Select a level](program.md#edit-the-plan) in the SSp or CSSp group. Replace the required SSp1 in Winter and check 5.40 BV. | [`Winter offers each Bronze sit spin level directly and replaces only the selected spin`](../../web/tests/catalog-entry.spec.ts) · [Results and images](../issue-236/README.md) |
| Check the sit spin values against [ISU 2786, pages 6 and 8](../../tests/fixtures/isu-2786-2026-06-02-source-values.tsv). Replace `SSp1` after `1Lz` with `1T`. Check 1.00, the same occurrence and the cleared check box. | [`Bronze groups spins by type and replaces only the selected occurrence`](../../web/tests/catalog-entry.spec.ts) |
| Search for `Lutz` and start a connection with `1Lz`. Then find a sit spin to add or replace an element. | [`the list finds individual elements after the connection builder for addition and replacement`](../../web/tests/catalog-entry.spec.ts) |
| Check the three groups and the connection row at phone, landscape and desktop sizes. | [`the three groups and the connection entry fit in three languages`](../../web/tests/catalog-entry.spec.ts) |
| Clear search keeps the type. Reset filters shows all types. Both actions keep two entries. A new visit disables undo. | [`clear only the query and keep both toe loops ${locale} ${width}`](../../web/tests/editor-ux.spec.ts) |
| The picker accepts spaces and stays open for more entries. | [`filter and paste several codes without reopening the picker`](../../web/tests/editor-ux.spec.ts) |
| A pasted connection accepts spaces. Unknown jumps give a message. | [`a pasted connection accepts surrounding spaces and explains no match`](../../web/tests/editor-ux.spec.ts) |
| Group changes preserve stored maxima. Group controls stay available with entries. | [`group controls preserve maxima, undo restores individual settings with existing entries`](../../web/tests/mixer.spec.ts) |
| Select a row to show its controls. An addition clears the query. Escape keeps unused text. | [`reading the plan hides row actions and single entry clears only a successful query`](../../web/tests/editor-ux.spec.ts) |
| The summary identifies the entries to keep. | [`editing shows which occurrences the next search keeps`](../../web/tests/editor-ux.spec.ts) |

## Program library and history

| Expected result | Test |
| --- | --- |
| A version without elements shows **Empty** and no BV. | [`an empty version shows Empty instead of a compliant result`](../../web/tests/simple-flows.spec.ts) |
| A new program shows **Active** and **No version yet**, also after a reload. | [`an active draft has no version before the first save`](../../web/tests/program-states.spec.ts) |
| Winter has 5.70 BV and **Version 1**. SSpB gives 5.40 BV and **Version 1, changed**. A second save gives **Version 2**. | [`automatic storage keeps the version count and a new version removes the changed state`](../../web/tests/program-states.spec.ts) |
| Undo restores 5.70 BV and **Version 1** without a new version. | [`Undo to the content of the latest version shows the saved state`](../../web/tests/program-states.spec.ts) |
| Winter shows **Version 1**. Summer shows **Active** and **No version yet**. | [`each program shows its version state and one is active`](../../web/tests/program-states.spec.ts) |
| When the browser cannot store SSpB, the row shows **Version 1, changed**. The message stays. | [`a storage failure does not show the saved state`](../../web/tests/program-states.spec.ts) |
| A change in another tab shows its message in place of the version state. | [`a change in another tab keeps its own message and does not show the saved state`](../../web/tests/program-states.spec.ts) |
| **New program** is the dialog title and **Create** is the button. | [`the creation dialog has a title and a different confirmation in each language`](../../web/tests/program-states.spec.ts) |
| Three programs without a given name get `Program`, `Program 2` and `Program 3`. | [`each new program gets the first free name`](../../web/tests/daily-use.spec.ts) |
| At 320 px, the check symbol is beside its text and the language code is complete. | [`at 320 px the status symbol is beside its text and the language code is complete`](../../web/tests/narrow-status.spec.ts) |
| After **Save version** at 320 × 568, the message and the check result are visible together. | [`the save message and the status are visible together at 320 px`](../../web/tests/narrow-status.spec.ts) |
| On a phone, the menu, category list, rules and name dialog use the full width at the bottom edge. The close button, a touch outside and Back close each dialog. The program stays the same. | [`${name} opens at the bottom edge and closes in three ways at ${width}px`](../../web/tests/dialogs-and-toasts.spec.ts) |
| A text selection from the name field to the page behind it keeps the dialog open. | [`a text selection that ends outside does not close the name dialog`](../../web/tests/dialogs-and-toasts.spec.ts) |
| The menu opens the category list and the versions. **Versions** is absent before the first version. | [`the program menu changes the category and opens the versions`](../../web/tests/dialogs-and-toasts.spec.ts) |
| The save message appears and disappears. All controls keep their positions. | [`a saved version shows a message that moves no control and disappears`](../../web/tests/dialogs-and-toasts.spec.ts) |
| The adoption message disappears. **Undo** then restores the three Winter elements. | [`the adoption message disappears and the undo symbol still restores the program`](../../web/tests/dialogs-and-toasts.spec.ts) |
| The undo button stays for 11 seconds with the keyboard focus. | [`the undo action stays while it has the keyboard focus`](../../web/tests/dialogs-and-toasts.spec.ts) |
| Each of the seven menu actions has a symbol beside its text in each language. | [`all menu actions have a symbol beside the text at ${width} x ${height}`](../../web/tests/menu-and-parts.spec.ts) |
| Escape, **Close** and Back close the menu. Winter, its versions and 5.70 BV stay the same. The menu button gets the focus. | [`the menu backdrop is dark and dismissal leaves Winter unchanged`](../../web/tests/menu-and-parts.spec.ts) |
| A double click on **Rename**, **Save version**, **Make a copy** or **Training sheet** runs the action one time. | [`each menu action runs one time`](../../web/tests/menu-and-parts.spec.ts) |
| After Back, Forward shows Winter and Adult Silver in the dialog. The list does not get a new program. | [`Forward restores the name dialog without submitting it`](../../web/tests/library.spec.ts) |
| The empty draft Winter stays in the library when Summer opens. | [`a named empty draft survives a new program`](../../web/tests/library.spec.ts) |
| The Undo and Redo labels fit on a 320 × 480 screen. | [`toolbar labels follow keyboard focus and hover on a short phone`](../../web/tests/library.spec.ts) |
| Each latest version has the [guide total](categories.md) and both counts are zero. | [`${category} shows the guide example with the correct credit for each entry`](../../web/tests/product-behavior.spec.ts) |
| In Adult Bronze, Winter with 1Lz, SSpB and ChSq1 keeps 5.40 BV. With SSp1 the draft gives 5.70 BV. Undo stays available. | [`Winter distinguishes the live draft from its last version and retains history`](../../web/tests/library.spec.ts) |
| After a workspace save failure, the active row shows `1T · 1Lz` and 1.00 BV. The saved version still contains only `1T`. | [`active library row matches the draft after a workspace write fails`](../../web/tests/library.spec.ts) |
| The active program and a saved version show different messages for a service failure and an input error. | [`library distinguishes ${failure} errors for active and saved programs`](../../web/tests/library.spec.ts) |
| Two checks can run together. A failed check shows unknown values. A late result cannot replace 5.10 BV. | [`library checks limit requests and discard late values after a version change`](../../web/tests/library.spec.ts) |
| A personal conflict does not change 5.70 BV or add a category finding. | [`a restored personal conflict preserves Bronze compliance and credit`](../../web/tests/product-behavior.spec.ts) |
| An empty library has only the New program button. | [`empty library offers a new program without shared naming or save controls`](../../web/tests/library.spec.ts) |
| **Rename** keeps the name after a reload without a version. | [`rename keeps the name without a version`](../../web/tests/my-programs.spec.ts) |
| A copy uses the current draft. Winter keeps 1T and 1S. Summer also has 1Lo after an edit and a reload. | [`Summer opens with the Winter draft and edits stay independent after reload`](../../web/tests/library.spec.ts) |
| Leave the planner during a switch. Winter stays open. Back returns from either tool to the start page. | [`leaving the planner cancels a late switch after opening ${tool}`](../../web/tests/library.spec.ts) |
| Clear Keep for suggestions during a switch. Winter stays open. After a reload, the box is still clear. | [`editing Winter during validation cancels the switch to Summer`](../../web/tests/library.spec.ts) |
| A full library prevents a switch. Winter keeps 1Lz and SSp1. The search stays open. You can adopt the selected suggestion. | [`a failed new program keeps the search, selection, history and last saved Winter`](../../web/tests/library.spec.ts) |
| A new program keeps German and mixed directions. The search results and edit history are empty. | [`a new program keeps the language and mixed directions but ends the search`](../../web/tests/library.spec.ts) |
| Adult Silver and mixed directions return with version 1. Version 3 contains 1Lz and 1A. Version 2 keeps 1Lz and 1T. | [`Winter shows numbered versions and keeps later entries after an earlier edit`](../../web/tests/library.spec.ts) |
| Winter with 1A in version 1 and an unsaved 1T goes to the trash. **Restore** returns 1A and 1T with one version. | [`removing active Winter keeps both versions in the trash without recreating a program`](../../web/tests/library.spec.ts) |
| The draft keeps 1T and 1S. The saved version keeps only 1T. | [`cancel and failed removal preserve Winter when ${key} is full`](../../web/tests/library.spec.ts) |
| The header stays the same in all views of a program. The list shows **Start page**. Nested views have one return action with the correct focus. Only **Calculate suggestions** starts a search. | [`all planner views have one header and one return action at ${width}px`](../../web/tests/headers.spec.ts) |
| Go to the start page and open the planner again. **My programs** opens. The search and the selection of the open program stay available. | [`the start page opens the list and keeps the views of the open program`](../../web/tests/headers.spec.ts) |
| **Go to suggestions** opens the conditions in each language. | [`Go to suggestions has the same meaning in each language`](../../web/tests/headers.spec.ts) |
| Back returns focus to Versions in all three languages. | [`version labels and Back at ${width}px`](../../web/tests/library.spec.ts) |
| Read version 1 of Winter in Adult Bronze. There is no category selector. The draft, 5.70 BV and the version count stay the same. | [`reading Winter versions leaves the Bronze program unchanged after ${leave}`](../../web/tests/library.spec.ts) |
| With versions open, the undo key does not change the draft. After storage recovery, the return action has focus. | [`version history keeps keyboard focus after storage recovery and ignores undo keys`](../../web/tests/library.spec.ts) |
| Read an Adult Silver and an Adult Bronze version. The changed draft, undo, redo and the search results stay the same. | [`reading versions from two categories keeps the changed draft, its history and the search`](../../web/tests/library.spec.ts) |
| **Save version first** keeps SSp1 in version 2 before version 1 opens. All programs stay the same after a reload. | [`saving, switching and reading older versions preserve edited programs across reloads`](../../web/tests/library.spec.ts) |
| Favorites, copies and restored programs remain available on a phone. | [`phone favorites, named variants, rename, duplicate and reversible deletion`](../../web/tests/library.spec.ts) |
| *26/27* in Adult Silver keeps its elements and category when you create a Gold program. | [`a new Gold program leaves the saved Silver program unchanged`](../../web/tests/my-programs.spec.ts) |
| This also applies to a Silver program without a version. | [`a program without a version survives a new Gold program`](../../web/tests/my-programs.spec.ts) |
| The list, its return action and the dialog fit at 390 and 320 px. | [`the list, its return action and the new program dialog fit`](../../web/tests/my-programs.spec.ts) |
| Changes stay in a program after a switch and a reload. The version count stays the same. | [`changes stay in the program without a new version`](../../web/tests/my-programs.spec.ts) |
| A category change of a program with elements can make a copy, convert the program or change nothing. | [`a category change of a filled program copies, converts or cancels`](../../web/tests/my-programs.spec.ts) |
| An empty program changes its category without a question. | [`an empty program changes its category without a question`](../../web/tests/my-programs.spec.ts) |
| An earlier version replaces unsaved changes only after a decision. | [`an earlier version replaces unsaved changes only after a decision`](../../web/tests/my-programs.spec.ts) |
| Programs, versions, trash and the draft of an earlier release stay available. | [`data from the earlier release keeps programs, versions, trash and the draft`](../../web/tests/my-programs.spec.ts) |
| Full storage keeps the open program and creates no program. | [`full storage keeps the open program and creates nothing`](../../web/tests/my-programs.spec.ts) |
| Remove the open program. The list opens. **Restore** returns the unsaved changes. | [`removing the open program returns to the list and restore brings its changes back`](../../web/tests/my-programs.spec.ts) |
| Invalid data prevents writes to the library. The draft still shows 1Lz and 0.60 BV. | [`an invalid saved version blocks writes and leaves the working program intact`](../../web/tests/library.spec.ts) |
| A local save keeps both entries after a reload. The first version still contains only 1T. | [`draft storage and version history report different changes`](../../web/tests/library.spec.ts) |
| The star keeps focus after a change of order. The copy keeps 1T and 0.40 BV. The original adds 1S for 0.80 BV. | [`save, copy and rename only the target at ${width}px`](../../web/tests/library.spec.ts) |
| A second tab changes the library. Reload the library before you write again. | [`another tab cannot silently replace a saved version`](../../web/tests/library.spec.ts) |
| If the switch fails, the original keeps 1T and 1S after a reload. Its copy keeps only 1T. | [`failed switch keeps the original draft and copy separate when ${blocked} storage is full`](../../web/tests/library.spec.ts) |
| A failed write leaves the previous version intact. | [`failed library writes preserve the last valid version`](../../web/tests/library.spec.ts) |
| Undo restores order and deleted entries. A limit change keeps both entries after undo and redo. | [`undo and redo restore order, deleted entries and limits independently`](../../web/tests/app-workflow.spec.ts) |
| A copy of a suggestion preserves the draft, selection and position in the results. The training text contains the ordered entries and BV. | [`a saved suggestion leaves the current draft unchanged and training exports the original order`](../../web/tests/app-workflow.spec.ts) |
| Back closes the catalog first and then returns to the previous page. | [`phone Back closes the catalog and then returns to the previous tool`](../../web/tests/app-workflow.spec.ts) |
| The plus button adds the connection once. Replace changes the connection in the same row. | [`pasting a combination uses the connection service and Back closes only the catalogue`](../../web/tests/editor-ux.spec.ts) |
| A change of level and a replacement preserve the occurrence. The app checks a new entry after you remove all rows. | [`row controls change level, replace in place, reorder and reset the empty plan`](../../web/tests/editor-ux.spec.ts) |

## First use

| Expected result | Test |
| --- | --- |
| The list stays in place after an addition. Three languages distinguish Basic from level 1. | [`the picker preserves list position and distinguishes spin levels in all languages`](../../web/tests/first-use.spec.ts) |
| The jump combination and jump sequence keep their codes and credited values in all languages. | [`connection type and selected program survive language changes`](../../web/tests/first-use.spec.ts) |
| A coach sees the name and current category of each draft. | [`a coach can keep two named drafts and see the current category before saving a version`](../../web/tests/first-use.spec.ts) |
| The training sheet and text file show different messages for a check in progress and a failed check. | [`training and text export distinguish pending and failed checks`](../../web/tests/product-behavior.spec.ts) |
| The Senior check identifies missing spin roles and sequences separately. | [`senior_missing_roles_keep_distinct_translation_keys`](../../service/tests/manual.rs) |
| The sheet, print view and text file show 5.70 and the new order. The saved version stays at 5.40. | [`Winter exports the edited Bronze draft in skating order`](../../web/tests/training.spec.ts) |
| The sheet keeps a long sequence and shows the incomplete status. | [`an incomplete Gold sequence stays readable and read-only in each language`](../../web/tests/training.spec.ts) |
| Training shows the new violation after an edit. | [`the training sheet follows the live check after an edit`](../../web/tests/first-use.spec.ts) |
