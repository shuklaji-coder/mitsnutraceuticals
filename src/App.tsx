import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import { CatalogProvider } from './context/CatalogContext';
import { AuthProvider } from './context/AuthContext';
import { EnquiryProvider } from './context/EnquiryContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FloatingChatbot } from './components/FloatingChatbot';
import { Preloader } from './components/Preloader';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { EnquiryPage } from './pages/EnquiryPage';
import { LoginPage } from './pages/LoginPage';
import { AdminPage } from './pages/AdminPage';
import { PhaseTwoPlaceholder } from './pages/PhaseTwoPlaceholder';
import { trackAnalyticsEvent } from './lib/firebase';

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    void trackAnalyticsEvent('page_view', {
      page_path: location.pathname + location.search,
      page_title: document.title,
    });
  }, [location.pathname, location.search]);

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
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
        <Route path="/enquiry" element={<EnquiryPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </AnimatePresence>
  );
};

const AppShell: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    if (isAdminRoute) return;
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
  }, [isAdminRoute]);

  if (isAdminRoute) {
    return <AnimatedRoutes />;
  }

  return (
    <>
      <Preloader />
      <div className="flex min-h-screen flex-col bg-[#F7F4ED] text-[#14201B]">
        <Navbar />
        <div className="flex-1">
          <AnimatedRoutes />
        </div>
        <Footer />
        <FloatingChatbot />
      </div>
    </>
  );
};

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <CatalogProvider>
          <AuthProvider>
            <EnquiryProvider>
              <AppShell />
            </EnquiryProvider>
          </AuthProvider>
        </CatalogProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
