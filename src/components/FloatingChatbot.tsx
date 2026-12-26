import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  X,
  Send,
  Plus,
  Minus,
  ExternalLink,
  RotateCcw,
  ShoppingCart,
  ShieldCheck,
  ArrowUpRight,
  Heart,
  Mic,
  MicOff,
  Maximize2,
  Minimize2,
  PhoneCall,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import {
  CERTIFICATIONS,
  COMPANY_INFO,
  QUALITY_STEPS,
  Product,
  ProductCategory,
} from '../data/mitsData';
import { useAuth } from '../context/AuthContext';
import { EnquirySubmission, useCatalog } from '../context/CatalogContext';
import { EnquiryItem, useEnquiry } from '../context/EnquiryContext';
import { useWishlist } from '../context/WishlistContext';
import { EDITORIAL_EASE } from './MotionPrimitives';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  matchedProducts?: Product[];
  comparePair?: [Product, Product];
  showCategoryPicker?: boolean;
  showCertifications?: boolean;
  showCallbackForm?: boolean;
  showCartSummary?: boolean;
  includeWhatsApp?: boolean;
  followUps?: string[];
  timestamp: string;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

const CHAT_STORAGE_KEY = 'mits_advanced_chat_v2';

const QUICK_PROMPTS = [
  'Under ₹600 products',
  'My Cart',
  'Track my order',
  'Protein & recovery',
  'Compare 2.0 vs HP',
  'Delivery & COD',
  'Request callback',
];

function formatTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

interface ReplyContext {
  products: Product[];
  categories: ProductCategory[];
  cartItems: EnquiryItem[];
  cartSubtotal: number;
  cartCount: number;
  wishlistProducts: Product[];
  userOrders: EnquirySubmission[];
}

function findMatchingProducts(q: string, catalogProducts: Product[]): Product[] {
  return catalogProducts.filter((p) => {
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
      ((q.includes('calcium') || q.includes('bone') || q.includes('haddi') || q.includes('joint')) &&
        p.id === 'mytsocal') ||
      ((q.includes('iron') || q.includes('blood') || q.includes('folic') || q.includes('khoon') || q.includes('hb')) &&
        p.id === 'mytsofer-xt') ||
      ((q.includes('dextrin') || q.includes('fiber') || q.includes('fibre') || q.includes('kabz') || q.includes('pet')) &&
        p.id === 'mitspro-fibre') ||
      ((q.includes('saffron') || q.includes('cookie') || q.includes('sugar') || q.includes('madhumeh')) &&
        p.id === 'mitspro-diabetic') ||
      ((q.includes('weight') || q.includes('low cal') || q.includes('fat')) && p.id === 'mitspro-lc') ||
      ((q.includes('immunity') || q.includes('vitamin') || q.includes('energy') || q.includes('thakan')) &&
        (p.id === 'sorovit' || p.id === 'plamopro-d'))
    );
  });
}

