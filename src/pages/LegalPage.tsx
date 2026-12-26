import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { COMPANY_INFO } from '../data/mitsData';
import { EDITORIAL_EASE } from '../components/MotionPrimitives';

export type LegalDocType = 'privacy' | 'terms' | 'shipping';

interface LegalSection {
  heading: string;
  body: string;
}

const LEGAL_DOCS: Record<
  LegalDocType,
  { eyebrow: string; title: string; updated: string; sections: LegalSection[] }
> = {
  privacy: {
    eyebrow: 'Privacy & Data Protection',
    title: 'Privacy Policy',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. Information We Collect',
        body: `When you sign in with Google or submit an order or clinical enquiry on ${COMPANY_INFO.name}, we collect your name, email address, phone number, delivery address, and requested formulation details strictly to fulfil orders and respond to enquiries.`,
      },
      {
        heading: '2. How Your Information Is Used',
        body: 'Your contact and shipping details are used only for order confirmation, invoice generation, Pan-India dispatch coordination, and customer support. We never sell or rent personal information to third parties.',
      },
      {
        heading: '3. Authentication & Security',
        body: 'User sign-in is secured via Google OAuth and Firebase Authentication. Aggregated analytics events help us improve product discovery without exposing sensitive medical information.',
      },
      {
        heading: '4. Contact & Data Requests',
        body: `For data updates or deletion requests, email ${COMPANY_INFO.email} or call ${COMPANY_INFO.phones[0]} during office hours (${COMPANY_INFO.hours}).`,
      },
    ],
  },
  terms: {
    eyebrow: 'Website & Ordering Terms',
    title: 'Terms & Conditions',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. Informational & Clinical Guidance',
        body: 'Product descriptions on this website are provided for informational and institutional reference. Clinical formulations (Protein, Critical Care, Diabetes, Renal, and Pregnancy) must be used under medical supervision by a qualified doctor or clinical dietitian.',
      },
      {
        heading: '2. Pricing & Order Confirmation',
        body: 'Listed prices are in Indian Rupees (INR). Institutional, hospital, and distributor orders may receive confirmed trade quotations from our Vasai (W) office prior to dispatch.',
      },
      {
        heading: '3. Intellectual Property',
        body: `All trademarks, formulation names (MITSPRO, PRIMIMOM, MYTSOCAL, MYTSOFER-XT, SOROVIT, PLAMOPRO-D), and brand visuals belong to ${COMPANY_INFO.name}.`,
      },
      {
        heading: '4. Governing Jurisdiction',
        body: 'All disputes arising from website use or orders are subject to the jurisdiction of courts in Palghar / Mumbai, Maharashtra, India.',
      },
    ],
  },
  shipping: {
    eyebrow: 'Dispatch & Returns',
    title: 'Shipping & Return Policy',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. Pan-India Delivery',
        body: 'We offer free standard shipping across India for confirmed customer orders. Dispatch from our Vasai (W), Palghar facility typically takes 1–2 business days, with delivery within 3–7 business days depending on your pincode.',
      },
      {
        heading: '2. Order Verification & Invoice',
        body: 'Every confirmed order receives a digital invoice bill (PDF) carrying your invoice number, itemized formulation details, and delivery address.',
      },
      {
        heading: '3. Damaged or Wrong Items',
        body: `In case of transit damage, broken seals, or incorrect items received, please contact us within 48 hours of delivery with your invoice number on WhatsApp (${COMPANY_INFO.whatsapp.display}) or ${COMPANY_INFO.email} for prompt replacement.`,
      },
      {
        heading: '4. Non-Returnable Consumables',
        body: 'For patient and food-safety compliance (WHO-GMP & FSSAI), opened nutrition tins, sachets, or tablet bottles cannot be accepted for return once unsealed.',
      },
    ],
  },
};

export const LegalPage: React.FC<{ docType: LegalDocType }> = ({ docType }) => {
  const prefersReduced = useReducedMotion();
  const doc = LEGAL_DOCS[docType];

  return (
    <motion.main
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
      transition={{ duration: prefersReduced ? 0 : 0.35, ease: EDITORIAL_EASE }}
      className="pt-28 pb-24 sm:pt-36"
    >
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#46544E] hover:text-[#0F3D2E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Home</span>
        </Link>

        <div className="mt-6 rounded-[26px] border border-[#14201B]/10 bg-white p-7 shadow-xs sm:p-10">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
            {doc.eyebrow}
          </span>
          <h1 className="mt-2 font-serif text-3xl font-normal text-[#14201B] sm:text-5xl">
            {doc.title}
          </h1>
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#46544E]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0F3D2E]" />
            <span>
              {COMPANY_INFO.name} · {doc.updated}
            </span>
          </p>

          <div className="mt-8 space-y-6 border-t border-[#14201B]/10 pt-7">
            {doc.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-serif text-xl font-medium text-[#0F3D2E]">
                  {section.heading}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#46544E]">{section.body}</p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </motion.main>
  );
};
