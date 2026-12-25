import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  X,
  Send,
  Plus,
  Check,
  ExternalLink,
  RotateCcw,
  ClipboardList,
  ShieldCheck,
  ArrowUpRight,
} from 'lucide-react';
import {
  CERTIFICATIONS,
  COMPANY_INFO,
  PRODUCT_CATEGORIES,
  QUALITY_STEPS,
  Product,
} from '../data/mitsData';
import { useCatalog } from '../context/CatalogContext';
import { useAuth } from '../context/AuthContext';
import { useEnquiry } from '../context/EnquiryContext';
import { EDITORIAL_EASE } from './MotionPrimitives';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  matchedProducts?: Product[];
  showCategoryPicker?: boolean;
  showCertifications?: boolean;
  includeWhatsApp?: boolean;
  timestamp: string;
}

const QUICK_PROMPTS = [
  'Browse by category',
  'All 15 products',
  'Renal & critical care',
  'Certifications & quality',
  'Contact & Vasai address',
  'How to enquire?',
];

function formatTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function buildBotReply(
  rawQuery: string,
  catalogProducts: Product[],
): Omit<ChatMessage, 'id' | 'sender' | 'timestamp'> {
  const q = rawQuery.trim().toLowerCase();

  // Category picker request
  if (/browse by category|categories|category/.test(q)) {
    return {
      text: 'Choose any of the 7 clinical nutrition categories below (proposed grouping — subject to client approval) to inspect its formulations:',
      showCategoryPicker: true,
    };
  }

  // Medical advice or dosage guard
  if (
    /\b(dose|dosage|prescription|cure|treat|medicine|medical advice|side effect|safe for me|kitna lena|kaise lena)\b/.test(
      q,
    )
  ) {
    return {
      text:
        'This demo assistant cannot provide medical advice or dosage instructions. Clinical formulations (Protein, Critical Care, Diabetes, Renal, and Pregnancy) carry the guidance: "Use under medical supervision". Please consult a doctor or clinical dietitian.',
      includeWhatsApp: true,
    };
  }

  // Price / MRP guard
  if (/\b(price|cost|mrp|rate|buy|order|payment|discount|kitne ka|kimat|bhao)\b/.test(q)) {
    return {
      text:
        'Pricing and checkout are not listed on this site. You can add products to your Enquiry List or message our team directly on WhatsApp (+91 96195 22139) for institutional or trade quotations.',
      includeWhatsApp: true,
    };
  }

  // Exact or partial product match (English + common ingredient/need synonyms)
  const matchedProducts = catalogProducts.filter((p) => {
    const normalizedName = p.name.toLowerCase();
    const normalizedSlug = p.slug.toLowerCase();
    const tokens = normalizedName.split(/[\s-]+/).filter((t) => t.length >= 2);
    return (
      q.includes(normalizedName) ||
      q.includes(normalizedSlug) ||
      tokens.some((tok) => tok !== 'mitspro' && q.includes(tok)) ||
      (q.includes('2.0') && p.id === 'mitspro-2') ||
      (q.includes('mct') && p.id === 'mitspro-mct-oil') ||
      (q.includes('glutamine') && p.id === 'mitspro-g') ||
      ((q.includes('calcium') || q.includes('bone') || q.includes('haddi')) &&
        p.id === 'mytsocal') ||
      ((q.includes('iron') || q.includes('blood') || q.includes('folic')) &&
        p.id === 'mytsofer-xt') ||
      ((q.includes('dextrin') || q.includes('fiber') || q.includes('fibre')) &&
        p.id === 'mitspro-fibre') ||
      ((q.includes('saffron') || q.includes('cookie') || q.includes('sugar')) &&
        p.id === 'mitspro-diabetic')
    );
  });

  if (matchedProducts.length > 0 && matchedProducts.length <= 6) {
    return {
      text: `Found ${matchedProducts.length} matching formulation${
        matchedProducts.length > 1 ? 's' : ''
      } in our portfolio. You can add any item directly to your enquiry list below:`,
      matchedProducts,
    };
  }

  // Category queries (supports English + Hinglish cues)
  const matchedCats = PRODUCT_CATEGORIES.filter(
    (c) =>
      q.includes(c.name.toLowerCase()) ||
      q.includes(c.id.replace('-', ' ')) ||
      (c.id === 'renal' && (q.includes('kidney') || q.includes('renal'))) ||
      (c.id === 'diabetes' && (q.includes('sugar') || q.includes('glycaemic'))) ||
      (c.id === 'pregnancy' && (q.includes('pregnant') || q.includes('maternal') || q.includes('mom'))) ||
      (c.id === 'critical-care' && (q.includes('icu') || q.includes('critical'))) ||
      (c.id === 'bones-blood' && (q.includes('bone') || q.includes('blood'))) ||
      (c.id === 'daily-wellness' && (q.includes('wellness') || q.includes('daily'))),
  );

  if (matchedCats.length > 0) {
    const catProducts = catalogProducts.filter((p) =>
      matchedCats.some((c) => c.id === p.categoryId),
    );
    return {
      text: `Showing ${catProducts.length} formulation${
        catProducts.length > 1 ? 's' : ''
      } under ${matchedCats
        .map((c) => c.name)
        .join(' & ')} (proposed grouping — subject to client approval):`,
      matchedProducts: catProducts,
      showCategoryPicker: true,
    };
  }

  // All products overview
  if (/\b(all|product|products|range|catalog|catalogue|list|15|mitspro|kya kya)\b/.test(q)) {
    return {
      text: `Mits Nutraceuticals offers ${catalogProducts.length} clinical & daily nutrition formulations across 7 categories. Pick any category below or tap a featured formulation to enquire:`,
      showCategoryPicker: true,
      matchedProducts: catalogProducts.filter((p) => p.featured).slice(0, 4),
    };
  }

  // Certifications & Quality
  if (/\b(cert|iso|gmp|haccp|fssai|halal|quality|lab|research|sourcing|manufacturing)\b/.test(q)) {
    const steps = QUALITY_STEPS.map((s) => `${s.stepNumber} ${s.title}`).join(' → ');
    return {
      text: `Quality Architecture (4 stages marked for client verification): ${steps}.\n\nDetailed R&D and QC test specifications are marked "To be provided" pending client review.`,
      showCertifications: true,
    };
  }

  // Contact, Address, Hours, WhatsApp
  if (
    /\b(contact|address|location|vasai|palghar|phone|call|email|time|hours|whatsapp|office|kaha|number)\b/.test(
      q,
    )
  ) {
    return {
      text: `Registered Office:\n${COMPANY_INFO.address.full}\n\n• Phone: ${COMPANY_INFO.phones.join(' / ')}\n• WhatsApp: ${COMPANY_INFO.whatsapp.display}\n• Email: ${COMPANY_INFO.email}\n• Hours: ${COMPANY_INFO.hours}`,
      includeWhatsApp: true,
    };
  }

  // About / Story / 2013
  if (/\b(about|company|story|founded|2013|history|who|mits|audience|doctor|hospital)\b/.test(q)) {
    return {
      text: `${COMPANY_INFO.name}, Vasai (W) — founded in ${COMPANY_INFO.foundedYear}. Focus: ${COMPANY_INFO.positioning} for doctors, dietitians, hospitals, patients, and caregivers.`,
      showCertifications: true,
    };
  }

  // Enquiry / Demo notice
  if (/\b(enquir|cart|demo|how|kaise)\b/.test(q)) {
    return {
      text: `You can add products from the Home page or directly from cards in this chat, view your Enquiry count in the header, or submit the Healthcare Professionals demo form on the Home page. Forms are demo-only; for live trade enquiries, message us on WhatsApp (${COMPANY_INFO.whatsapp.display}) or ${COMPANY_INFO.email}.`,
      includeWhatsApp: true,
    };
  }

  // Default helpful fallback
  return {
    text: `I can share verified details about Mits Nutraceuticals (Est. 2013): all ${catalogProducts.length} products, 7 categories, certifications, 4 quality stages, or our Vasai (W) contact details.\n\nChoose a category or type a product name like "MITSPRO RENAL" or "PRIMIMOM":`,
    showCategoryPicker: true,
  };
}

