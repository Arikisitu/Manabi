import { useState, useEffect } from 'react';
import { fetchMovies, type AnilistMedia } from '../lib/api';
import AnimeCard from '../components/AnimeCard';

export default function MoviesPage() {
  const [items, setItems] = useState<AnilistMedia[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMovies(1, 40).then(setItems).finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Anime Movies</h1>
        <p className="page-subtitle">The best anime films all in one place</p>
      </div>
      <div className="anime-grid">
        {loading
          ? Array.from({ length: 20 }, (_, i) => <div key={i} className="anime-card-skeleton" />)
          : items.map((a, i) => <AnimeCard key={a.id} anime={a} index={i} />)}
      </div>
    </div>
  );
}
