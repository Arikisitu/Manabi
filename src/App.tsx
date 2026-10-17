import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import AnimePage from './pages/AnimePage';
import WatchPage from './pages/WatchPage';
import BrowsePage from './pages/BrowsePage';
import MoviesPage from './pages/MoviesPage';
import SchedulePage from './pages/SchedulePage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/anime/:id" element={<AnimePage />} />
        <Route path="/watch/:id" element={<WatchPage />} />
        <Route path="/browse" element={<BrowsePage />} />
        <Route path="/movies" element={<MoviesPage />} />
        <Route path="/schedule" element={<SchedulePage />} />
      </Route>
    </Routes>
  );
}