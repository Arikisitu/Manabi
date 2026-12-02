<div align="center">

<img src="https://arikisitu.github.io/Manabi/images/mark.svg" width="72" height="72" alt="Manabi logo">

# Manabi 学び

**Learn Japanese at your own pace, in English and Hinglish.**

Start with hiragana, work through the N5 course, and explore JLPT N4–N1 starter lessons. Manabi is free, open source, and works without an account.

[**Open Manabi**](https://arikisitu.github.io/Manabi/) · [Start your first lesson](https://arikisitu.github.io/Manabi/learn/n5/first-hello/) · [Take the placement test](https://arikisitu.github.io/Manabi/placement/)

<a href="https://arikisitu.github.io/Manabi/"><img src="https://raw.githubusercontent.com/Arikisitu/Manabi/manabi-source/docs/screenshots/01-overview.png" width="960" alt="Manabi dashboard showing the JLPT learning path, study stats, and placement test"></a>

[Mobile layout](https://github.com/Arikisitu/Manabi/blob/manabi-source/docs/screenshots/08-mobile-overview.png) · [Bilingual lesson](https://github.com/Arikisitu/Manabi/blob/manabi-source/docs/screenshots/02-bilingual-lesson.png) · [Kana studio](https://github.com/Arikisitu/Manabi/blob/manabi-source/docs/screenshots/03-kana-studio.png)

</div>

## What you can study

| Start here | What you’ll find |
| --- | --- |
| [Kana studio](https://arikisitu.github.io/Manabi/kana/) | Hiragana and katakana charts, animated stroke order, handwriting practice, and quick drills. |
| [JLPT N5](https://arikisitu.github.io/Manabi/learn/n5/) | 30 lessons, 779 bilingual vocabulary entries, 100 kanji, and 45 grammar patterns. |
| [JLPT N4–N1](https://arikisitu.github.io/Manabi/learn/) | A starter unit and a short JLPT-style practice test at each level. |
| [Practice](https://arikisitu.github.io/Manabi/practice/) | FSRS flashcards, conjugation, sentence building, matching, typing, and listening. |
| [Dictionary](https://arikisitu.github.io/Manabi/dictionary/) | Search by Japanese, romaji, English, or Hinglish. |

Switch between English, Hinglish, and both from the study toolbar. Your XP, streaks, and progress stay on your device. Under [Settings](https://arikisitu.github.io/Manabi/settings/), you can download a level for offline study or export your progress as a JSON backup. Listening exercises offer transcripts when your device has no Japanese speech voice.

## Run locally

Requires Node.js 24 and npm. The editable source lives on [`manabi-source`](https://github.com/Arikisitu/Manabi/tree/manabi-source).

```sh
git clone --branch manabi-source https://github.com/Arikisitu/Manabi.git
cd Manabi
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000/). The app uses Next.js, TypeScript, and a static export.

| Command | Purpose |
| --- | --- |
| `npm run validate` | Validate course data and source references. |
| `npm test` | Test progress storage, answer checking, and review scheduling. |
| `npm run build` | Generate the static site in `out/`. |
| `npm run qa` | Check the static build in Chromium and capture screenshots. |

## Deploy

The live site publishes the static build from `main` through GitHub Pages. Build the Pages export from the source branch using the case-sensitive project path.

```sh
export NEXT_PUBLIC_BASE_PATH=/Manabi
export NEXT_PUBLIC_SITE_URL=https://arikisitu.github.io
export NEXT_PUBLIC_SOURCE_URL=https://github.com/Arikisitu/Manabi/tree/manabi-source
npm run build
npm run redirects
```

Publish the contents of `out/` at the root of `main`, including `.nojekyll`. For a separate repository using GitHub Actions as its Pages source, use the [included workflow](https://github.com/Arikisitu/Manabi/blob/manabi-source/.github/workflows/pages.yml). For Vercel, import the source branch, use [`vercel.json`](https://github.com/Arikisitu/Manabi/blob/manabi-source/vercel.json), and set `NEXT_PUBLIC_SITE_URL` to your deployment origin.

## Contributing and credits

Corrections to Japanese readings, English and Hinglish explanations, and practice questions are welcome. [Contribution guide](https://github.com/Arikisitu/Manabi/blob/manabi-source/CONTRIBUTING.md)

The code is MIT licensed. Original Manabi study material is CC BY-SA 4.0, and imported datasets retain their own licenses. [License](https://github.com/Arikisitu/Manabi/blob/manabi-source/LICENSE) · [Data sources](https://github.com/Arikisitu/Manabi/blob/manabi-source/content/SOURCES.md) · [Credits on Manabi](https://arikisitu.github.io/Manabi/credits/)
