# Daily Tafseer

A minimal web app for reading the Quran in Malayalam every day: choose how many pages of the 604-page Madinah mushaf to read each day, from 1 to 20 (2 to start with).

- Arabic text and Malayalam translation on every verse
- Tap **ത** on a verse to open its detailed tafseer
- Streak, 14-day history, bookmarks and favourites, saved in the browser on your device
- Night mode and adjustable text sizes
- Installs to the home screen and works offline once all surahs are saved (see **Offline reading** under **Aa**)

## Run it

It is a static site with no build step. Serve the folder and open the address it prints:

```sh
python3 -m http.server
```

Opening `index.html` directly as a file won't load the verses.

## Files

- `index.html`: the whole app
- `data/1.json` to `data/114.json`: one file per surah, one record per verse. `a` is the verse number, `ar` the Arabic, `ml` the translation, `fn` the translators' notes (where there are any) and `tf` the tafseer.

- `sw.js`: offline support. When you change a file in `data/`, raise `DATA` at the top of it. When you change a font or icon, raise `SHELL`. Changes to `index.html` need neither.
- `manifest.webmanifest`, `icons/`, `fonts/`: home screen install and fonts. The fonts (Amiri, Amiri Quran, Nunito, Noto Sans Malayalam) are under the SIL Open Font License.

## Sources

| Text | Source | Version |
|---|---|---|
| Tafseer | Malayalam translation of *Al-Mukhtasar in Interpreting the Noble Quran*, [QuranEnc.com](https://quranenc.com/en/browse/malayalam_mokhtasar), via [tafsir_api](https://github.com/spa5k/tafsir_api) | 1.0.0 |
| Translation and notes | Abdul Hamid Haidar Al-Madani and Kunhi Muhammad, [QuranEnc.com](https://quranenc.com/en/browse/malayalam_kunhi) | 1.0.3 |
| Arabic | Uthmani text, [QuranEnc.com](https://quranenc.com), via [quran-json](https://github.com/risan/quran-json) | 3.1.2 |

Page boundaries are from [quran-meta](https://github.com/quran-center/quran-meta).

QuranEnc asks anyone republishing its texts to leave them unchanged, credit QuranEnc.com, state the version, report any notes on the translation to them, keep to the latest version and show no inappropriate advertisements beside them.

In the Arabic, three older font codes for open tanwin are written with the standard Unicode characters for the same marks, and one stray space in 2:72 was removed. The wording is unchanged.
