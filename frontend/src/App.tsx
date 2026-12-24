import { SpeedInsights } from '@vercel/speed-insights/react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { SearchModal } from './components/SearchModal';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AboutPage } from './pages/AboutPage';
import { AuthPage } from './pages/AuthPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { ExplorePage } from './pages/ExplorePage';
import { GlobalMapPage } from './pages/GlobalMapPage';
import { HomePage } from './pages/HomePage';
import { InvestigationPage } from './pages/InvestigationPage';
import { InvestigationRoomPage } from './pages/InvestigationRoomPage';
import { ResearchLibraryPage } from './pages/ResearchLibraryPage';

function EntryHomeRoute() {
  const { investigator, isGuest, authReady } = useAuth();

  if (!authReady) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#040508]">
        <span className="font-typewriter text-xs tracking-widest text-[#C9A66B]">
          UNSEALING ARCHIVE RECORD...
        </span>
      </div>
    );
  }

  if (!investigator && !isGuest) {
    return <AuthPage mode="login" />;
  }

  return <HomePage />;
}

function AnimatedRoutes() {
  const location = useLocation();
  const routeKey =
    location.pathname === '/login' || location.pathname === '/signup'
      ? '/auth-portal'
      : location.pathname;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={routeKey}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <Routes location={location}>
          <Route path="/" element={<EntryHomeRoute />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/map" element={<GlobalMapPage />} />
          <Route path="/investigation-room" element={<InvestigationRoomPage />} />
          <Route path="/library" element={<ResearchLibraryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route path="/investigation/:slug" element={<InvestigationPage />} />
          <Route path="*" element={<EntryHomeRoute />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export function App() {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col bg-[#040508] text-[#ECEEF2]">
            <Navbar onOpenSearch={() => setSearchOpen(true)} />
            <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
            <main className="flex-1">
              <AnimatedRoutes />
            </main>
            <Footer />
            <SpeedInsights />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
