import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EDITORIAL_EASE } from '../components/MotionPrimitives';
import { HeroSection } from '../components/home/HeroSection';
import { CertificationStrip } from '../components/home/CertificationStrip';
import { PortfolioShowcaseSection } from '../components/home/PortfolioShowcaseSection';
import { CategoriesStripSection } from '../components/home/CategoriesStripSection';
import { FeaturedProductsCarousel } from '../components/home/FeaturedProductsCarousel';
import { StorySection } from '../components/home/StorySection';
import { QualityStickySection } from '../components/home/QualityStickySection';
import { FaqSection } from '../components/home/FaqSection';
import { HealthcareEnquiryBand } from '../components/home/HealthcareEnquiryBand';

export const HomePage: React.FC = () => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.main
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
      transition={{ duration: prefersReduced ? 0 : 0.35, ease: EDITORIAL_EASE }}
    >
      <HeroSection />
      <CertificationStrip />
      <PortfolioShowcaseSection />
      <CategoriesStripSection />
      <FeaturedProductsCarousel />
      <StorySection />
      <QualityStickySection />
      <FaqSection />
      <HealthcareEnquiryBand />
    </motion.main>
  );
};