const WELCOME_MESSAGE = (): ChatMessage => ({
  id: 'welcome',
  sender: 'bot',
  text: `Welcome to ${COMPANY_INFO.name} (Est. 2013). Ask me about any of our 15 clinical & daily nutrition products, certifications, quality process, or Vasai (W) office details.\n\nNote: Demo guide only — does not provide medical advice.`,
  showCategoryPicker: true,
  timestamp: formatTime(),
});

export const FloatingChatbot: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [WELCOME_MESSAGE()]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<number | null>(null);
  const { addItem, hasItem, totalCount } = useEnquiry();
  const { user } = useAuth();
  const { products } = useCatalog();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isTyping, open]);

  const sendQuery = (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;

    if (typingTimerRef.current) {
      window.clearTimeout(typingTimerRef.current);
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: formatTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const delay = prefersReduced ? 0 : 260;
    typingTimerRef.current = window.setTimeout(() => {
      const reply = buildBotReply(trimmed, products);
      const botMsg: ChatMessage = {
        id: `b-${Date.now() + 1}`,
        sender: 'bot',
        timestamp: formatTime(),
        ...reply,
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, delay);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuery(input);
  };

  const resetChat = () => {
    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    setIsTyping(false);
    setMessages([WELCOME_MESSAGE()]);
  };

  const waHref = `https://wa.me/${COMPANY_INFO.whatsapp.digits}?text=${encodeURIComponent(
    'Hello Mits Nutraceuticals, I would like to enquire about your products.',
  )}`;

  return (
    <>
      {/* Floating Launcher Button anchored at bottom-right */}
      <motion.div
        initial={prefersReduced ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 18, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: prefersReduced ? 0 : 0.5, delay: 0.4, ease: EDITORIAL_EASE }}
        className="fixed right-3 bottom-3 z-40 sm:right-5 sm:bottom-5"
      >
        <motion.button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? 'Close Mits Website Assistant' : 'Open Mits Website Assistant'}
          whileHover={prefersReduced ? undefined : { y: -3, scale: 1.04 }}
          whileTap={prefersReduced ? undefined : { scale: 0.96 }}
          transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
          className="group relative inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#0F3D2E]/35 bg-[#F7F4ED] text-[#0F3D2E] shadow-[0_14px_34px_-10px_rgba(20,32,27,0.34)] backdrop-blur-md transition-colors hover:border-[#0F3D2E] sm:h-[54px] sm:w-[54px]"
        >
          {/* Subtle online pulse ring */}
          {!open && !prefersReduced && (
            <motion.span
              aria-hidden="true"
              animate={{ scale: [1, 1.35, 1], opacity: [0.45, 0, 0.45] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-0 rounded-full border border-[#B8934A]/70 will-change-transform"
            />
          )}

          {open ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <span className="h-full w-full overflow-hidden rounded-full">
              <img
                src="/images/bot-avatar.jpg"
                alt="Mits Website Assistant avatar"
                className="h-full w-full object-cover"
              />
            </span>
          )}

          {!open && (
            <>
              <span
                aria-hidden="true"
                className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-[#F7F4ED] bg-[#0F3D2E]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-[64px] hidden whitespace-nowrap rounded-full border border-[#14201B]/12 bg-[#0F3D2E] px-3.5 py-1.5 text-xs font-medium text-[#F7F4ED] opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 sm:block sm:translate-x-2"
              >
                Ask Mits Assistant · {products.length} Products
              </span>
            </>
          )}
        </motion.button>
      </motion.div>

      {/* Animated Enhanced Chat Drawer */}
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Mits Nutraceuticals Website Assistant"
            initial={
              prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }
            }
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className="fixed right-3 bottom-[70px] z-50 flex max-h-[75svh] w-[calc(100vw-24px)] max-w-[404px] flex-col overflow-hidden rounded-[22px] border border-[#14201B]/14 bg-[#F7F4ED] shadow-[0_24px_60px_-16px_rgba(20,32,27,0.4)] will-change-transform sm:right-5 sm:bottom-[88px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 border-b border-[#F7F4ED]/12 bg-[#0F3D2E] px-4 py-3 text-[#F7F4ED]">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="relative shrink-0">
                  <img
                    src="/images/bot-avatar.jpg"
                    alt=""
                    aria-hidden="true"
                    className="h-9 w-9 rounded-full border border-[#B8934A]/65 object-cover"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-[#0F3D2E] bg-[#25D366]"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate font-serif text-base font-medium leading-tight text-[#F7F4ED]">
                    Mits Website Guide
                  </h2>
                  <p className="truncate text-[11px] text-[#DCE5DC]/85">
                    Demo assistant · Est. 2013
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <Link
                  to="/enquiry"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#F7F4ED]/20 bg-[#F7F4ED]/10 px-2.5 py-1 text-[11px] font-medium text-[#F7F4ED] hover:bg-[#F7F4ED]/20"
                >
                  <ClipboardList className="h-3 w-3 text-[#B8934A]" aria-hidden="true" />
                  <span>{totalCount}</span>
                </Link>
                <button
                  type="button"
                  onClick={resetChat}
                  aria-label="Reset conversation"
                  title="Reset conversation"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#DCE5DC] transition-colors hover:bg-[#F7F4ED]/12 hover:text-[#F7F4ED]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close assistant"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#DCE5DC] transition-colors hover:bg-[#F7F4ED]/12 hover:text-[#F7F4ED]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div
              ref={scrollRef}
              data-lenis-prevent
              className="flex-1 space-y-3.5 overflow-y-auto overscroll-contain bg-[#F7F4ED] p-3.5 sm:p-4"
            >
              {messages.map((msg) => {
                const isBot = msg.sender === 'bot';
                return (
                  <motion.div
                    key={msg.id}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className={`flex flex-col ${isBot ? 'items-start' : 'items-end'}`}
                  >
                    <div
                      className={`max-w-[90%] whitespace-pre-line rounded-[16px] px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px] ${
                        isBot
                          ? 'border border-[#14201B]/10 bg-[#EFEAE0]/80 text-[#14201B]'
                          : 'bg-[#0F3D2E] text-[#F7F4ED]'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {/* Interactive Category Picker inside Chat */}
                    {msg.showCategoryPicker && (
                      <div className="mt-2 flex max-w-[95%] flex-wrap gap-1.5">
                        {PRODUCT_CATEGORIES.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => sendQuery(cat.name)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#0F3D2E]/18 bg-[#DCE5DC]/55 px-2.5 py-1 text-[11px] font-medium text-[#0F3D2E] transition-colors hover:bg-[#0F3D2E] hover:text-[#F7F4ED]"
                          >
                            <span>{cat.name}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Certification Badges inside Chat */}
                    {msg.showCertifications && (
                      <div className="mt-2 grid w-full max-w-[94%] grid-cols-2 gap-1.5">
                        {CERTIFICATIONS.map((cert) => (
                          <div
                            key={cert.code}
                            className="rounded-[12px] border border-[#14201B]/10 bg-[#EFEAE0]/60 px-2.5 py-2"
                          >
                            <p className="font-serif text-xs font-medium text-[#0F3D2E]">
                              {cert.label}
                            </p>
                            <p className="mt-0.5 text-[10px] leading-tight text-[#46544E]">
                              {cert.scope}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Rich Visual Product Mini-Cards inside Chat */}
                    {msg.matchedProducts && msg.matchedProducts.length > 0 && (
                      <div className="mt-2.5 w-full max-w-[95%] space-y-2">
                        {msg.matchedProducts.map((prod) => {
                          const added = hasItem(prod.id);
                          return (
                            <div
                              key={prod.id}
                              className="flex items-center gap-2.5 rounded-[14px] border border-[#14201B]/10 bg-[#F7F4ED] p-2 shadow-[0_6px_18px_-10px_rgba(15,61,46,0.12)]"
                            >
                              <img
                                src={prod.image}
                                alt={prod.imageAlt}
                                className="h-12 w-12 shrink-0 rounded-[10px] border border-[#14201B]/8 object-cover"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate font-serif text-xs font-medium text-[#14201B]">
                                    {prod.name}
                                  </span>
                                  <span className="shrink-0 rounded-full bg-[#EFEAE0] px-1.5 py-0.5 text-[9px] font-medium text-[#0F3D2E]">
                                    ₹{prod.price.toLocaleString('en-IN')}
                                  </span>
                                </div>
                                <p className="mt-0.5 truncate text-[11px] text-[#46544E]">
                                  {prod.descriptor}
                                </p>
                                {prod.clinicalSupervision && (
                                  <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium text-[#0F3D2E]">
                                    <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" />
                                    <span>Use under medical supervision</span>
                                  </p>
                                )}
                              </div>

                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!user) setOpen(false);
                                    addItem(prod);
                                  }}
                                  aria-label={
                                    added
                                      ? `${prod.name} in enquiry list`
                                      : `Add ${prod.name} to enquiry list`
                                  }
                                  className={`inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[10px] font-medium transition-colors ${
                                    added
                                      ? 'bg-[#DCE5DC] text-[#0F3D2E]'
                                      : 'bg-[#0F3D2E] text-[#F7F4ED] hover:bg-[#0A2A20]'
                                  }`}
                                >
                                  {added ? (
                                    <>
                                      <Check className="h-3 w-3" aria-hidden="true" />
                                      <span>Added</span>
                                    </>
                                  ) : (
                                    <>
                                      <Plus className="h-3 w-3" aria-hidden="true" />
                                      <span>Add to Cart</span>
                                    </>
                                  )}
                                </button>
                                <Link
                                  to={`/products/${prod.slug}`}
                                  onClick={() => setOpen(false)}
                                  aria-label={`View ${prod.name}`}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#14201B]/12 text-[#14201B] hover:border-[#0F3D2E]"
                                >
                                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </Link>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {msg.includeWhatsApp && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#0F3D2E]/20 bg-[#DCE5DC]/70 px-3 py-1.5 text-[11px] font-medium text-[#0F3D2E] hover:bg-[#DCE5DC]"
                      >
                        <span>WhatsApp {COMPANY_INFO.whatsapp.display}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}

                    <span className="mt-1 px-1 text-[9px] text-[#46544E]/75">{msg.timestamp}</span>
                  </motion.div>
                );
              })}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="flex items-start">
                  <div className="inline-flex items-center gap-1 rounded-[16px] border border-[#14201B]/10 bg-[#EFEAE0]/80 px-3.5 py-2.5">
                    {[0, 1, 2].map((dot) => (
                      <motion.span
                        key={dot}
                        animate={{ y: [0, -3, 0], opacity: [0.4, 1, 0.4] }}
                        transition={{
                          duration: 0.7,
                          delay: dot * 0.14,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className="h-1.5 w-1.5 rounded-full bg-[#0F3D2E]"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Prompt Chips */}
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-[#14201B]/8 bg-[#EFEAE0]/50 px-3 py-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendQuery(prompt)}
                  className="shrink-0 rounded-full border border-[#14201B]/12 bg-[#F7F4ED] px-2.5 py-1 text-[11px] font-medium text-[#0F3D2E] transition-colors hover:border-[#0F3D2E] hover:bg-[#DCE5DC]/60"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#14201B]/10 bg-[#F7F4ED] p-3"
            >
              <label htmlFor="mits-chat-input" className="sr-only">
                Ask about Mits Nutraceuticals products, certifications, or contact
              </label>
              <input
                id="mits-chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about MITSPRO RENAL, ISO, address..."
                className="flex-1 rounded-full border border-[#14201B]/15 bg-[#EFEAE0]/60 px-4 py-2 text-xs text-[#14201B] placeholder:text-[#46544E]/75 focus:border-[#0F3D2E] focus:outline-none sm:text-sm"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F3D2E] text-[#F7F4ED] transition-colors hover:bg-[#0A2A20]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
};
