import { SpeedInsights } from '@vercel/speed-insights/react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { SearchModal } from './components/SearchModal';
import { AboutPage } from './pages/AboutPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { ExplorePage } from './pages/ExplorePage';
import { GlobalMapPage } from './pages/GlobalMapPage';
import { HomePage } from './pages/HomePage';
import { InvestigationPage } from './pages/InvestigationPage';
import { InvestigationRoomPage } from './pages/InvestigationRoomPage';
import { ResearchLibraryPage } from './pages/ResearchLibraryPage';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/map" element={<GlobalMapPage />} />
          <Route path="/investigation-room" element={<InvestigationRoomPage />} />
          <Route path="/library" element={<ResearchLibraryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/investigation/:slug" element={<InvestigationPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export function App() {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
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
    </MotionConfig>
  );
}

export default App;
