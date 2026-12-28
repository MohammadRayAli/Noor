import { ChevronRight, PlayIcon } from './Icons';

interface Props {
  onOpen: () => void;
  onCount: () => void;
}

// First words of Ayatul Kursi (2:255) as the "artwork" text. Full verse is in the reader.
const ARTWORK = 'ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ';

export default function FeaturedKursi({ onOpen, onCount }: Props) {
  return (
    <section className="featured" aria-label="Ayatul Kursi">
      <div className="featured-label">Featured</div>
      <button className="featured-card" onClick={onOpen}>
        <div className="artwork" dir="rtl" lang="ar">{ARTWORK}</div>
        <div className="featured-meta">
          <div>
            <div className="featured-title">Ayatul Kursi</div>
            <div className="featured-sub">Al-Baqarah 2:255 · The Verse of the Throne</div>
          </div>
          <span className="play-pill" aria-hidden="true"><PlayIcon size={14} /> Read</span>
        </div>
      </button>
      <button className="link-row" onClick={onCount}>
        Recite and count <ChevronRight size={14} />
      </button>
    </section>
  );
}
