import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { formatFirebaseAuthError, useAuth } from '../context/AuthContext';
import { EDITORIAL_EASE } from '../components/MotionPrimitives';

export const LoginPage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loading, pendingProduct, signInWithGoogle, signInWithEmail, signUpWithEmail } =
    useAuth();

  const redirectTarget = searchParams.get('redirect') || (pendingProduct ? '/enquiry' : '/products');

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState<'google' | 'email' | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) {
      navigate(redirectTarget, { replace: true });
    }
  }, [user, loading, navigate, redirectTarget]);

  const handleGoogleSignIn = async () => {
    setError(null);
    setSubmitting('google');
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(formatFirebaseAuthError(err));
      setSubmitting(null);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    if (mode === 'signup' && !fullName.trim()) {
      setError('Please enter your full name to create an account.');
      return;
    }
    setError(null);
    setSubmitting('email');
    try {
      if (mode === 'signin') {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(fullName, email, password);
      }
    } catch (err) {
      setError(formatFirebaseAuthError(err));
      setSubmitting(null);
    }
  };

  return (
    <motion.main
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
      transition={{ duration: prefersReduced ? 0 : 0.4, ease: EDITORIAL_EASE }}
      className="relative min-h-screen overflow-hidden bg-[#F7F4ED] pt-28 pb-20 sm:pt-34 sm:pb-24"
    >
      {/* Subtle Ambient Background Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,_rgba(184,147,74,0.14)_0%,_rgba(15,61,46,0.06)_45%,_transparent_72%)] blur-3xl"
      />

      <div className="relative mx-auto max-w-[1080px] px-4 sm:px-8">
        <div className="mb-5">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#46544E] transition-colors hover:text-[#0F3D2E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Continue browsing formulations</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 overflow-hidden rounded-[28px] border border-[#14201B]/12 bg-white shadow-[0_28px_70px_-28px_rgba(15,61,46,0.28)] lg:grid-cols-12">
          {/* Left Editorial Forest Panel */}
          <div className="relative flex flex-col justify-between overflow-hidden bg-[#0F3D2E] p-7 text-[#F7F4ED] sm:p-10 lg:col-span-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,_rgba(184,147,74,0.26)_0%,_transparent_70%)] blur-2xl"
            />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#F7F4ED]/20 bg-[#F7F4ED]/10 px-3.5 py-1 text-[11px] font-medium tracking-wide text-[#DCE5DC]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#B8934A]" />
                <span>Clinical &amp; Trade Account</span>
              </span>

              <h1 className="mt-5 font-serif text-3xl font-normal leading-[1.12] tracking-tight text-[#F7F4ED] sm:text-[36px]">
                Sign in to book formulations &amp; manage enquiries.
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-[#DCE5DC]/85">
                Authenticate once with Google or email to add clinical formulations to your booking
                list and send verified requests to our Vasai (W) team.
              </p>

              {/* Pending Product Preview Card if redirected from Add to Cart */}
              {pendingProduct ? (
                <div className="mt-7 rounded-[20px] border border-[#B8934A]/45 bg-[#0A2A20]/85 p-4 shadow-lg backdrop-blur-sm">
                  <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8934A]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Ready to Add After Sign-In</span>
                  </div>
                  <div className="mt-3 flex items-center gap-3.5">
                    <img
                      src={pendingProduct.image}
                      alt={pendingProduct.imageAlt}
                      className="h-16 w-16 shrink-0 rounded-[14px] border border-[#F7F4ED]/15 bg-[#F7F4ED] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-serif text-lg font-medium text-[#F7F4ED]">
                        {pendingProduct.name}
                      </p>
                      <p className="text-xs text-[#DCE5DC]/85">
                        {pendingProduct.categoryName} · {pendingProduct.format}
                      </p>
                      <p className="mt-1 truncate text-[11px] text-[#DCE5DC]/70">
                        {pendingProduct.descriptor}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <ul className="mt-7 space-y-3 text-xs text-[#DCE5DC]/90 sm:text-sm">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B8934A]" />
                    <span>Instant 1-tap Google authentication powered by Firebase</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B8934A]" />
                    <span>Auto-fills your booking details for hospital &amp; trade enquiries</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B8934A]" />
                    <span>Direct coordination with Mits Nutraceuticals team</span>
                  </li>
                </ul>
              )}
            </div>

            <div className="relative z-10 mt-8 border-t border-[#F7F4ED]/15 pt-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#DCE5DC]/75">
                WHO-GMP · ISO 22000:2018 · FSSAI Certified
              </p>
            </div>
          </div>

          {/* Right Auth Form Column */}
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7 lg:p-12">
            <div className="mx-auto w-full max-w-md">
              <div className="flex items-center justify-between gap-3">
                <BrandMark />
                <div className="inline-flex rounded-full border border-[#14201B]/10 bg-[#EFEAE0]/75 p-1 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      setError(null);
                    }}
                    className={`rounded-full px-3.5 py-1.5 transition-colors ${
                      mode === 'signin'
                        ? 'bg-[#0F3D2E] text-[#F7F4ED]'
                        : 'text-[#46544E] hover:text-[#14201B]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setError(null);
                    }}
                    className={`rounded-full px-3.5 py-1.5 transition-colors ${
                      mode === 'signup'
                        ? 'bg-[#0F3D2E] text-[#F7F4ED]'
                        : 'text-[#46544E] hover:text-[#14201B]'
                    }`}
                  >
                    Register
                  </button>
                </div>
              </div>

              <div className="mt-7">
                <h2 className="font-serif text-2xl font-normal text-[#14201B] sm:text-3xl">
                  {mode === 'signin' ? 'Welcome to Mits Nutraceuticals' : 'Create your account'}
                </h2>
                <p className="mt-1.5 text-sm text-[#46544E]">
                  {pendingProduct
                    ? `Sign in to add ${pendingProduct.name} and complete your booking.`
                    : 'Sign in quickly with Google or use your email address.'}
                </p>
              </div>

              {/* Hero Google Sign-In Button */}
              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={submitting !== null}
                  className="group flex w-full items-center justify-center gap-3 rounded-full border border-[#14201B]/18 bg-[#F7F4ED] px-5 py-3.5 text-sm font-semibold text-[#14201B] shadow-[0_8px_22px_-12px_rgba(20,32,27,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0F3D2E]/45 hover:bg-white hover:shadow-[0_14px_28px_-14px_rgba(15,61,46,0.3)] disabled:opacity-60"
                >
                  {/* Official Google Multi-Color G Mark */}
                  <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                    />
                  </svg>
                  <span>
                    {submitting === 'google'
                      ? 'Connecting to Google...'
                      : 'Continue with Google'}
                  </span>
                </button>
              </div>

              {/* Divider */}
              <div className="my-6 flex items-center gap-3">
                <div className="h-[1px] flex-1 bg-[#14201B]/10" />
                <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#46544E]">
                  or with email
                </span>
                <div className="h-[1px] flex-1 bg-[#14201B]/10" />
              </div>

              {/* Email & Password Form */}
              <form onSubmit={handleEmailSubmit} noValidate className="space-y-4">
                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]"
                    >
                      Full Name
                    </label>
                    <div className="relative mt-1.5">
                      <UserIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#46544E]" />
                      <input
                        id="auth-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Dr. / Name"
                        className="w-full rounded-[14px] border border-[#14201B]/15 bg-[#F7F4ED]/55 py-2.5 pr-4 pl-10 text-sm text-[#14201B] focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]"
                  >
                    Email Address
                  </label>
                  <div className="relative mt-1.5">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#46544E]" />
                    <input
                      id="auth-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@hospital.org"
                      className="w-full rounded-[14px] border border-[#14201B]/15 bg-[#F7F4ED]/55 py-2.5 pr-4 pl-10 text-sm text-[#14201B] focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]"
                  >
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#46544E]" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-[14px] border border-[#14201B]/15 bg-[#F7F4ED]/55 py-2.5 pr-11 pl-10 text-sm text-[#14201B] focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-[#46544E] hover:text-[#14201B]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-[14px] border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed font-medium text-red-700"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting !== null}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-6 py-3.5 text-sm font-medium text-[#F7F4ED] shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#0A2A20] disabled:opacity-60"
                >
                  <span>
                    {submitting === 'email'
                      ? 'Please wait...'
                      : mode === 'signin'
                        ? 'Sign In & Continue'
                        : 'Create Account & Continue'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </motion.main>
  );
};
