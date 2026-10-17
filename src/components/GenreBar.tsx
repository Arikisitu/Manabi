import { useRef } from 'react';
import { ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const GENRES = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Ecchi', 'Fantasy',
  'Horror', 'Mahou Shoujo', 'Mecha', 'Music', 'Mystery', 'Psychological',
  'Romance', 'Sci-Fi', 'Seinen', 'Shoujo', 'Shounen', 'Slice of Life',
  'Sports', 'Supernatural', 'Thriller'
];

export default function GenreBar() {
  const trackRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const scrollRight = () => {
    trackRef.current?.scrollBy({ left: 200, behavior: 'smooth' });
  };

  return (
    <div className="genre-bar-wrap">
      <div className="genre-bar-track" ref={trackRef}>
        {GENRES.map((g) => (
          <button
            key={g}
            className="genre-bar-pill"
            onClick={() => navigate(`/browse?genre=${encodeURIComponent(g)}`)}
          >
            {g}
          </button>
        ))}
      </div>
      <button className="genre-bar-arrow" aria-label="Scroll genres right" onClick={scrollRight}>
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
