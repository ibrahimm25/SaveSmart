import { ArrowUpRight, Leaf } from 'lucide-react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { HomePage } from './src/web/HomePage';
import { ProfileAvatar } from './src/web/ProfileAvatar';
import { ProfilePage } from './src/web/ProfilePage';
import { ProfileProvider, useProfile } from './src/web/ProfileContext';
import { ProductSearch } from './src/web/ProductSearch';
import { ResultsPage } from './src/web/ResultsPage';

function Navigation() {
  const location = useLocation();
  const { profile } = useProfile();

  return (
    <header className="sticky top-0 z-40 border-b border-forest/[.07] bg-paper/95 backdrop-blur-md">
      <div className="page-width flex h-[72px] items-center gap-5">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="SaveSmart home">
          <span className="flex h-9 w-9 items-center justify-center rounded-[13px] bg-forest text-white"><Leaf className="h-[18px] w-[18px]" /></span>
          <span className="text-[17px] font-bold tracking-[-.04em] text-forest">save<span className="text-leaf">smart</span></span>
        </Link>
        <nav className="hidden items-center gap-5 text-xs font-medium text-forest/55 md:flex">
          <Link to="/" className={`transition hover:text-leaf ${location.pathname === '/' ? 'text-forest' : ''}`}>Discover</Link>
          <Link to="/results/grocery-eggs" className="transition hover:text-leaf">Explore prices</Link>
        </nav>
        <div className="ml-auto min-w-0 w-full max-w-[390px] flex-1">
          <ProductSearch />
        </div>
        <a
          href="https://www.google.com/maps/search/?api=1&query=Austin%2C+TX"
          target="_blank"
          rel="noreferrer"
          className="hidden shrink-0 items-center gap-1 text-[11px] font-semibold text-forest/55 transition hover:text-leaf lg:flex"
        >
          Austin, TX <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
        <Link
          to="/profile"
          aria-label={`Edit ${profile.username}'s profile`}
          className="flex shrink-0 items-center gap-2 rounded-full transition hover:opacity-80"
        >
          <ProfileAvatar profile={profile} className="h-9 w-9 text-xs" />
          <span className="hidden max-w-28 truncate text-xs font-semibold text-forest sm:block">{profile.username}</span>
        </Link>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <ProfileProvider>
      <div className="min-h-screen bg-paper">
        <Navigation />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/results/:itemId" element={<ResultsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <footer className="border-t border-forest/[.07] bg-white/70">
          <div className="page-width flex flex-wrap items-center justify-between gap-3 py-5 text-[10px] text-forest/45">
            <span>© 2026 SaveSmart · Better everyday spending starts here.</span>
            <span>Community demo data · Austin, Texas</span>
          </div>
        </footer>
      </div>
    </ProfileProvider>
  );
}
