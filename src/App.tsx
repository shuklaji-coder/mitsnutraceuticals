import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import { EnquiryProvider } from './context/EnquiryContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FloatingChatbot } from './components/FloatingChatbot';
import { Preloader } from './components/Preloader';
import { HomePage } from './pages/HomePage';
import { PhaseTwoPlaceholder } from './pages/PhaseTwoPlaceholder';

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/products"
          element={
            <PhaseTwoPlaceholder
              title="Complete Products Catalogue"
              description="The searchable catalogue, sliding category filter grid, and product detail views will be built next once the Design System and Home page are approved."
            />
          }
        />
        <Route
          path="/products/:slug"
          element={
            <PhaseTwoPlaceholder
              title="Product Detail View"
              description="Individual product specifications, related formulations, WhatsApp and combined enquiry triggers will follow in Phase 2 after Home approval."
            />
          }
        />
        <Route
          path="/about"
          element={
            <PhaseTwoPlaceholder
              title="About Mits Nutraceuticals"
              description="The 2013 timeline and expanded regulatory certification overview will be built once the Design System and Home page are approved."
            />
          }
        />
        <Route
          path="/contact"
          element={
            <PhaseTwoPlaceholder
              title="Contact & Vasai (W) Location"
              description="The full validated contact page, map, and office directory will follow in Phase 2 after Home approval."
            />
          }
        />
        <Route
          path="/enquiry"
          element={
            <PhaseTwoPlaceholder
              title="Combined Enquiry Cart"
              description="Your consolidated product enquiry list and multi-item demo submission form will be built in Phase 2 after Home approval."
            />
          }
        />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </AnimatePresence>
  );
};

export function App() {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <EnquiryProvider>
        <Preloader />
        <BrowserRouter>
          <div className="flex min-h-screen flex-col bg-[#F7F4ED] text-[#14201B]">
            <Navbar />
            <div className="flex-1">
              <AnimatedRoutes />
            </div>
            <Footer />
            <FloatingChatbot />
          </div>
        </BrowserRouter>
      </EnquiryProvider>
    </MotionConfig>
  );
}

export default App;
