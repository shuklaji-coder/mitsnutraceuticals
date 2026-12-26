import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Award, Building2, CheckCircle2, FlaskConical, ShieldCheck, Users } from 'lucide-react';
import { CERTIFICATIONS, COMPANY_INFO, QUALITY_STEPS } from '../data/mitsData';
import {
  AmbientOrb,
  EDITORIAL_EASE,
  ScrollFadeUp,
  ScrollRevealScale,
  StaggerGrid,
  StaggerItem,
} from '../components/MotionPrimitives';
import { SmartImage } from '../components/SmartImage';

const PILLARS = [
  {
    Icon: FlaskConical,
    title: 'Research-Oriented Formulations',
    body: 'Balanced macronutrient, amino-acid, vitamin, and mineral profiles engineered for clinical recovery, critical care, diabetes, renal, maternal, and everyday wellness.',
  },
  {
    Icon: Users,
    title: 'Built with Clinicians & Dietitians',
    body: 'Formulated to support hospital nutrition protocols, outpatient guidance, and practical home-care compliance for patients and caregivers.',
  },
  {
    Icon: ShieldCheck,
    title: 'Certified Manufacturing Discipline',
    body: 'Every batch follows strict WHO-GMP, ISO 22000:2018, ISO 9001:2015, HACCP, FSSAI, and HALAL quality frameworks from raw ingredient sourcing to release.',
  },
];

export const AboutPage: React.FC = () => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.main
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
      transition={{ duration: prefersReduced ? 0 : 0.35, ease: EDITORIAL_EASE }}
      className="pt-28 pb-24 sm:pt-36"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        {/* Hero Banner */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <ScrollFadeUp className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#0F3D2E]/15 bg-[#DCE5DC]/65 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#0F3D2E]">
              <Building2 className="h-3.5 w-3.5 text-[#7A5C22]" />
              <span>Est. {COMPANY_INFO.foundedYear} · Vasai (W)</span>
            </span>
            <h1 className="mt-4 font-serif text-4xl font-normal leading-[1.08] tracking-tight text-[#14201B] sm:text-5xl lg:text-[54px]">
              Clinical nutrition guided by science since {COMPANY_INFO.foundedYear}.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#46544E] sm:text-lg">
              Headquartered in Vasai (W), Palghar, {COMPANY_INFO.name} develops specialised clinical
              and daily nutrition formulations trusted by doctors, clinical dietitians, hospitals,
              and families across India.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-full bg-[#0F3D2E] px-6 py-3 text-sm font-medium text-[#F7F4ED] shadow-sm transition-transform hover:-translate-y-0.5"
              >
                <span>Explore Formulations</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-[#14201B]/18 bg-white px-6 py-3 text-sm font-medium text-[#14201B] transition-colors hover:border-[#0F3D2E]"
              >
                <span>Contact Our Team</span>
              </Link>
            </div>
          </ScrollFadeUp>

          <ScrollRevealScale delay={0.1} className="lg:col-span-5">
            <div className="overflow-hidden rounded-[26px] border border-[#14201B]/12 bg-white p-3 shadow-[0_20px_50px_-22px_rgba(15,61,46,0.22)]">
              <SmartImage
                src="/images/lab.jpg"
                alt="Mits Nutraceuticals quality and research environment"
                aspectClass="aspect-[4/3] rounded-[18px]"
              />
              <div className="flex items-center justify-between px-3 pt-4 pb-2">
                <div>
                  <p className="font-serif text-lg font-medium text-[#14201B]">
                    {COMPANY_INFO.shortName}
                  </p>
                  <p className="text-xs text-[#46544E]">{COMPANY_INFO.address.city}</p>
                </div>
                <span className="rounded-full bg-[#0F3D2E] px-3 py-1 text-xs font-medium text-[#F7F4ED]">
                  Since 2013
                </span>
              </div>
            </div>
          </ScrollRevealScale>
        </div>

        {/* Core Pillars */}
        <section aria-labelledby="pillars-heading" className="mt-20">
          <ScrollFadeUp>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
              Our Approach
            </span>
            <h2
              id="pillars-heading"
              className="mt-2 font-serif text-3xl font-normal text-[#14201B] sm:text-4xl"
            >
              Built for clinical trust &amp; everyday recovery
            </h2>
          </ScrollFadeUp>

          <StaggerGrid className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PILLARS.map(({ Icon, title, body }) => (
              <StaggerItem
                key={title}
                className="rounded-[22px] border border-[#14201B]/10 bg-white p-6 shadow-xs transition-shadow duration-300 hover:shadow-[0_14px_30px_-14px_rgba(15,61,46,0.16)]"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#0F3D2E] text-[#B8934A]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif text-xl font-medium text-[#14201B]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#46544E]">{body}</p>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>

        {/* Certifications */}
        <section aria-labelledby="certs-heading" className="relative mt-20 overflow-hidden rounded-[28px] border border-[#0F3D2E]/15 bg-[#0F3D2E] p-7 text-[#F7F4ED] sm:p-12">
          <AmbientOrb
            className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,_rgba(184,147,74,0.28)_0%,_transparent_70%)] blur-2xl"
            duration={11}
          />
          <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#B8934A]">
                <Award className="h-4 w-4" />
                <span>Regulatory &amp; Food Safety</span>
              </span>
              <h2 id="certs-heading" className="mt-2 font-serif text-3xl font-normal sm:text-4xl">
                Six certified quality benchmarks
              </h2>
            </div>
            <p className="max-w-sm text-xs text-[#DCE5DC]/85 sm:text-sm">
              Every formulation adheres to audited quality-management and food-safety standards.
            </p>
          </div>

          <StaggerGrid className="relative z-10 mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CERTIFICATIONS.map((cert) => (
              <StaggerItem
                key={cert.code}
                className="rounded-[18px] border border-[#F7F4ED]/15 bg-[#0A2A20]/70 p-5 transition-colors hover:border-[#B8934A]/45"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-xl font-medium text-[#F7F4ED]">
                    {cert.label}
                  </span>
                  <CheckCircle2 className="h-4 w-4 text-[#B8934A]" />
                </div>
                <p className="mt-1.5 text-xs text-[#DCE5DC]/85">{cert.scope}</p>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>

        {/* 4 Quality Stages */}
        <section aria-labelledby="stages-heading" className="mt-20">
          <ScrollFadeUp>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
              Quality Architecture
            </span>
            <h2
              id="stages-heading"
              className="mt-2 font-serif text-3xl font-normal text-[#14201B] sm:text-4xl"
            >
              Four stages from lab to patient
            </h2>
          </ScrollFadeUp>

          <StaggerGrid className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {QUALITY_STEPS.map((step) => (
              <StaggerItem
                key={step.stepNumber}
                className="flex flex-col gap-4 rounded-[22px] border border-[#14201B]/10 bg-white p-5 transition-shadow hover:shadow-[0_14px_30px_-14px_rgba(15,61,46,0.14)] sm:flex-row sm:items-center"
              >
                <img
                  src={step.image}
                  alt={step.imageAlt}
                  className="h-28 w-full shrink-0 rounded-[16px] object-cover sm:w-28"
                />
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#B8934A]">
                    Stage {step.stepNumber} · {step.title}
                  </span>
                  <h3 className="mt-0.5 font-serif text-lg font-medium text-[#14201B]">
                    {step.subtitle}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#46544E]">{step.summary}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>
      </div>
    </motion.main>
  );
};
