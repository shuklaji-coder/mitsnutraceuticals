import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowUpRight,
  Truck,
  Headset,
  CreditCard,
  PackageCheck,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useCatalog } from '../context/CatalogContext';
import { CERTIFICATIONS, COMPANY_INFO } from '../data/mitsData';
import { EDITORIAL_EASE } from './MotionPrimitives';

const SERVICE_PILLARS = [
  {
    title: 'Free Shipping',
    subtitle: 'All over India',
    Icon: Truck,
  },
  {
    title: 'Support',
    subtitle: 'We care our customers',
    Icon: Headset,
  },
  {
    title: 'Online Payment',
    subtitle: 'Multiple options available',
    Icon: CreditCard,
  },
  {
    title: 'Fast Delivery',
    subtitle: "It's our priority",
    Icon: PackageCheck,
  },
];

const SOCIAL_LINKS = [
  {
    id: 'facebook',
    name: 'Facebook',
    bgClass: 'bg-[#3b5998]',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 4v2.2H8v3h2.5V21h3z" />
      </svg>
    ),
  },
  {
    id: 'x',
    name: 'X',
    bgClass: 'bg-[#000000] border border-[#F7F4ED]/20',
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    id: 'instagram',
    name: 'Instagram',
    bgClass: 'bg-[#8a5a44]',
    svg: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 fill-none stroke-current"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect width="18" height="18" x="3" y="3" rx="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    id: 'youtube',
    name: 'YouTube',
    bgClass: 'bg-[#c4302b]',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.2V8.8L15.6 12 10 15.2z" />
      </svg>
    ),
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    bgClass: 'bg-[#0077b5]',
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
        <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.38 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
      </svg>
    ),
  },
];

export const Footer: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [socialNotice, setSocialNotice] = useState<string | null>(null);
  const { categories } = useCatalog();

  return (
    <footer className="border-t border-[#14201B]/10 bg-[#14201B] text-[#F7F4ED]">
      {/* 4-Column Service & Logistics Trust Strip */}
      <div className="border-b border-[#F7F4ED]/12 bg-[#0F3D2E]/55">
        <div className="mx-auto max-w-[1280px] px-5 py-7 sm:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#F7F4ED]/14">
            {SERVICE_PILLARS.map((pillar, idx) => {
              const Icon = pillar.Icon;
              return (
                <motion.div
                  key={pillar.title}
                  initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{
                    duration: prefersReduced ? 0 : 0.45,
                    delay: prefersReduced ? 0 : idx * 0.07,
                    ease: EDITORIAL_EASE,
                  }}
                  className="flex items-center gap-4 lg:px-6 lg:first:pl-0 lg:last:pr-0"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] border border-[#B8934A]/45 bg-[#0A2A20]/70 text-[#B8934A]">
                    <Icon className="h-6 w-6 stroke-[1.6]" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-serif text-base font-medium text-[#F7F4ED]">
                      {pillar.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#DCE5DC]/85">{pillar.subtitle}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Column 1: Brand, Certifications & Follow Us */}
          <div className="lg:col-span-4">
            <BrandMark inverted />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#DCE5DC]/85">
              {COMPANY_INFO.positioning}. Serving doctors, dietitians, hospitals, patients, and
              caregivers from Vasai (W) since {COMPANY_INFO.foundedYear}.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {CERTIFICATIONS.map((cert) => (
                <span
                  key={cert.code}
                  className="rounded-full border border-[#F7F4ED]/15 bg-[#F7F4ED]/5 px-3 py-1 text-[11px] font-medium tracking-wide text-[#DCE5DC]"
                >
                  {cert.label}
                </span>
              ))}
            </div>

            {/* Follow Us Social Links */}
            <div className="mt-7 border-t border-[#F7F4ED]/12 pt-5">
              <p className="font-serif text-sm font-medium text-[#F7F4ED]">Follow us on:</p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                {SOCIAL_LINKS.map((item) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setSocialNotice(
                        `${item.name} profile link — to be provided by Mits Nutraceuticals.`,
                      )
                    }
                    aria-label={`Mits Nutraceuticals on ${item.name} (link to be provided)`}
                    whileHover={prefersReduced ? undefined : { y: -3, scale: 1.08 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.95 }}
                    transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-white shadow-sm ${item.bgClass}`}
                  >
                    {item.svg}
                  </motion.button>
                ))}
              </div>
              {socialNotice && (
                <p role="status" className="mt-2 text-[11px] text-[#DCE5DC]/85">
                  {socialNotice}
                </p>
              )}
            </div>
          </div>

          {/* Column 2: Categories */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#B8934A]">
              Clinical Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#DCE5DC]/85">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/products?category=${cat.id}`}
                    className="inline-flex items-center gap-1 transition-colors hover:text-[#F7F4ED]"
                  >
                    <span>{cat.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#B8934A]">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#DCE5DC]/85">
              <li>
                <Link to="/" className="hover:text-[#F7F4ED]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-[#F7F4ED]">
                  Categories
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-[#F7F4ED]">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#F7F4ED]">
                  About & Quality
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#F7F4ED]">
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  to="/enquiry"
                  className="inline-flex items-center gap-1 text-[#F7F4ED] hover:text-[#B8934A]"
                >
                  <span>Cart &amp; Checkout</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#F7F4ED]">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-[#F7F4ED]">
                  My Orders
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-[#F7F4ED]">
                  Track Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Official Contact Details */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#B8934A]">
              Registered Office
            </h3>
            <ul className="mt-4 space-y-3.5 text-sm text-[#DCE5DC]/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B8934A]" aria-hidden="true" />
                <span>{COMPANY_INFO.address.full}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#B8934A]" aria-hidden="true" />
                <div className="flex flex-col gap-1">
                  {COMPANY_INFO.phones.map((phone) => (
                    <a
                      key={phone}
                      href={`tel:${phone.replace(/\s+/g, '')}`}
                      className="hover:text-[#F7F4ED]"
                    >
                      {phone}
                    </a>
                  ))}
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#B8934A]" aria-hidden="true" />
                <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-[#F7F4ED]">
                  {COMPANY_INFO.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#B8934A]" aria-hidden="true" />
                <span>{COMPANY_INFO.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#F7F4ED]/12 pt-8 text-xs text-[#DCE5DC]/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {COMPANY_INFO.name} · Clinical formulations are intended for
            use under medical supervision.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-[#DCE5DC]/80">
            <Link to="/privacy-policy" className="hover:text-[#F7F4ED]">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#F7F4ED]">
              Terms
            </Link>
            <Link to="/shipping-returns" className="hover:text-[#F7F4ED]">
              Shipping &amp; Returns
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
