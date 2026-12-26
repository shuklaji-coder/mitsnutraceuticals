import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronDown, HelpCircle, PackageSearch } from 'lucide-react';
import { EDITORIAL_EASE, ScrollFadeUp } from '../MotionPrimitives';

interface FaqItem {
  id: string;
  question: string;
  tag: string;
  answer: string;
  actionLabel?: string;
  actionTo?: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'delivery-cod',
    tag: 'Delivery & Payment',
    question: 'Delivery kitne din me hoti hai? Kya Cash on Delivery (COD) available hai?',
    answer:
      'Sabhi confirmed customer orders par Pan-India FREE shipping milti hai. Vasai (W), Palghar facility se 1–2 business days me dispatch hota hai aur location ke hisaab se 3–7 business days me delivery ho jaati hai. Checkout par Cash on Delivery (COD) aur UPI / Online order request dono options available hain.',
    actionLabel: 'Track an Order',
    actionTo: '/track-order',
  },
  {
    id: 'diabetic-renal',
    tag: 'Clinical Nutrition',
    question: 'Diabetic aur Renal patients ke liye kaunse formulations safe aur suitable hain?',
    answer:
      'Diabetes aur blood sugar management guidance ke liye MITSPRO DIABETIC (targeted glycaemic care formulation) aur kidney / renal nutrition support ke liye MITSPRO RENAL banaya gaya hai. Yeh dono clinical formulations hain, isliye patient ki condition ke hisaab se doctor ya clinical dietitian ki supervision me lena sabse safe hota hai.',
    actionLabel: 'View Clinical Formulations',
    actionTo: '/products',
  },
  {
    id: 'prescription',
    tag: 'Ordering Guidance',
    question: 'Kya order karne ke liye doctor prescription zaroori hai, ya directly order kar sakte hain?',
    answer:
      'Aap website se directly apna order book kar sakte hain — alag se prescription upload karna mandatory nahi hai. Halanki Protein, Critical Care, Diabetes, Renal aur Pregnancy range ki formulations medical supervision ke liye design ki gayi hain, isliye dosage ke liye apne doctor ya nutritionist se consult zaroor karein.',
  },
  {
    id: 'gst-bulk',
    tag: 'Hospitals & Pharmacies',
    question: 'Hospital, clinic, ya pharmacy bulk supply ke liye GST bill aur trade quotation milta hai?',
    answer:
      'Haan! Har confirmed customer order ke saath official itemized Invoice PDF (Bill) turant download ke liye milta hai. Hospitals, dietitians, medical stores aur distributors ke bulk institutional orders ke liye GST invoice, WHO-GMP / ISO / FSSAI documents aur special trade rates ke liye hamari Vasai (W) desk se contact kar sakte hain.',
    actionLabel: 'Institutional Enquiry',
    actionTo: '/contact',
  },
  {
    id: 'order-tracking',
    tag: 'Invoices & Tracking',
    question: 'Order place karne ke baad apna Bill PDF aur delivery status bina login ke kaise check karein?',
    answer:
      'Order confirm hote hi aapko ek Invoice Number (e.g. MITS-20261226-1234) aur PDF Bill milta hai. Aap bina login kiye hamare Track Order page par Invoice Number aur Phone Number daal kar live order status check kar sakte hain.',
    actionLabel: 'Open Track Order',
    actionTo: '/track-order',
  },
];

export const FaqSection: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="border-t border-[#14201B]/10 bg-[#F7F4ED] py-20 sm:py-24 lg:py-[112px]"
    >
      <div className="mx-auto max-w-[1100px] px-5 sm:px-8">
        <ScrollFadeUp className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Frequently Asked Questions</span>
            </span>
            <h2
              id="faq-heading"
              className="mt-2.5 font-serif text-3xl font-normal tracking-tight text-[#14201B] sm:text-4xl lg:text-[42px]"
            >
              Common questions from patients &amp; doctors
            </h2>
          </div>

          <Link
            to="/track-order"
            className="inline-flex items-center gap-2 self-start rounded-full border border-[#0F3D2E]/20 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F3D2E] shadow-xs transition-colors hover:border-[#0F3D2E] hover:bg-[#DCE5DC]/45 sm:self-auto"
          >
            <PackageSearch className="h-3.5 w-3.5 text-[#B8934A]" aria-hidden="true" />
            <span>Track Order</span>
          </Link>
        </ScrollFadeUp>

        <div className="mt-10 space-y-3.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openId === item.id;
            return (
              <ScrollFadeUp key={item.id} index={idx * 0.4} yOffset={16}>
                <div
                  className={`overflow-hidden rounded-[20px] border transition-colors duration-300 ${
                    isOpen
                      ? 'border-[#0F3D2E]/30 bg-white shadow-[0_14px_34px_-18px_rgba(15,61,46,0.18)]'
                      : 'border-[#14201B]/10 bg-white/80 hover:border-[#0F3D2E]/20 hover:bg-white'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                  >
                    <div className="min-w-0">
                      <span className="inline-block rounded-full bg-[#DCE5DC]/70 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#0F3D2E]">
                        {item.tag}
                      </span>
                      <h3 className="mt-1.5 font-serif text-base font-medium text-[#14201B] sm:text-lg">
                        {item.question}
                      </h3>
                    </div>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: prefersReduced ? 0 : 0.24, ease: EDITORIAL_EASE }}
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isOpen
                          ? 'border-[#0F3D2E] bg-[#0F3D2E] text-[#F7F4ED]'
                          : 'border-[#14201B]/12 bg-[#F7F4ED] text-[#0F3D2E]'
                      }`}
                    >
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="faq-content"
                        initial={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: prefersReduced ? 0 : 0.28, ease: EDITORIAL_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-[#14201B]/8 px-5 pt-3 pb-5 text-sm leading-relaxed text-[#46544E] sm:px-6">
                          <p>{item.answer}</p>
                          {item.actionLabel && item.actionTo && (
                            <Link
                              to={item.actionTo}
                              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F3D2E] hover:underline"
                            >
                              <span>{item.actionLabel}</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </ScrollFadeUp>
            );
          })}
        </div>
      </div>
    </section>
  );
};
