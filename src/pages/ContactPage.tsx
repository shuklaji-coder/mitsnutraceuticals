import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { COMPANY_INFO } from '../data/mitsData';
import { EDITORIAL_EASE, ScrollFadeUp, SPRING_SNAPPY } from '../components/MotionPrimitives';

export const ContactPage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { user } = useAuth();
  const { submitEnquiry } = useCatalog();

  const [topic, setTopic] = useState('Customer / Product Support');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [city, setCity] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (!name && user.displayName) setName(user.displayName);
    if (!contact && user.email) setContact(user.email);
  }, [user, name, contact]);

  const waHref = `https://wa.me/${COMPANY_INFO.whatsapp.digits}?text=${encodeURIComponent(
    'Hello Mits Nutraceuticals, I would like to connect with your team.',
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !message.trim()) {
      setError('Please fill in your name, phone or email, and your message.');
      return;
    }
    setError(null);
    await submitEnquiry({
      source: 'healthcare-form',
      role: topic,
      name: name.trim(),
      organisation: city.trim(),
      contact: contact.trim(),
      notes: message.trim(),
      userId: user?.uid,
      userEmail: user?.email ?? undefined,
    });
    setSubmitted(true);
  };

  return (
    <motion.main
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
      transition={{ duration: prefersReduced ? 0 : 0.35, ease: EDITORIAL_EASE }}
      className="pt-28 pb-24 sm:pt-36"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <ScrollFadeUp className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
            Get in Touch
          </span>
          <h1 className="mt-2 font-serif text-4xl font-normal tracking-tight text-[#14201B] sm:text-5xl">
            Contact Mits Nutraceuticals
          </h1>
          <p className="mt-3 text-base text-[#46544E]">
            Reach our Vasai (W) headquarters for customer support, order assistance, hospital
            procurement, or trade distribution enquiries.
          </p>
        </ScrollFadeUp>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Office Details + Map */}
          <ScrollFadeUp className="space-y-6 lg:col-span-5">
            <div className="rounded-[24px] border border-[#0F3D2E]/15 bg-[#0F3D2E] p-7 text-[#F7F4ED]">
              <h2 className="font-serif text-2xl font-normal">Registered Office</h2>
              <ul className="mt-5 space-y-4 text-sm text-[#DCE5DC]">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B8934A]" />
                  <span>{COMPANY_INFO.address.full}</span>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#B8934A]" />
                  <div className="flex flex-col gap-1">
                    {COMPANY_INFO.phones.map((phone) => (
                      <a
                        key={phone}
                        href={`tel:${phone.replace(/\s+/g, '')}`}
                        className="hover:text-white"
                      >
                        {phone}
                      </a>
                    ))}
                  </div>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-[#B8934A]" />
                  <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-white">
                    {COMPANY_INFO.email}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Clock className="h-4 w-4 shrink-0 text-[#B8934A]" />
                  <span>{COMPANY_INFO.hours}</span>
                </li>
              </ul>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#B8934A] px-5 py-3 text-xs font-semibold text-[#14201B] transition-opacity hover:opacity-90"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chat on WhatsApp ({COMPANY_INFO.whatsapp.display})</span>
              </a>
            </div>

            {/* Map Embed */}
            <div className="overflow-hidden rounded-[22px] border border-[#14201B]/12 bg-white p-2 shadow-xs">
              <iframe
                title="Mits Nutraceuticals Vasai West Location Map"
                src="https://www.google.com/maps?q=Dattani+Prism+1+Vasai+West+Palghar+401202&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-60 w-full rounded-[16px] border-0"
              />
            </div>
          </ScrollFadeUp>

          {/* Right Contact Form */}
          <ScrollFadeUp index={1} className="rounded-[24px] border border-[#14201B]/10 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
            <h2 className="font-serif text-2xl text-[#14201B]">Send a Message</h2>
            <p className="mt-1 text-xs text-[#46544E]">
              Our team responds during office hours ({COMPANY_INFO.hours}).
            </p>

            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="contact-submitted"
                  initial={prefersReduced ? false : { opacity: 0, scale: 0.94, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={SPRING_SNAPPY}
                  className="mt-8 rounded-[18px] border border-[#0F3D2E]/15 bg-[#DCE5DC]/40 p-8 text-center"
                >
                  <motion.div
                    initial={prefersReduced ? false : { scale: 0.4, rotate: -15 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={SPRING_SNAPPY}
                  >
                    <CheckCircle2 className="mx-auto h-10 w-10 text-[#0F3D2E]" />
                  </motion.div>
                  <h3 className="mt-3 font-serif text-2xl text-[#14201B]">Message received</h3>
                  <p className="mt-1 text-sm text-[#46544E]">
                    Thank you, {name}. Your enquiry has been recorded and our team will reach out
                    soon.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setMessage('');
                    }}
                    className="mt-5 rounded-full bg-[#0F3D2E] px-5 py-2 text-xs font-semibold text-[#F7F4ED] transition-colors hover:bg-[#0A2A20]"
                  >
                    Send Another Message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="contact-form"
                  initial={prefersReduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  className="mt-6 space-y-4"
                >
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                    Enquiry Type
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED]/65 px-3.5 py-2.5 text-sm focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                  >
                    <option>Customer / Product Support</option>
                    <option>Order &amp; Delivery Assistance</option>
                    <option>Doctor / Dietitian Consultation Info</option>
                    <option>Hospital &amp; Trade Distribution</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED]/65 px-3.5 py-2.5 text-sm focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                      City / Location
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g., Mumbai, Vasai"
                      className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED]/65 px-3.5 py-2.5 text-sm focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                    Phone Number or Email *
                  </label>
                  <input
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="+91 ... or email@domain.com"
                    className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED]/65 px-3.5 py-2.5 text-sm focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can we help you?"
                    className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED]/65 px-3.5 py-2.5 text-sm focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                  />
                </div>

                {error && <p className="text-xs font-medium text-red-600">{error}</p>}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-[#0F3D2E] px-7 py-3 text-sm font-semibold text-[#F7F4ED] shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-[#0A2A20]"
                >
                  <Send className="h-4 w-4 text-[#B8934A]" />
                  <span>Send Message</span>
                </button>
                </motion.form>
              )}
            </AnimatePresence>
          </ScrollFadeUp>
        </div>
      </div>
    </motion.main>
  );
};