function buildBotReply(
  rawQuery: string,
  ctx: ReplyContext,
): Omit<ChatMessage, 'id' | 'sender' | 'timestamp'> {
  const q = rawQuery.trim().toLowerCase();
  const {
    products: catalogProducts,
    categories: catalogCategories,
    cartItems,
    cartSubtotal,
    cartCount,
    wishlistProducts,
    userOrders,
  } = ctx;

  // 1. Medical advice guard
  if (
    /\b(dose|dosage|prescription|cure|treat|medical advice|side effect|safe for me|kitna lena|kaise lena|khana hai)\b/.test(
      q,
    )
  ) {
    return {
      text:
        'I cannot provide medical diagnoses or dosage prescriptions. Clinical formulations (Protein, Critical Care, Diabetes, Renal, and Pregnancy) carry the guidance: "Use under medical supervision". Please consult your doctor or clinical dietitian.',
      includeWhatsApp: true,
      followUps: ['Request callback', 'Show certifications', 'Browse by category'],
    };
  }

  // 2. Callback / Lead capture inside chat
  if (/\b(callback|call me|call back|talk to|executive|representative|baat karni)\b/.test(q)) {
    return {
      text: 'Sure! Drop your name and mobile number below and the Mits Nutraceuticals team will call you back:',
      showCallbackForm: true,
    };
  }

  // 3. Cart summary inside chat
  if (/\b(my cart|cart|bag|checkout|subtotal|total)\b/.test(q)) {
    if (cartItems.length === 0) {
      return {
        text: 'Your cart is currently empty. Tell me your health need or budget (like "Under ₹600" or "Protein") and I can help you add products!',
        matchedProducts: catalogProducts.filter((p) => p.featured).slice(0, 3),
        followUps: ['Under ₹600 products', 'My wishlist', 'Browse by category'],
      };
    }
    return {
      text: `You have ${cartCount} unit${cartCount > 1 ? 's' : ''} in your Cart (Subtotal: ₹${cartSubtotal.toLocaleString(
        'en-IN',
      )} · FREE Pan-India delivery):`,
      showCartSummary: true,
      followUps: ['Delivery & COD', 'Browse more products'],
    };
  }

  // 4. Wishlist summary inside chat
  if (/\b(wishlist|saved|favourite|favorite|pasand)\b/.test(q)) {
    if (wishlistProducts.length === 0) {
      return {
        text: 'Your wishlist is empty right now. Tap the heart icon on any product card to save it for later!',
        matchedProducts: catalogProducts.filter((p) => p.featured).slice(0, 3),
        followUps: ['Under ₹600 products', 'Browse by category'],
      };
    }
    return {
      text: `Here are the ${wishlistProducts.length} saved item${
        wishlistProducts.length > 1 ? 's' : ''
      } in your Wishlist:`,
      matchedProducts: wishlistProducts.slice(0, 6),
      followUps: ['My Cart', 'Compare 2.0 vs HP'],
    };
  }

  // 5. Order tracking inside chat
  if (/\b(track|my order|orders|order status|status|bill|invoice)\b/.test(q)) {
    if (userOrders.length === 0) {
      return {
        text: 'No placed orders found for your current session yet. Once you place an order from the Cart, you can track it and download your branded PDF bill anytime on My Orders.',
        followUps: ['My Cart', 'Delivery & COD', 'Under ₹600 products'],
      };
    }
    const latest = userOrders[0];
    return {
      text: `Latest Order Status:\n• ${latest.role} (${new Date(latest.createdAt).toLocaleDateString()})\n• Status: ${latest.status.toUpperCase()}\n• ${latest.notes || ''}\n\nVisit "My Orders" from your profile menu to download the PDF invoice.`,
      followUps: ['My Cart', 'Request callback'],
      includeWhatsApp: true,
    };
  }

  // 6. Product comparison mode ("compare X vs Y")
  if (/\b(compare|vs|versus|difference|better)\b/.test(q)) {
    const hits = findMatchingProducts(q, catalogProducts);
    if (hits.length >= 2) {
      return {
        text: `Here is a quick side-by-side comparison between ${hits[0].name} and ${hits[1].name}:`,
        comparePair: [hits[0], hits[1]],
        followUps: ['My Cart', 'Under ₹600 products'],
      };
    }
    const defaultPair = catalogProducts.filter((p) => p.categoryId === 'protein').slice(0, 2);
    if (defaultPair.length === 2) {
      return {
        text: `Here is a side-by-side comparison of our popular protein formulations (${defaultPair[0].name} vs ${defaultPair[1].name}). You can also type "compare <product 1> vs <product 2>":`,
        comparePair: [defaultPair[0], defaultPair[1]],
        followUps: ['Compare Peptide vs G', 'Browse by category'],
      };
    }
  }

  // 7. Budget / Price range filter ("under 600", "below 700", "cheapest")
  const budgetMatch = q.match(/(?:under|below|less than|within|ke andar|se kam)\s*(?:rs\.?|₹)?\s*(\d{2,4})/);
  if (budgetMatch) {
    const cap = Number(budgetMatch[1]);
    const affordable = catalogProducts
      .filter((p) => p.price <= cap)
      .sort((a, b) => a.price - b.price);
    if (affordable.length === 0) {
      return {
        text: `No products found under ₹${cap}. Our formulations start from ₹${Math.min(
          ...catalogProducts.map((p) => p.price),
        ).toLocaleString('en-IN')}.`,
        matchedProducts: [...catalogProducts].sort((a, b) => a.price - b.price).slice(0, 4),
      };
    }
    return {
      text: `Found ${affordable.length} formulation${
        affordable.length > 1 ? 's' : ''
      } priced at or under ₹${cap.toLocaleString('en-IN')}:`,
      matchedProducts: affordable.slice(0, 6),
      followUps: ['My Cart', 'Delivery & COD'],
    };
  }

  if (/\b(cheapest|sabse sasta|lowest price|budget)\b/.test(q)) {
    const sorted = [...catalogProducts].sort((a, b) => a.price - b.price).slice(0, 4);
    return {
      text: 'Here are our most affordable formulations sorted by price:',
      matchedProducts: sorted,
      followUps: ['Under ₹500 products', 'My Cart'],
    };
  }

  // 8. Delivery, Shipping, COD & Payment
  if (/\b(delivery|shipping|cod|cash on delivery|upi|payment|dispatch|return|refund)\b/.test(q)) {
    return {
      text: `Delivery & Payment Info:\n• Shipping: FREE all over India (dispatched within 1–2 business days from Vasai (W), delivered in 3–7 days)\n• Payment: Cash on Delivery (COD) & UPI / Online options\n• Bill: Instant branded PDF invoice after placing order`,
      includeWhatsApp: true,
      followUps: ['My Cart', 'Track my order', 'Request callback'],
    };
  }

  // 9. Category picker request
  if (/browse by category|categories|category/.test(q)) {
    return {
      text: `Choose any of our ${catalogCategories.length} nutrition categories below:`,
      showCategoryPicker: true,
    };
  }

  // 10. Specific product match
  const matchedProducts = findMatchingProducts(q, catalogProducts);
  if (matchedProducts.length > 0 && matchedProducts.length <= 6) {
    return {
      text: `Found ${matchedProducts.length} matching formulation${
        matchedProducts.length > 1 ? 's' : ''
      }. You can add directly to Cart, save to Wishlist, or open full details:`,
      matchedProducts,
      followUps: ['My Cart', 'Delivery & COD', 'Compare 2.0 vs HP'],
    };
  }

  // 11. Category queries (dynamic + Hinglish synonyms)
  const matchedCats = catalogCategories.filter(
    (c) =>
      q.includes(c.name.toLowerCase()) ||
      q.includes(c.id.replace('-', ' ')) ||
      (c.id === 'protein' && /\b(kamzori|taqat|strength|muscle|recovery|gym|protein)\b/.test(q)) ||
      (c.id === 'renal' && /\b(kidney|renal|dialysis)\b/.test(q)) ||
      (c.id === 'diabetes' && /\b(sugar|diabetes|diabetic|glycaemic|madhumeh)\b/.test(q)) ||
      (c.id === 'pregnancy' && /\b(pregnant|pregnancy|maternal|mom|mother|maa|garbh)\b/.test(q)) ||
      (c.id === 'critical-care' && /\b(icu|critical|surgery|tube|enteral)\b/.test(q)) ||
      (c.id === 'bones-blood' && /\b(bone|bones|blood|calcium|iron|haddi|khoon)\b/.test(q)) ||
      (c.id === 'daily-wellness' && /\b(wellness|daily|immunity|energy|multivitamin)\b/.test(q)),
  );

  if (matchedCats.length > 0) {
    const catProducts = catalogProducts.filter((p) =>
      matchedCats.some((c) => c.id === p.categoryId),
    );
    return {
      text: `Showing ${catProducts.length} formulation${
        catProducts.length > 1 ? 's' : ''
      } under ${matchedCats.map((c) => c.name).join(' & ')}:`,
      matchedProducts: catProducts,
      showCategoryPicker: true,
      followUps: ['Under ₹600 products', 'My Cart'],
    };
  }

  // 12. General price / buy query
  if (/\b(price|cost|mrp|rate|buy|order|discount|kitne ka|kimat|bhao)\b/.test(q)) {
    return {
      text:
        'All products display live pricing and MRP savings. Pick a product below to add to Cart, or ask "Under ₹600" to filter by budget:',
      matchedProducts: catalogProducts.filter((p) => p.featured).slice(0, 4),
      includeWhatsApp: true,
      followUps: ['Under ₹600 products', 'Cheapest products', 'My Cart'],
    };
  }

  // 13. All products overview
  if (/\b(all|product|products|range|catalog|catalogue|list|mitspro|kya kya)\b/.test(q)) {
    return {
      text: `Mits Nutraceuticals offers ${catalogProducts.length} clinical & daily nutrition formulations across ${catalogCategories.length} categories. Pick a category or tap a formulation:`,
      showCategoryPicker: true,
      matchedProducts: catalogProducts.filter((p) => p.featured).slice(0, 4),
    };
  }

  // 14. Certifications & Quality
  if (/\b(cert|iso|gmp|haccp|fssai|halal|quality|lab|research|sourcing|manufacturing)\b/.test(q)) {
    const steps = QUALITY_STEPS.map((s) => `${s.stepNumber} ${s.title}`).join(' → ');
    return {
      text: `Quality Architecture: ${steps}.\n\nAll formulations adhere to WHO-GMP, ISO 22000:2018, ISO 9001:2015, HACCP, FSSAI, and HALAL standards.`,
      showCertifications: true,
      followUps: ['About Mits (2013)', 'Browse by category'],
    };
  }

  // 15. Contact, Address, Hours, WhatsApp
  if (
    /\b(contact|address|location|vasai|palghar|phone|call|email|time|hours|whatsapp|office|kaha|number)\b/.test(
      q,
    )
  ) {
    return {
      text: `Registered Office:\n${COMPANY_INFO.address.full}\n\n• Phone: ${COMPANY_INFO.phones.join(' / ')}\n• WhatsApp: ${COMPANY_INFO.whatsapp.display}\n• Email: ${COMPANY_INFO.email}\n• Hours: ${COMPANY_INFO.hours}`,
      includeWhatsApp: true,
      followUps: ['Request callback', 'Delivery & COD'],
    };
  }

  // 16. About / Story / 2013
  if (/\b(about|company|story|founded|2013|history|who|mits|audience|doctor|hospital)\b/.test(q)) {
    return {
      text: `${COMPANY_INFO.name}, Vasai (W) — founded in ${COMPANY_INFO.foundedYear}. Focus: ${COMPANY_INFO.positioning} for doctors, dietitians, hospitals, patients, and families.`,
      showCertifications: true,
      followUps: ['Browse by category', 'Contact details'],
    };
  }

  // 17. Greeting
  if (/^(hi|hello|hey|namaste|hii|hola|good morning|good evening)\b/.test(q)) {
    return {
      text: `Namaste! Welcome to ${COMPANY_INFO.shortName}. Ask me about any formulation, filter by price (e.g., "under ₹600"), compare products, check your cart, or request a callback!`,
      showCategoryPicker: true,
      followUps: ['Under ₹600 products', 'Compare 2.0 vs HP', 'My Cart'],
    };
  }

  // 18. Smart fallback
  return {
    text: `I can help you find formulations by health goal, filter by price (like "under ₹600"), compare products ("compare 2.0 vs hp"), check your cart/orders, or schedule a callback.\n\nPick a category or try a suggestion below:`,
    showCategoryPicker: true,
    followUps: ['Under ₹600 products', 'Compare 2.0 vs HP', 'Request callback'],
  };
}

