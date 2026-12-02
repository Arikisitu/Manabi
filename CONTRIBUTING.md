# Contribute to Manabi

Manabi uses stable content IDs so edits and new releases can preserve a learner’s local history.

1. Add an ordered lesson entry to the appropriate unit in `lib/catalog.ts`. Use a short, unique URL slug.
2. Add original material. Grammar records live in `content/grammar.tsv`. Unit reading passages, dialogues, and questions live in `content/units.ts`. Supplemental words and authored examples live in `content/lexicon.tsv`.
3. Write an English and a conversational Hinglish explanation. Add readings using `{漢字|かんじ}`. For grammar, include three original examples, a common mistake, a related pattern, and a comprehension check with one correct answer.
4. Build the packs with `npm run data`, validate with `npm run validate`, and run `npm test`. New material is marked `reviewed: false`. Have a Japanese speaker check meanings, natural usage, and readings before marking a revision reviewed.

## Dictionary updates

Review [OpenJLPT releases and source notices](https://github.com/evanclan/OpenJLPT) monthly. EDRDG requires regular refreshes and asks web dictionary publishers to check monthly. Update the pinned OpenJLPT revision in `scripts/import-data.mjs`, then run `npm run data -- --refresh`. Translate any newly surfaced vocabulary in `content/dictionary-hinglish.tsv` before accepting the build. Update the record by stable source ID and run validation again.

KanjiVG imports are pinned to a versioned asset. Keep the SVG stroke order when extracting paths. Tatoeba examples count only after their Hinglish translation has been authored in `content/example-translations.tsv`. Each example retains its Tatoeba sentence ID.

Original lessons and explanations are licensed under CC BY-SA 4.0. Attribute openly licensed datasets with their upstream license. Use legitimate free external resources as links with original descriptions.
