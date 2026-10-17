import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchPopular, fetchByGenre, type AnilistMedia } from '../lib/api';
import AnimeCard from '../components/AnimeCard';

const GENRES = [
  'All', 'Action', 'Adventure', 'Comedy', 'Drama', 'Ecchi', 'Fantasy',
  'Horror', 'Mecha', 'Music', 'Mystery', 'Psychological', 'Romance',
  'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller'
];

export default function BrowsePage() {
  const [params, setParams] = useSearchParams();
  const genre = params.get('genre') || 'All';
  const [items, setItems] = useState<AnilistMedia[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const fetchFn = genre === 'All' ? fetchPopular(1, 40) : fetchByGenre(genre, 1, 40);
    fetchFn.then(setItems).finally(() => setLoading(false));
  }, [genre]);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Browse Anime</h1>
        <p className="page-subtitle">Discover your next favorite show</p>
      </div>

      <div className="browse-genres">
        {GENRES.map((g) => (
          <button
            key={g}
            className={`genre-bar-pill ${g === genre ? 'active' : ''}`}
            onClick={() => {
              const p = new URLSearchParams();
              if (g !== 'All') p.set('genre', g);
              setParams(p);
            }}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="anime-grid">
        {loading
          ? Array.from({ length: 20 }, (_, i) => <div key={i} className="anime-card-skeleton" />)
          : items.map((a, i) => <AnimeCard key={a.id} anime={a} index={i} />)}
      </div>
    </div>
  );
}