const WELCOME_MESSAGE = (): ChatMessage => ({
  id: 'welcome',
  sender: 'bot',
  text: `Welcome to ${COMPANY_INFO.name} (Est. 2013). Ask me about formulations, filter by budget ("under ₹600"), compare products, track orders, or request a callback.\n\nNote: Informational guide only — does not provide medical advice.`,
  showCategoryPicker: true,
  timestamp: formatTime(),
});

export const FloatingChatbot: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);

  // In-chat callback mini-form state
  const [cbName, setCbName] = useState('');
  const [cbPhone, setCbPhone] = useState('');
  const [cbSent, setCbSent] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = window.sessionStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return [WELCOME_MESSAGE()];
  });

  const scrollRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const { items: cartItems, addItem, updateQuantity, getQuantity, totalCount, subtotal } =
    useEnquiry();
  const { user } = useAuth();
  const { products, categories, enquiries, submitEnquiry } = useCatalog();
  const { wishlistProducts, isWishlisted, toggleWishlist } = useWishlist();

  const userOrders = React.useMemo(() => {
    if (!user) return [];
    const emailLower = user.email?.toLowerCase();
    return enquiries.filter(
      (e) =>
        e.userId === user.uid ||
        (emailLower &&
          (e.userEmail?.toLowerCase() === emailLower ||
            e.contact.toLowerCase().includes(emailLower))),
    );
  }, [enquiries, user]);

  const speechSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-25)));
    } catch {
      // Ignore quota errors
    }
  }, [messages]);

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
      recognitionRef.current?.stop();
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

    const delay = prefersReduced ? 0 : 240;
    typingTimerRef.current = window.setTimeout(() => {
      const reply = buildBotReply(trimmed, {
        products,
        categories,
        cartItems,
        cartSubtotal: subtotal,
        cartCount: totalCount,
        wishlistProducts,
        userOrders,
      });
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

  const handleVoiceToggle = () => {
    if (!speechSupported) return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const SpeechCtor = (
      window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      }
    ).SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => SpeechRecognitionLike;
        }
      ).webkitSpeechRecognition;
    if (!SpeechCtor) return;

    const recognition = new SpeechCtor();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript;
      if (spoken) {
        sendQuery(spoken);
      }
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const handleCallbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cbName.trim() || !cbPhone.trim()) return;
    await submitEnquiry({
      source: 'healthcare-form',
      role: 'Chatbot Callback Request',
      name: cbName.trim(),
      organisation: 'Requested via Mits Assistant',
      contact: cbPhone.trim(),
      notes: 'Customer requested a callback from the website chatbot.',
      userId: user?.uid,
      userEmail: user?.email ?? undefined,
    });
    setCbSent(true);
    setCbName('');
    setCbPhone('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuery(input);
  };

  const resetChat = () => {
    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    setIsTyping(false);
    setCbSent(false);
    const fresh = [WELCOME_MESSAGE()];
    setMessages(fresh);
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
                Smart Mits Assistant · {products.length} Products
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
            aria-label="Mits Nutraceuticals Smart Assistant"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className={`fixed right-3 bottom-[70px] z-50 flex max-h-[78svh] w-[calc(100vw-24px)] flex-col overflow-hidden rounded-[22px] border border-[#14201B]/14 bg-[#F7F4ED] shadow-[0_24px_60px_-16px_rgba(20,32,27,0.4)] will-change-transform transition-[max-width] duration-200 sm:right-5 sm:bottom-[88px] ${
              expanded ? 'max-w-[540px]' : 'max-w-[412px]'
            }`}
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
                  <div className="flex items-center gap-1.5">
                    <h2 className="truncate font-serif text-base font-medium leading-tight text-[#F7F4ED]">
                      Mits Smart Guide
                    </h2>
                    <Sparkles className="h-3 w-3 shrink-0 text-[#B8934A]" />
                  </div>
                  <p className="truncate text-[11px] text-[#DCE5DC]/85">
                    Price filter · Compare · Cart &amp; Orders
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <Link
                  to="/enquiry"
                  onClick={() => setOpen(false)}
                  aria-label="Open Cart"
                  className="inline-flex items-center gap-1 rounded-full border border-[#F7F4ED]/20 bg-[#F7F4ED]/10 px-2.5 py-1 text-[11px] font-medium text-[#F7F4ED] hover:bg-[#F7F4ED]/20"
                >
                  <ShoppingCart className="h-3 w-3 text-[#B8934A]" aria-hidden="true" />
                  <span>{totalCount}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  aria-label={expanded ? 'Compact chat width' : 'Expand chat width'}
                  title={expanded ? 'Compact' : 'Expand'}
                  className="hidden h-7 w-7 items-center justify-center rounded-full text-[#DCE5DC] transition-colors hover:bg-[#F7F4ED]/12 hover:text-[#F7F4ED] sm:inline-flex"
                >
                  {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                </button>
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
              {messages.map((msg, msgIdx) => {
                const isBot = msg.sender === 'bot';
                const isLatestBot = isBot && msgIdx === messages.length - 1;
                return (
                  <motion.div
                    key={msg.id}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className={`flex flex-col ${isBot ? 'items-start' : 'items-end'}`}
                  >
                    <div
                      className={`max-w-[92%] whitespace-pre-line rounded-[16px] px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px] ${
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
                        {categories.map((cat) => (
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

                    {/* Live Cart Summary Card inside Chat */}
                    {msg.showCartSummary && cartItems.length > 0 && (
                      <div className="mt-2 w-full max-w-[95%] rounded-[16px] border border-[#0F3D2E]/15 bg-white p-3 shadow-xs">
                        <div className="divide-y divide-[#14201B]/8">
                          {cartItems.map(({ product, quantity }) => (
                            <div
                              key={product.id}
                              className="flex items-center justify-between gap-2 py-2 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="truncate font-serif font-medium text-[#14201B]">
                                  {product.name}
                                </p>
                                <p className="text-[10px] text-[#46544E]">
                                  {quantity} × ₹{product.price.toLocaleString('en-IN')}
                                </p>
                              </div>
                              <span className="font-semibold text-[#0F3D2E]">
                                ₹{(product.price * quantity).toLocaleString('en-IN')}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="mt-2 flex items-center justify-between border-t border-[#14201B]/10 pt-2.5">
                          <span className="text-xs font-semibold text-[#14201B]">
                            Total: ₹{subtotal.toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              navigate('/enquiry');
                            }}
                            className="rounded-full bg-[#0F3D2E] px-3.5 py-1.5 text-[11px] font-semibold text-[#F7F4ED] hover:bg-[#0A2A20]"
                          >
                            Checkout →
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Side-by-Side Comparison Card inside Chat */}
                    {msg.comparePair && (
                      <div className="mt-2 w-full max-w-[96%] overflow-hidden rounded-[16px] border border-[#14201B]/12 bg-white text-[11px] shadow-xs">
                        <div className="grid grid-cols-3 border-b border-[#14201B]/10 bg-[#0F3D2E] px-3 py-2 font-semibold text-[#F7F4ED]">
                          <span>Feature</span>
                          <span className="truncate">{msg.comparePair[0].name}</span>
                          <span className="truncate">{msg.comparePair[1].name}</span>
                        </div>
                        {[
                          ['Price', `₹${msg.comparePair[0].price}`, `₹${msg.comparePair[1].price}`],
                          ['Pack', msg.comparePair[0].packSize, msg.comparePair[1].packSize],
                          ['Format', msg.comparePair[0].format, msg.comparePair[1].format],
                          ['Flavour', msg.comparePair[0].flavourOrVariant, msg.comparePair[1].flavourOrVariant],
                          ['Focus', msg.comparePair[0].compositionSummary, msg.comparePair[1].compositionSummary],
                        ].map(([label, v1, v2]) => (
                          <div
                            key={label}
                            className="grid grid-cols-3 gap-2 border-b border-[#14201B]/8 px-3 py-2 last:border-b-0"
                          >
                            <span className="font-semibold text-[#46544E]">{label}</span>
                            <span className="text-[#14201B]">{v1}</span>
                            <span className="text-[#14201B]">{v2}</span>
                          </div>
                        ))}
                        <div className="grid grid-cols-2 gap-2 bg-[#F7F4ED] p-2.5">
                          {msg.comparePair.map((cp) => (
                            <button
                              key={cp.id}
                              type="button"
                              onClick={() => {
                                if (!user) setOpen(false);
                                addItem(cp);
                              }}
                              className="rounded-full bg-[#0F3D2E] px-2.5 py-1.5 text-[10px] font-semibold text-[#F7F4ED] hover:bg-[#0A2A20]"
                            >
                              + Add {cp.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* In-Chat Callback Request Form */}
                    {msg.showCallbackForm && (
                      <div className="mt-2 w-full max-w-[94%] rounded-[16px] border border-[#0F3D2E]/18 bg-white p-3.5 shadow-xs">
                        {cbSent ? (
                          <div className="flex items-center gap-2 text-xs font-medium text-[#0F3D2E]">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>Callback request received! Our team will reach out shortly.</span>
                          </div>
                        ) : (
                          <form onSubmit={handleCallbackSubmit} className="space-y-2.5">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F3D2E]">
                              <PhoneCall className="h-3.5 w-3.5 text-[#B8934A]" />
                              <span>Quick Callback Request</span>
                            </div>
                            <input
                              type="text"
                              required
                              value={cbName}
                              onChange={(e) => setCbName(e.target.value)}
                              placeholder="Your Name *"
                              className="w-full rounded-xl border border-[#14201B]/15 bg-[#F7F4ED] px-3 py-2 text-xs focus:border-[#0F3D2E] focus:outline-none"
                            />
                            <input
                              type="tel"
                              required
                              value={cbPhone}
                              onChange={(e) => setCbPhone(e.target.value)}
                              placeholder="Mobile Number *"
                              className="w-full rounded-xl border border-[#14201B]/15 bg-[#F7F4ED] px-3 py-2 text-xs focus:border-[#0F3D2E] focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="w-full rounded-full bg-[#0F3D2E] py-2 text-xs font-semibold text-[#F7F4ED] hover:bg-[#0A2A20]"
                            >
                              Request Callback
                            </button>
                          </form>
                        )}
                      </div>
                    )}

                    {/* Rich Visual Product Mini-Cards inside Chat */}
                    {msg.matchedProducts && msg.matchedProducts.length > 0 && (
                      <div className="mt-2.5 w-full max-w-[96%] space-y-2">
                        {msg.matchedProducts.map((prod) => {
                          const qty = getQuantity(prod.id);
                          const wishlisted = isWishlisted(prod.id);
                          return (
                            <div
                              key={prod.id}
                              className="flex items-center gap-2.5 rounded-[14px] border border-[#14201B]/10 bg-white p-2 shadow-[0_6px_18px_-10px_rgba(15,61,46,0.12)]"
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
                                  <span className="shrink-0 rounded-full bg-[#EFEAE0] px-1.5 py-0.5 text-[10px] font-semibold text-[#0F3D2E]">
                                    ₹{prod.price.toLocaleString('en-IN')}
                                  </span>
                                </div>
                                <p className="mt-0.5 truncate text-[11px] text-[#46544E]">
                                  {prod.packSize} · {prod.descriptor}
                                </p>
                                {prod.clinicalSupervision && (
                                  <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium text-[#0F3D2E]">
                                    <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" />
                                    <span>Medical supervision</span>
                                  </p>
                                )}
                              </div>

                              <div className="flex shrink-0 items-center gap-1">
                                {qty === 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (!user) setOpen(false);
                                      addItem(prod);
                                    }}
                                    aria-label={`Add ${prod.name} to cart`}
                                    className="inline-flex h-7 items-center gap-1 rounded-full bg-[#0F3D2E] px-2.5 text-[10px] font-medium text-[#F7F4ED] transition-colors hover:bg-[#0A2A20]"
                                  >
                                    <Plus className="h-3 w-3" aria-hidden="true" />
                                    <span>Add</span>
                                  </button>
                                ) : (
                                  <div className="inline-flex h-7 items-center gap-1 rounded-full border border-[#0F3D2E]/20 bg-[#DCE5DC]/65 px-1.5">
                                    <button
                                      type="button"
                                      onClick={() => updateQuantity(prod.id, -1)}
                                      aria-label={`Decrease ${prod.name}`}
                                      className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white text-[#0F3D2E]"
                                    >
                                      <Minus className="h-2.5 w-2.5" />
                                    </button>
                                    <span className="text-[10px] font-semibold text-[#0F3D2E]">
                                      {qty}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => updateQuantity(prod.id, 1)}
                                      aria-label={`Increase ${prod.name}`}
                                      className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white text-[#0F3D2E]"
                                    >
                                      <Plus className="h-2.5 w-2.5" />
                                    </button>
                                  </div>
                                )}

                                <button
                                  type="button"
                                  onClick={() => toggleWishlist(prod)}
                                  aria-label={
                                    wishlisted
                                      ? `Remove ${prod.name} from wishlist`
                                      : `Save ${prod.name} to wishlist`
                                  }
                                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full border ${
                                    wishlisted
                                      ? 'border-red-200 bg-red-50 text-red-500'
                                      : 'border-[#14201B]/12 text-[#46544E] hover:text-red-500'
                                  }`}
                                >
                                  <Heart className={`h-3 w-3 ${wishlisted ? 'fill-current' : ''}`} />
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

                    {/* Context-aware Follow-up Chips on latest bot message */}
                    {isLatestBot && msg.followUps && msg.followUps.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {msg.followUps.map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => sendQuery(f)}
                            className="rounded-full border border-[#B8934A]/45 bg-[#B8934A]/12 px-2.5 py-1 text-[10px] font-semibold text-[#7A5C22] hover:bg-[#B8934A]/25"
                          >
                            {f}
                          </button>
                        ))}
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

            {/* Input Form with Voice Mic */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#14201B]/10 bg-[#F7F4ED] p-3"
            >
              <label htmlFor="mits-chat-input" className="sr-only">
                Ask about products, prices under 600, compare items, or track orders
              </label>
              <input
                id="mits-chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isListening ? 'Listening... speak now' : 'Ask: under 600, compare 2.0 vs HP...'}
                className="min-w-0 flex-1 rounded-full border border-[#14201B]/15 bg-[#EFEAE0]/60 px-4 py-2 text-xs text-[#14201B] placeholder:text-[#46544E]/75 focus:border-[#0F3D2E] focus:outline-none sm:text-sm"
              />
              {speechSupported && (
                <button
                  type="button"
                  onClick={handleVoiceToggle}
                  aria-label={isListening ? 'Stop voice input' : 'Speak your question'}
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isListening
                      ? 'border-red-300 bg-red-50 text-red-600'
                      : 'border-[#14201B]/15 bg-white text-[#0F3D2E] hover:border-[#0F3D2E]'
                  }`}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
              )}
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
