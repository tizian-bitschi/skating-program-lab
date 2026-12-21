# Correction D · Bronze sources

[Task #239](https://github.com/tizian-bitschi/skating-program-lab/issues/239) implements [#234, US-09](https://github.com/tizian-bitschi/skating-program-lab/issues/234).
See decisions Q65–68 and [#219, US-25](https://github.com/tizian-bitschi/skating-program-lab/issues/219).

## Test results

Use `npm test -- source-links --workers=1` in `web` with the local service.
See the [Playwright tests](../web/tests/source-links.spec.ts) and the [source editions](rule-sources.md).

1. Before the change, `original source edition link preserves exact reference` failed.
   The [original list](https://github.com/user-attachments/assets/aabc0e31-d693-4d4a-a3f5-edd7547c778d) included **Skating Program Lab input contract**.
2. After the change, the same test passed. The [German list](guide/images/bronze-sources-de.png) has five documents.
   A separate note gives the application assumption.
3. The first run of `Bronze separates the application assumption, repetition limit and credit in ${locale}` passed in English.
   The German and Russian tests expected decimal points. The interface correctly showed decimal commas.
4. After correction of the test values, all nine tests passed.
   The [finding](guide/images/bronze-repetition.png) gives the Bronze limit and the credit rule separately.
   The three jumps give 0.40 + 0.40 + 0.00 = 0.80.

## Review of page 11

The [HTTP test](../service/tests/http.rs) `original_source_urls_match_exact_document_editions` failed when it checked the spin reference.
The service supplied the jump reference, duration and deductions. The browser added spin information to the jump reference.
The English Bronze test also failed when it checked each topic and page.

The service now includes the spin and choreography references from the Adult program policy.
The HTTP test passed. All nine browser tests passed with one worker.
The Bronze cases checked each topic, page, edition and link in English, German and Russian.
Compare the [previous list](https://github.com/user-attachments/assets/aabc0e31-d693-4d4a-a3f5-edd7547c778d) with the [updated list](guide/images/sources.png).

## Step sequence and profile checks

The [HTTP tests](../service/tests/http.rs) found two errors.
The Bronze list had no reference for step sequences. The catalog profiles differed from the registered profiles.
The English browser test also failed at the missing page 11 reference.

The service now adds the spin, step and choreography references only to the HTTP response.
All five HTTP tests and nine browser tests passed.
The Bronze tests checked the restriction on `StSq` and the page 11 reference in all three languages.
