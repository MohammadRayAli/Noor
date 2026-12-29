import { useEffect, useState } from 'react';
import { fetchSurahList, type TranslationId } from './api';
import { mergeBookmarks } from './bookmarks';
import BookmarksPanel from './components/BookmarksPanel';
import DhikrPanel from './components/DhikrPanel';
import ExtrasPanel from './components/ExtrasPanel';
import FeaturedKursi from './components/FeaturedKursi';
import { BookIcon, BookmarkIcon, GridIcon, MoonIcon, SearchIcon } from './components/Icons';
import SearchPanel from './components/SearchPanel';
import SurahList from './components/SurahList';
import SurahReader from './components/SurahReader';
import { loadSettings, saveSettings, type Settings, type TextSize } from './storage';
import type { SurahInfo } from './types';

type Tab = 'surahs' | 'search' | 'dhikr' | 'extras' | 'bookmarks';

const TITLES: Record<Tab, string> = {
  surahs: 'Quran',
  search: 'Search',
  dhikr: 'Dhikr',
  extras: "Extra's",
  bookmarks: 'Saved',
};

export default function App() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [tab, setTab] = useState<Tab>('surahs');
  const [surahs, setSurahs] = useState<SurahInfo[] | null>(null);
  const [surahError, setSurahError] = useState<string | null>(null);
  const [openSurah, setOpenSurah] = useState<number | null>(null);
  const [highlightAyah, setHighlightAyah] = useState<number | undefined>(undefined);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    fetchSurahList()
      .then(setSurahs)
      .catch((e: Error) => setSurahError(e.message));
  }, []);

  const update = (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch }));

  const open = (surah: number, ayah?: number) => {
    setOpenSurah(surah);
    setHighlightAyah(ayah);
    update({ lastSurah: surah });
  };

  const toggleBookmark = (key: string) =>
    update({
      bookmarks: settings.bookmarks.includes(key)
        ? settings.bookmarks.filter((b) => b !== key)
        : [...settings.bookmarks, key],
    });

  const info = openSurah && surahs ? surahs.find((s) => s.number === openSurah) : undefined;
  const lastName = surahs?.find((s) => s.number === settings.lastSurah)?.englishName;
  const readingBookmark = settings.readingBookmark;
  const bookmarkName = readingBookmark
    ? surahs?.find((s) => s.number === readingBookmark.surah)?.englishName
    : undefined;

  // Floating pill menu: icon-only tabs; the active tab expands to show its label.
  const tabButton = (t: Tab, label: string, icon: React.ReactNode) => (
    <button
      className={tab === t ? 'active' : ''}
      onClick={() => setTab(t)}
      aria-label={label}
      title={label}
      aria-current={tab === t ? 'page' : undefined}
    >
      {icon}
      <span className="tab-label">{label}</span>
    </button>
  );

  return (
    <div className="app">
      <main className="content">
        {info ? (
          <SurahReader
            info={info}
            translation={settings.translation}
            textSize={settings.textSize}
            bookmarks={settings.bookmarks}
            onToggleBookmark={toggleBookmark}
            readingBookmark={settings.readingBookmark}
            onSetReadingBookmark={(ref) => update({ readingBookmark: ref })}
            onBack={() => setOpenSurah(null)}
            onNavigate={(n) => open(n)}
            canPrev={info.number > 1}
            canNext={info.number < 114}
            onChangeTranslation={(t: TranslationId) => update({ translation: t })}
            onChangeTextSize={(s: TextSize) => update({ textSize: s })}
            highlightAyah={highlightAyah}
          />
        ) : (
          <>
            <h1 className="large-title">{TITLES[tab]}</h1>

            {tab === 'surahs' && (
              <>
                <FeaturedKursi
                  onOpen={() => open(2, 255)}
                  onCount={() => setTab('dhikr')}
                />
                {readingBookmark ? (
                  <div className="resume-row">
                    <button
                      className="resume"
                      onClick={() => open(readingBookmark.surah, readingBookmark.ayah)}
                      aria-label={`Continue at ${bookmarkName ?? `Surah ${readingBookmark.surah}`}, ayah ${readingBookmark.ayah}`}
                    >
                      <span className="resume-label">🔖 Continue where you left off</span>
                      <span className="resume-name">
                        {bookmarkName ?? `Surah ${readingBookmark.surah}`} · Ayah {readingBookmark.ayah}
                      </span>
                    </button>
                    <button
                      className="ghost resume-clear"
                      onClick={() => update({ readingBookmark: null })}
                      aria-label="Clear reading bookmark"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  settings.lastSurah > 1 && (
                    <button className="resume" onClick={() => open(settings.lastSurah)}>
                      <span className="resume-label">Continue reading</span>
                      <span className="resume-name">{lastName ?? `Surah ${settings.lastSurah}`}</span>
                    </button>
                  )
                )}
                <SurahList surahs={surahs} error={surahError} bookmarks={settings.bookmarks} onOpen={(n) => open(n)} />
              </>
            )}
            {tab === 'search' && (
              <SearchPanel translation={settings.translation} surahs={surahs} bookmarks={settings.bookmarks} onToggleBookmark={toggleBookmark} onOpen={(s, a) => { setTab('surahs'); open(s, a); }} />
            )}
            {tab === 'dhikr' && <DhikrPanel translation={settings.translation} />}
            {tab === 'extras' && (
              <ExtrasPanel
                translation={settings.translation}
                prayerLocation={settings.prayerLocation}
                onPrayerLocationChange={(loc) => update({ prayerLocation: loc })}
                prayerMethod={settings.prayerMethod}
                onPrayerMethodChange={(m) => update({ prayerMethod: m })}
              />
            )}
            {tab === 'bookmarks' && (
              <BookmarksPanel
                bookmarks={settings.bookmarks}
                surahs={surahs}
                translation={settings.translation}
                onOpen={(s, a) => { setTab('surahs'); open(s, a); }}
                onRemove={toggleBookmark}
                onClear={() => update({ bookmarks: [] })}
                onImport={(keys) => update({ bookmarks: mergeBookmarks(settings.bookmarks, keys) })}
              />
            )}
          </>
        )}
      </main>

      {!info && (
        <nav className="tabs" aria-label="Main">
          {tabButton('surahs', 'Quran', <BookIcon />)}
          {tabButton('search', 'Search', <SearchIcon />)}
          {tabButton('dhikr', 'Dhikr', <MoonIcon />)}
          {tabButton('extras', "Extra's", <GridIcon />)}
          {tabButton(
            'bookmarks',
            'Saved',
            <span className="tab-icon">
              <BookmarkIcon />
              {settings.bookmarks.length > 0 && (
                <span className="tab-badge" aria-label={`${settings.bookmarks.length} saved`}>
                  {settings.bookmarks.length}
                </span>
              )}
            </span>
          )}
        </nav>
      )}
    </div>
  );
}
