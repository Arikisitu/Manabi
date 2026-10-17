import { useState, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { searchAnime, getTitle, getCover, getScore, cleanId, type AnimeMedia } from '../lib/api';

interface Props {
  onClose: () => void;
  onSelect: (id: string | number) => void;
}

export default function SearchModal({ onClose, onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<AnimeMedia[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const doSearch = (q: string) => {
    setQuery(q);
    clearTimeout(timerRef.current);
    if (!q.trim()) {
      setResults([]);
      return;
    }
    timerRef.current = setTimeout(async () => {
      setLoading(true);
      const data = await searchAnime(q);
      setResults(data);
      setLoading(false);
    }, 350);
  };

  return (
    <div className="search-modal-overlay" onClick={onClose}>
      <div className="search-modal" onClick={(e) => e.stopPropagation()}>
        <div className="search-modal-input-row">
          <Search size={18} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => doSearch(e.target.value)}
            placeholder="Search anime by title, romaji..."
            autoFocus
          />
          <button className="search-modal-close" onClick={onClose} aria-label="Close search">
            <X size={18} />
          </button>
        </div>
        <div className="search-modal-results">
          {loading && <div className="search-loading">Searching anime catalogue...</div>}
          {!loading && query && results.length === 0 && (
            <div className="search-empty">No anime found for "{query}"</div>
          )}
          {results.map((item) => {
            const score = getScore(item);
            const idStr = cleanId(item.id);
            return (
              <button
                key={item.id}
                className="search-result-item"
                onClick={() => onSelect(idStr)}
              >
                <img
                  src={getCover(item)}
                  alt={getTitle(item)}
                  className="search-result-img"
                />
                <div className="search-result-info">
                  <div className="search-result-title">{getTitle(item)}</div>
                  <div className="search-result-meta">
                    {item.format && <span>{item.format}</span>}
                    {(item.episodeCount || item.episodes) && (
                      <span>• {item.episodeCount || item.episodes} eps</span>
                    )}
                    {score && <span>• ★ {score}</span>}
                    {(item.year || item.seasonYear) && (
                      <span>• {item.year || item.seasonYear}</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
