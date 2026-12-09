import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Smartphone,
  Mail,
  UserCheck,
  Building2,
  ShoppingBag,
  AlertCircle,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { UserRole } from '../types';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setAuthModalOpen,
    t,
    loginDemoRole,
    loginOtpDemo,
    loginWithGoogle,
    setActiveSubModule,
    setActiveTab,
    setBuyerTab,
  } = useApp();

  const [selectedRole, setSelectedRole] = useState<UserRole>('farmer');
  const [authTab, setAuthTab] = useState<'otp' | 'email'>('otp');
  const [mobile, setMobile] = useState('9822041234');
  const [otpRequested, setOtpRequested] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [busy, setBusy] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleRequestDemoOtp = () => {
    setErrorMsg('');
    if (!/^\d{10}$/.test(mobile.trim())) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    setOtpRequested(true);
    setInfoMsg('Demo OTP ready: enter 123456 below (no SMS sent — demonstration mode).');
  };

  const handleVerifyDemoOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!/^\d{10}$/.test(mobile.trim())) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (otpInput.trim() !== '123456') {
      setErrorMsg('Incorrect demo OTP. Use 123456 for demonstration verification.');
      return;
    }
    loginOtpDemo(selectedRole, mobile.trim());
  };

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setBusy(true);
    try {
      await loginWithGoogle(selectedRole);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google sign-in could not complete.');
    } finally {
      setBusy(false);
    }
  };

  const handleEmailAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(
      'Email/password provider is not enabled in Firebase Auth for this project; use Google Sign-In above or One-Click Demo Login.'
    );
  };

  const handleStartNewFarmerRegistration = () => {
    loginDemoRole('farmer');
    setActiveTab('dashboard');
    setActiveSubModule('register_farmer');
    setAuthModalOpen(false);
  };

  const handleStartBuyerPortalRegistration = () => {
    loginDemoRole('buyer');
    setBuyerTab('profile');
    setAuthModalOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 my-auto shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="auth-modal-title" className="text-xl font-bold text-slate-900 dark:text-white">
              {t.auth.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.auth.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            aria-label={t.common.close}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* One-Click Demo Login for Judges */}
        <div className="bg-[#DCFCE7]/50 dark:bg-emerald-950/50 border border-[#15803D]/25 dark:border-emerald-700/40 rounded-xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-[#166534] dark:text-emerald-300">{t.auth.oneClickDemo}</span>
            <span className="text-xs font-medium text-[#166534] dark:text-emerald-400">{t.common.demonstrationData}</span>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300">{t.auth.demoNotice}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => loginDemoRole('farmer')}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] transition-colors cursor-pointer"
            >
              <UserCheck className="w-4 h-4 shrink-0" />
              <span>{t.auth.enterFarmerDemo}</span>
            </button>
            <button
              type="button"
              onClick={() => loginDemoRole('fpo_admin')}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <Building2 className="w-4 h-4 shrink-0" />
              <span>{t.auth.enterFpoDemo}</span>
            </button>
            <button
              type="button"
              onClick={() => loginDemoRole('buyer')}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-[#D97706] text-white text-xs font-semibold hover:bg-[#B45309] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>{t.auth.enterBuyerDemo}</span>
            </button>
          </div>
        </div>

        {/* Separate Recent Farmer Registration & New Buyer Registration CTAs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col justify-between gap-2.5 p-4 rounded-xl border border-[#D97706]/30 bg-[#FEF3C7]/40 dark:bg-amber-950/30">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-[#92400E] dark:text-amber-300">
                {t.ecosystem.recentFarmerReg} · नवीन शेतकरी नोंदणी
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                Create a separate farmer, land, location, and crop profile without modifying Rajesh Deshmukh&apos;s permanent demo.
              </p>
            </div>
            <button
              type="button"
              onClick={handleStartNewFarmerRegistration}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#D97706] text-white text-xs font-bold hover:bg-[#B45309] cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>{t.ecosystem.recentFarmerReg}</span>
            </button>
          </div>

          <div className="flex flex-col justify-between gap-2.5 p-4 rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-sky-900 dark:text-sky-300">
                खरेदीदार नोंदणी · Buyer Registration
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                Register as an agricultural buyer (Wholesaler, Retailer, Processor, Exporter) to browse India-wide crops and send price offers.
              </p>
            </div>
            <button
              type="button"
              onClick={handleStartBuyerPortalRegistration}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-sky-700 text-white text-xs font-bold hover:bg-sky-800 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Open Buyer Registration</span>
            </button>
          </div>
        </div>

        {/* Role Selection for Auth */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">Select Account Role</span>
          <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(['farmer', 'fpo_admin', 'buyer'] as UserRole[]).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setSelectedRole(role)}
                className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  selectedRole === role
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {role === 'farmer' ? t.auth.roleFarmer : role === 'fpo_admin' ? t.auth.roleFpo : t.auth.roleBuyer}
              </button>
            ))}
          </div>
        </div>

        {/* Live Firebase Google Sign-In */}
        <button
          type="button"
          disabled={busy}
          onClick={handleGoogleLogin}
          className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer disabled:opacity-60"
        >
          <ShieldCheck className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
          <span>{busy ? t.common.loading : t.auth.googleSignIn}</span>
        </button>

        {/* Auth Method Switcher */}
        <div className="space-y-4 border-t border-slate-200 dark:border-slate-800 pt-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAuthTab('otp');
                setErrorMsg('');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                authTab === 'otp'
                  ? 'bg-slate-900 dark:bg-emerald-700 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{t.auth.mobileOtpTab}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('email');
                setErrorMsg('');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                authTab === 'email'
                  ? 'bg-slate-900 dark:bg-emerald-700 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{t.auth.emailPasswordTab}</span>
            </button>
          </div>

          {authTab === 'otp' ? (
            <form onSubmit={handleVerifyDemoOtp} className="space-y-3">
              <p className="text-xs text-[#92400E] dark:text-amber-300 bg-[#FEF3C7] dark:bg-amber-950/60 rounded-lg p-3">
                {t.auth.otpDisclaimer}
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <label className="sr-only" htmlFor="otp-mobile">
                  {t.auth.mobilePlaceholder}
                </label>
                <input
                  id="otp-mobile"
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder={t.auth.mobilePlaceholder}
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-[#15803D]"
                />
                <button
                  type="button"
                  onClick={handleRequestDemoOtp}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                >
                  {t.auth.sendOtpDemo}
                </button>
              </div>
              {otpRequested && (
                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="sr-only" htmlFor="otp-code">
                    {t.auth.otpPlaceholder}
                  </label>
                  <input
                    id="otp-code"
                    type="text"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder={t.auth.otpPlaceholder}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-[#15803D]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] whitespace-nowrap cursor-pointer"
                  >
                    {t.auth.verifyLogin}
                  </button>
                </div>
              )}
              {infoMsg && <p className="text-xs font-medium text-[#166534] dark:text-emerald-400">{infoMsg}</p>}
            </form>
          ) : (
            <form onSubmit={handleEmailAuth} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="farmer@example.com"
                  aria-label="Email address"
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-[#15803D]"
                />
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Password"
                  aria-label="Password"
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-[#15803D]"
                />
              </div>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    setErrorMsg('Password reset emails require Email/Password auth to be enabled in Firebase Console.')
                  }
                  className="text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline cursor-pointer"
                >
                  Forgot password?
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-700 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  Sign In
                </button>
              </div>
            </form>
          )}

          {errorMsg && (
            <div className="flex items-start gap-2 text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-lg p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
