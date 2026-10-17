import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchAnime, type AnimeMedia } from '../lib/api';
import AnimeCard from '../components/AnimeCard';
import { Search } from 'lucide-react';

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const qParam = params.get('q') || '';
  const [query, setQuery] = useState(qParam);
  const [results, setResults] = useState<AnimeMedia[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!qParam) return;
    setQuery(qParam);
    setLoading(true);
    searchAnime(qParam)
      .then(setResults)
      .finally(() => setLoading(false));
  }, [qParam]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setParams({ q: query.trim() });
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Search Anime</h1>
        <p className="page-subtitle">Search across thousands of anime titles and franchises</p>

        <form onSubmit={handleSubmit} className="page-search-form" style={{ marginTop: 16 }}>
          <div className="header-search" style={{ maxWidth: 600, height: 44 }}>
            <Search size={18} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search anime title, Japanese name..."
              style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: '#fff' }}
            />
            <button type="submit" className="btn-primary" style={{ padding: '6px 14px', fontSize: 12 }}>
              Search
            </button>
          </div>
        </form>
      </div>

      {loading ? (
        <div className="anime-grid">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="anime-card-skeleton" />
          ))}
        </div>
      ) : results.length > 0 ? (
        <div className="anime-grid">
          {results.map((a, i) => (
            <AnimeCard key={a.id} anime={a} index={i} />
          ))}
        </div>
      ) : qParam ? (
        <div className="empty-state">
          <Search size={40} />
          <h3>No results found for "{qParam}"</h3>
          <p>Try searching for a different title or romaji name</p>
        </div>
      ) : (
        <div className="empty-state">
          <Search size={40} />
          <h3>Find your next anime</h3>
          <p>Type a title above to search</p>
        </div>
      )}
    </div>
  );
}
