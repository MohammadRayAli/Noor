# Noor

Read the Quran with three lines for every ayah:

1. **Arabic** (Uthmani script)
2. **Transliteration** (Latin letters, so you can read the Arabic sounds)
3. **English translation** (Talal Itani's *Clear Qur'an* by default, written in plain modern English; Saheeh International also available)

Features: browse all 114 surahs, search English and transliteration text across the whole Quran, save ("bookmark") ayahs, resume where you stopped, and adjust text size.

Runs as a **web app**, a **desktop app** (Windows, macOS, Linux via Electron), and a **mobile app** (Android and iOS via Capacitor). All three share one codebase.

Quran text is fetched at runtime from the public [alquran.cloud](https://alquran.cloud/api) API, so the repo does not bundle the text. An internet connection is needed the first time a surah or the search index loads.

## Requirements

- Node.js 18 or newer
- For mobile: Android Studio (Android) and/or Xcode on a Mac (iOS)

## Setup

```bash
npm install
```

## Run in the browser

```bash
npm run dev
```

Open the address it prints (usually http://localhost:5173).

## Run as a desktop app

```bash
npm run desktop:dev        # build and launch the desktop window
npm run desktop:build      # create an installer in release/
```

## Run as a mobile app

The first time only, add the native projects:

```bash
npx cap add android
npx cap add ios            # macOS only
```

Then, each time you change the code:

```bash
npm run mobile:android     # syncs the build and opens Android Studio
npm run mobile:ios         # syncs the build and opens Xcode
```

Before publishing, change `appId` (in `capacitor.config.ts` and `package.json` → `build.appId`) to your own reverse-domain name, such as `com.yourname.quranreader`.

## Tests

```bash
npm test
```

## Project layout

```
src/
  api.ts              Fetches surahs, ayahs, and the search index
  search.ts           Search and text normalization (ignores diacritics and case)
  storage.ts          Saves settings and bookmarks in local storage
  App.tsx             Top-level layout and navigation
  components/         Surah list, reader, search, and saved ayahs screens
electron/main.cjs     Desktop window shell
capacitor.config.ts   Mobile app configuration
```

## Sources and attribution

- Arabic text: Tanzil/Uthmani edition, via alquran.cloud
- Transliteration: alquran.cloud `en.transliteration` edition
- English: Talal Itani, *The Clear Qur'an* (default), and Saheeh International

Translations are copyrighted by their publishers. Check each source's license and terms before publishing this app commercially, and keep the attribution above in your app's about screen.

## Contributing

Pull requests are welcome. Please run `npm test` and `npm run build` before opening one.

## License

MIT (for the code in this repository; the Quran text and translations keep their own licenses).
