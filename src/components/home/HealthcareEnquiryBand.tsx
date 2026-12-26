import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform, useSpring, useReducedMotion } from 'framer-motion';
import { Phone, Mail, CheckCircle2, AlertCircle } from 'lucide-react';
import { COMPANY_INFO } from '../../data/mitsData';
import { useAuth } from '../../context/AuthContext';
import { useCatalog } from '../../context/CatalogContext';
import { AmbientOrb, EDITORIAL_EASE, ScrollFadeUp, SPRING_SNAPPY } from '../MotionPrimitives';

type AudienceRole =
  | 'Doctor / Clinician'
  | 'Clinical Dietitian'
  | 'Hospital Procurement'
  | 'Distributor / Pharmacy'
  | 'Patient / Caregiver';

export const HealthcareEnquiryBand: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const bandRef = useRef<HTMLElement>(null);
  const [role, setRole] = useState<AudienceRole>('Doctor / Clinician');
  const { user } = useAuth();
  const { submitEnquiry } = useCatalog();

  const { scrollYProgress } = useScroll({
    target: bandRef,
    offset: ['start end', 'center center'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 22,
    restDelta: 0.001,
  });
  const bandScale = useTransform(smoothScroll, [0, 1], prefersReduced ? [1, 1] : [0.94, 1]);
  const bandY = useTransform(smoothScroll, [0, 1], prefersReduced ? [0, 0] : [36, 0]);
  const [name, setName] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [contact, setContact] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) {
      setError('Please enter your name and an email address or phone number.');
      return;
    }
    setError(null);
    void submitEnquiry({
      source: 'healthcare-form',
      role,
      name: name.trim(),
      organisation: organisation.trim(),
      contact: contact.trim(),
      notes: notes.trim(),
      userId: user?.uid,
      userEmail: user?.email ?? undefined,
    });
    setSubmitted(true);
  };

  return (
    <section
      ref={bandRef}
      id="healthcare-enquiry"
      aria-labelledby="hcp-heading"
      className="py-20 sm:py-24 lg:py-[120px]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <motion.div
          style={{ scale: bandScale, y: bandY }}
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: prefersReduced ? 0 : 0.6, ease: EDITORIAL_EASE }}
          className="relative overflow-hidden rounded-[24px] border border-[#0F3D2E] bg-[#0F3D2E] text-[#F7F4ED] shadow-[0_24px_60px_-24px_rgba(15,61,46,0.45)] will-change-transform lg:rounded-[32px]"
        >
          <AmbientOrb
            className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,_rgba(184,147,74,0.28)_0%,_transparent_70%)] blur-2xl"
            duration={10}
          />
          <AmbientOrb
            className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,_rgba(220,229,220,0.18)_0%,_transparent_70%)] blur-2xl"
            duration={12}
            delay={1.5}
          />
          <div className="relative z-10 grid grid-cols-1 gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-14">
            {/* Left Editorial CTA */}
            <ScrollFadeUp className="flex flex-col justify-between lg:col-span-5">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#F7F4ED]/20 bg-[#F7F4ED]/10 px-3.5 py-1 text-xs font-medium text-[#DCE5DC]">
                  For Healthcare Professionals & Institutions
                </span>
                <h2
                  id="hcp-heading"
                  className="mt-5 font-serif text-3xl font-normal leading-[1.12] tracking-tight text-[#F7F4ED] sm:text-4xl lg:text-[42px]"
                >
                  Partner with Mits for clinical formulations & product literature.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#DCE5DC]/85">
                  Request product monographs, nutritional specifications, or hospital supply
                  information for doctors, dietitians, and institutional buyers.
                </p>
              </div>

              <div className="mt-8 space-y-3 border-t border-[#F7F4ED]/15 pt-6 text-sm text-[#DCE5DC]">
                <a
                  href={`tel:${COMPANY_INFO.phones[0].replace(/\s+/g, '')}`}
                  className="flex items-center gap-2.5 hover:text-[#F7F4ED]"
                >
                  <Phone className="h-4 w-4 text-[#B8934A]" aria-hidden="true" />
                  <span>{COMPANY_INFO.phones.join(' / ')}</span>
                </a>
                <a
                  href={`mailto:${COMPANY_INFO.email}`}
                  className="flex items-center gap-2.5 hover:text-[#F7F4ED]"
                >
                  <Mail className="h-4 w-4 text-[#B8934A]" aria-hidden="true" />
                  <span>{COMPANY_INFO.email}</span>
                </a>
                <p className="text-xs text-[#DCE5DC]/70">Office hours: {COMPANY_INFO.hours}</p>
              </div>
            </ScrollFadeUp>

            {/* Right Demo Form */}
            <ScrollFadeUp index={1} className="lg:col-span-7">
              <div className="rounded-[20px] border border-[#F7F4ED]/14 bg-[#0A2A20]/75 p-5 sm:p-8">
                <div className="mb-5 flex items-center justify-between gap-3 border-b border-[#F7F4ED]/12 pb-4">
                  <h3 className="font-serif text-xl font-medium text-[#F7F4ED]">
                    Clinical & Trade Enquiry
                  </h3>
                  <span className="rounded-full border border-[#B8934A]/45 bg-[#B8934A]/15 px-3 py-1 text-[11px] font-medium text-[#F7F4ED]">
                    Institutional Desk
                  </span>
                </div>

                <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="hcp-submitted"
                    initial={prefersReduced ? false : { opacity: 0, scale: 0.94, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    role="status"
                    className="rounded-[16px] border border-[#DCE5DC]/25 bg-[#F7F4ED]/10 p-6 text-center"
                  >
                    <motion.div
                      initial={prefersReduced ? false : { scale: 0.4, rotate: -15 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={SPRING_SNAPPY}
                    >
                      <CheckCircle2
                        className="mx-auto h-10 w-10 text-[#DCE5DC]"
                        aria-hidden="true"
                      />
                    </motion.div>
                    <h4 className="mt-3 font-serif text-2xl text-[#F7F4ED]">
                      Enquiry submitted successfully
                    </h4>
                    <p className="mt-2 text-sm text-[#DCE5DC]/85">
                      Thank you, {name}. Your clinical &amp; trade enquiry has been recorded. Our
                      team will respond shortly, or you can reach us at {COMPANY_INFO.email}.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setName('');
                        setOrganisation('');
                        setContact('');
                        setNotes('');
                      }}
                      className="mt-5 rounded-full border border-[#F7F4ED]/30 px-5 py-2 text-xs font-medium text-[#F7F4ED] transition-colors hover:bg-[#F7F4ED]/10"
                    >
                      Submit another enquiry
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="hcp-form"
                    initial={prefersReduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-4"
                  >
                    <div>
                      <label
                        htmlFor="hcp-role"
                        className="block text-xs font-medium uppercase tracking-wider text-[#DCE5DC]"
                      >
                        I am enquiring as
                      </label>
                      <select
                        id="hcp-role"
                        value={role}
                        onChange={(e) => setRole(e.target.value as AudienceRole)}
                        className="mt-1.5 w-full rounded-[12px] border border-[#F7F4ED]/20 bg-[#0F3D2E] px-4 py-2.5 text-sm text-[#F7F4ED] focus:border-[#B8934A] focus:outline-none"
                      >
                        <option className="bg-[#0F3D2E] text-[#F7F4ED]">Doctor / Clinician</option>
                        <option className="bg-[#0F3D2E] text-[#F7F4ED]">Clinical Dietitian</option>
                        <option className="bg-[#0F3D2E] text-[#F7F4ED]">Hospital Procurement</option>
                        <option className="bg-[#0F3D2E] text-[#F7F4ED]">Distributor / Pharmacy</option>
                        <option className="bg-[#0F3D2E] text-[#F7F4ED]">Patient / Caregiver</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="hcp-name"
                          className="block text-xs font-medium uppercase tracking-wider text-[#DCE5DC]"
                        >
                          Full name *
                        </label>
                        <input
                          id="hcp-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Dr. / Name"
                          className="mt-1.5 w-full rounded-[12px] border border-[#F7F4ED]/20 bg-[#0F3D2E]/80 px-4 py-2.5 text-sm text-[#F7F4ED] placeholder:text-[#DCE5DC]/45 focus:border-[#B8934A] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="hcp-org"
                          className="block text-xs font-medium uppercase tracking-wider text-[#DCE5DC]"
                        >
                          Hospital / Clinic / City
                        </label>
                        <input
                          id="hcp-org"
                          type="text"
                          value={organisation}
                          onChange={(e) => setOrganisation(e.target.value)}
                          placeholder="Optional"
                          className="mt-1.5 w-full rounded-[12px] border border-[#F7F4ED]/20 bg-[#0F3D2E]/80 px-4 py-2.5 text-sm text-[#F7F4ED] placeholder:text-[#DCE5DC]/45 focus:border-[#B8934A] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="hcp-contact"
                        className="block text-xs font-medium uppercase tracking-wider text-[#DCE5DC]"
                      >
                        Email or phone *
                      </label>
                      <input
                        id="hcp-contact"
                        type="text"
                        required
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        placeholder="name@hospital.org or +91 ..."
                        className="mt-1.5 w-full rounded-[12px] border border-[#F7F4ED]/20 bg-[#0F3D2E]/80 px-4 py-2.5 text-sm text-[#F7F4ED] placeholder:text-[#DCE5DC]/45 focus:border-[#B8934A] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="hcp-notes"
                        className="block text-xs font-medium uppercase tracking-wider text-[#DCE5DC]"
                      >
                        Products or specification request
                      </label>
                      <textarea
                        id="hcp-notes"
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="e.g., Requesting product literature for MITSPRO PEPTIDE and MITSPRO RENAL"
                        className="mt-1.5 w-full rounded-[12px] border border-[#F7F4ED]/20 bg-[#0F3D2E]/80 px-4 py-2.5 text-sm text-[#F7F4ED] placeholder:text-[#DCE5DC]/45 focus:border-[#B8934A] focus:outline-none"
                      />
                    </div>

                    {error && (
                      <p role="alert" className="flex items-center gap-2 text-xs text-[#F7F4ED]">
                        <AlertCircle className="h-4 w-4 text-[#B8934A]" aria-hidden="true" />
                        <span>{error}</span>
                      </p>
                    )}

                    <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-[11px] leading-snug text-[#DCE5DC]/75">
                        Direct institutional enquiry — does not constitute medical advice.
                      </p>
                      <button
                        type="submit"
                        className="shrink-0 rounded-full bg-[#F7F4ED] px-7 py-3 text-sm font-medium text-[#0F3D2E] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#DCE5DC]"
                      >
                        Submit Enquiry
                      </button>
                    </div>
                  </motion.form>
                )}
                </AnimatePresence>
              </div>
            </ScrollFadeUp>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
