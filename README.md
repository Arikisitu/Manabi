# Manabi 学び

Manabi is a free Japanese study site for English and Hinglish learners. It runs as a static export. Lessons, flashcards, and quizzes work without an account. Study history stays in the current browser and can be moved with a JSON backup.

**[Open Manabi](https://arikisitu.github.io/yoututsu/)**

## What’s included

- N5 foundations with 30 lessons, 779 vocabulary entries, 100 kanji, and 45 original grammar explanations.
- Starter units for N4 through N1. Each level has a short JLPT-style practice set.
- Hiragana and katakana charts with stroke order, tracing, typing, matching, and a timed quiz.
- FSRS flashcards, bilingual dictionary search, adaptive placement, listening and reading practice, sentence building, and verb conjugation.
- Local XP, streaks, activity calendar, accuracy, achievements, and offline level downloads.

The placement recommendation and mock scores describe performance on Manabi’s practice questions. The advanced paths are still being expanded. Japanese audio requires a Japanese speech voice installed on the device. The listening activities offer transcripts when a voice is unavailable.

## Screenshots

See [desktop](docs/screenshots/01-overview.png), [lesson](docs/screenshots/02-bilingual-lesson.png), [kana](docs/screenshots/03-kana-studio.png), and [mobile](docs/screenshots/08-mobile-overview.png).

## Run locally

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production export and offline testing, run `npm run build` followed by `node scripts/serve-export.mjs`. The server prints the test URL.

## Content and checks

```sh
npm run validate
npm test
npm run check
npm run build
npm run qa
```

Browser QA uses Chromium and defaults to `/usr/bin/chromium`. Set `CHROMIUM_PATH` for a different executable. QA serves the exported site and records screenshots in `artifacts/`. Build and test with the same `NEXT_PUBLIC_BASE_PATH` when checking a subpath.

The generated level packs in `content/` are committed. `npm run data` regenerates them and the KanjiVG stroke paths from the source versions in `scripts/import-data.mjs`. OpenJLPT supplies licensed snapshots of JMdict, KANJIDIC2, Jonathan Waller’s level assignments, and Tatoeba. The importer selects needed fields, applies original bilingual glosses, and includes Tatoeba examples with prepared Hinglish translations. See [CONTRIBUTING.md](CONTRIBUTING.md) for the monthly data refresh and editorial workflow.

## Deploy to Vercel

1. Import the Manabi source branch or a repository containing this source into a Vercel Hobby project.
2. Use the supplied `vercel.json` and set `NEXT_PUBLIC_SITE_URL` to the project origin so canonical and sitemap URLs match.
3. Deploy. Visit the home page and a lesson URL directly to check static routing.

## Deploy to GitHub Pages

For a dedicated repository, use GitHub Actions as the Pages publishing source. The included workflow builds `out/` with the repository base path and publishes it. Set the push trigger to your default branch if your repository uses a branch name other than `manabi-source`.

The published Manabi site uses the root of the `main` branch. Editable source is on `manabi-source`. Build with:

```sh
NEXT_PUBLIC_BASE_PATH=/yoututsu \
NEXT_PUBLIC_SITE_URL=https://arikisitu.github.io \
NEXT_PUBLIC_SOURCE_URL=https://github.com/Arikisitu/yoututsu/tree/manabi-source \
npm run build
```

Publish the generated `out/` files at the publishing branch root, including `.nojekyll` for Next.js assets. To redirect bookmarks from the original Manabi subdirectory, run `NEXT_PUBLIC_BASE_PATH=/yoututsu npm run redirects` after building and before publishing.

## Licenses

Application code is MIT. Original Manabi study content is CC BY-SA 4.0. Each bundled dataset retains its license and attribution. See [data attribution](content/SOURCES.md) and the app’s Credits page.
