import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Calculator,
  Truck,
  Users,
  Sparkles,
  FileCheck2,
  Landmark,
  ShieldAlert,
  Languages,
  CheckCircle2,
  Sun,
  Moon,
  TestTube2,
  Camera,
  ShoppingBag,
  MapPin,
  Building2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DEMO_CROPS_CRATES_IMG,
  DEMO_FAMILY_IMG,
  DEMO_FPO_IMG,
  DEMO_HERO_IMG,
  DEMO_PHONE_FARMER_IMG,
  DEMO_PRODUCE_IMG,
  DEMO_TRACTOR_IMG,
  DEMO_TRUCK_IMG,
} from '../data/demoData';
import { getSelectableLanguages } from '../i18n/translations';
import { AgriPhoto } from './AgriPhoto';
import type { Language } from '../types';

export const LandingPage: React.FC = () => {
  const { language, setLanguage, t, theme, toggleTheme, setAuthModalOpen, loginDemoRole } = useApp();
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const langOptions = getSelectableLanguages();

  const demoTestimonials = [
    {
      name: 'राजेश देशमुख (Demonstration Farmer Profile)',
      role: 'Onion & Pomegranate Grower · Talegaon Dabhade, Pune',
      quote:
        'Before comparing net realization, Lasalgaon looked ₹100/qtl higher. Subtracting 185 km truck freight showed Chakan APMC (18 km) left ₹3,800 more net cash in hand for a 20-quintal lot.',
    },
    {
      name: 'सुनीता मोरे (Demonstration FPO Coordinator)',
      role: 'Indrayani Valley Agro Producer Co. · Maval, Pune',
      quote:
        'Pooling 25 Tons of Grade A red onion from 14 smallholder members enabled a direct retail buyer dispatch with +₹250/qtl collective bonus over local mandi rates.',
    },
    {
      name: 'विक्रम कुलकर्णी (Demonstration Buyer Profile)',
      role: 'Procurement Lead · Sahyadri Fresh Retail Supply',
      quote:
        'Verified FPO lots with consistent Grade A sorting and clear dispatch tracking reduce procurement friction compared to fragmented spot purchases.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-extrabold tracking-tight text-[#15803D] dark:text-emerald-400 whitespace-nowrap shrink-0"
          >
            {t.brand}
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-700 dark:text-slate-300">
            <a href="#features" className="hover:text-[#15803D] dark:hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0">
              {t.nav.features}
            </a>
            <a href="#markets" className="hover:text-[#15803D] dark:hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0">
              {t.nav.markets}
            </a>
            <a href="#fpo-pools" className="hover:text-[#15803D] dark:hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0">
              {t.nav.fpoPools}
            </a>
            <a href="#schemes" className="hover:text-[#15803D] dark:hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0">
              {t.nav.schemes}
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.landing.farmerLogin}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Global Language Switcher & Theme Toolbar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs font-semibold text-[#166534] dark:text-emerald-400 tracking-wide">
            {t.landing.demoTag} · {t.tagline}
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t.ecosystem.lightModeLabel : t.ecosystem.darkModeLabel}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {theme === 'dark' ? t.ecosystem.lightModeLabel : t.ecosystem.darkModeLabel}
              </span>
            </button>

            <div className="flex items-center gap-2" role="group" aria-label="Language selector">
              <Languages className="w-4 h-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <div className="inline-flex p-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                {langOptions.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLanguage(opt.code as Language)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      language === opt.code
                        ? 'bg-[#15803D] text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {opt.nativeLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:col-span-6 flex flex-col justify-center space-y-6"
            >
              <h1
                className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white leading-[1.12] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                {t.landing.heroTitle}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                {t.landing.heroDesc}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => loginDemoRole('farmer')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#15803D] text-white text-sm font-bold hover:bg-[#166534] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{t.landing.getStarted}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => loginDemoRole('buyer')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-700 text-white text-sm font-bold hover:bg-sky-800 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Building2 className="w-4 h-4" />
                  <span>{t.buyerPortal.portalTitle}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{t.landing.farmerLogin}</span>
                </button>
                <a
                  href="#features"
                  className="inline-flex items-center gap-1.5 px-3 py-3 rounded-xl text-sm font-semibold text-[#15803D] dark:text-emerald-400 hover:underline whitespace-nowrap"
                >
                  <span>{t.landing.explorePlatform}</span>
                </a>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-4">
                <div>
                  <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">36 Regions</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">28 States · 8 UTs Across India</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-[#15803D] dark:text-emerald-400 tabular-nums">Direct Trade</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Farmer · FPO · Buyer Portal</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-[#D97706] dark:text-amber-400 tabular-nums">3 Languages</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">मराठी · हिंदी · English</div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.05 }}
              className="lg:col-span-6 flex"
            >
              <div className="w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 relative min-h-[300px] lg:min-h-[420px]">
                {!heroImgFailed ? (
                  <img
                    src={DEMO_HERO_IMG}
                    alt="Irrigated onion and pomegranate farmland in Maharashtra at sunrise"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#DCFCE7] to-slate-100 flex items-center justify-center p-8 text-center">
                    <p className="text-sm font-semibold text-[#166534]">Maharashtra Connected Farming Ecosystem</p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-5 text-white">
                  <p className="text-xs font-medium text-emerald-200">
                    Talegaon Dabhade Demo Reference · Western Maharashtra
                  </p>
                  <p className="text-sm font-semibold mt-0.5">
                    Compare true net cash in hand across nearby & regional APMCs before loading a truck.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Core Features Bento Grid */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-slate-200 dark:border-slate-800">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">{t.landing.featuresTitle}</h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
              {language === 'mr'
                ? 'अल्पभूधारक शेतकरी, FPO समन्वयक आणि पारदर्शक खरेदीदारांसाठी तयार केलेली प्रणाली.'
                : language === 'hi'
                ? 'छोटे और सीमांत किसानों, FPO समन्वयकों और पारदर्शी खरीदारों के लिए निर्मित।'
                : 'Built for small and marginal farmers, FPO coordinators, and transparent institutional buyers.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-2">
              <div className="p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] dark:bg-emerald-950/70 text-[#166534] dark:text-emerald-300 flex items-center justify-center">
                    <Calculator className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t.landing.marketSectionTitle}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {language === 'mr'
                      ? 'वाहतूक अंतर, वाहन दर, हमाली आणि बाजार शुल्क वजा करून कोणत्या बाजारपेठेत खरा नफा अधिक राहतो हे पहा.'
                      : language === 'hi'
                      ? 'परिवहन दूरी, वाहन किराया, हमाली और मंडी शुल्क घटाकर देखें कि किस मंडी में असली शुद्ध नकदी अधिक मिलती है।'
                      : 'Subtract transport distance, vehicle tariff, hamali, and mandi cess to reveal which market actually leaves more cash in hand.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => loginDemoRole('farmer')}
                  className="text-sm font-semibold text-[#15803D] dark:text-emerald-400 hover:underline inline-flex items-center gap-1 cursor-pointer self-start"
                >
                  <span>{t.market.title}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="min-h-[200px] bg-slate-100 dark:bg-slate-800">
                <img
                  src={DEMO_PRODUCE_IMG}
                  alt="Sorted red onions, tomatoes, and pomegranates in produce crates"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between">
              <div className="h-44 bg-slate-100 dark:bg-slate-800">
                <img
                  src={DEMO_PHONE_FARMER_IMG}
                  alt="Indian farmer checking digital market prices and AI advisories on a smartphone in the field"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FEF3C7] dark:bg-amber-950/60 text-[#92400E] dark:text-amber-300 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t.landing.aiSectionTitle}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {language === 'mr'
                      ? 'तुमच्या ७/१२ जमीन नोंदी, माती अहवाल, पिके, हवामान आणि निव्वळ नफ्यावर आधारित मराठी, हिंदी आणि इंग्रजीत मार्गदर्शन.'
                      : language === 'hi'
                      ? 'आपके 7/12 भूमि रिकॉर्ड, मिट्टी जांच, फसल, मौसम और शुद्ध मंडी लाभ के आधार पर मराठी, हिंदी और अंग्रेजी में सलाह।'
                      : 'Context-aware guidance in Marathi, Hindi, and English grounded in your 7/12 land profile, soil report, crops, weather, and mandi net returns.'}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#92400E] dark:text-amber-400">{t.common.aiEstimate}</span>
              </div>
            </div>

            <div id="markets" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col">
              <div className="h-44 bg-slate-100 dark:bg-slate-800">
                <img
                  src={DEMO_TRUCK_IMG}
                  alt="Mini truck loading farm produce crates at sunrise"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 space-y-2">
                <div className="flex items-center gap-2 text-[#15803D] dark:text-emerald-400 font-semibold text-xs">
                  <Truck className="w-4 h-4" />
                  <span>03. Smart Logistics</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t.landing.transportSectionTitle}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Compare Tractor Trolley, Pickup, Chota Hathi, Mini, Medium & Heavy trucks with upfront transparent cost breakdowns.
                </p>
              </div>
            </div>

            <div id="fpo-pools" className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-2">
              <div className="min-h-[200px] bg-slate-100 dark:bg-slate-800">
                <img
                  src={DEMO_FPO_IMG}
                  alt="Farmer and FPO coordinator inspecting onion lot with tablet"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#15803D] dark:text-emerald-400 font-semibold text-xs">
                    <Users className="w-4 h-4" />
                    <span>04. FPO Aggregation</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t.landing.collectiveSectionTitle}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    Smallholders pool produce into 25-Ton FPO lots, negotiate bulk bonuses (+₹250/qtl demo), and track orders from farm gate to payment credit.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => loginDemoRole('fpo_admin')}
                  className="text-sm font-semibold text-slate-900 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 cursor-pointer self-start"
                >
                  <span>Preview FPO Admin Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Expanded Smart Farming Modules Showcase */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {[
              {
                icon: MapPin,
                title: t.nav.locationIntel,
                desc: 'State/District/Taluka/Village analysis with approximate climate, water & local mandi directory.',
              },
              {
                icon: TestTube2,
                title: t.nav.soilHealth,
                desc: 'Upload Soil Health Card PDF/photo, check N-P-K/pH status, and get crop-soil nutrient balance.',
              },
              {
                icon: Camera,
                title: t.nav.cropScanner,
                desc: 'Guided crop photo inspection with non-diagnostic visual observations and KVK escalation.',
              },
              {
                icon: ShoppingBag,
                title: t.nav.agriStore,
                desc: 'Compare cooperative & verified input stores for seeds, fertilizers, and bio-inputs transparently.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#166534] dark:text-emerald-300 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
          {/* Agricultural Machinery & Direct Buyer Marketplace Visual Band */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12">
              <div className="sm:col-span-5 h-44 sm:h-auto bg-slate-100 dark:bg-slate-800">
                <img
                  src={DEMO_TRACTOR_IMG}
                  alt="Indian tractor with rotavator preparing agricultural farmland"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-7 p-5 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#15803D] dark:text-emerald-400">
                    Smart Agri Store &amp; Implements
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                    Tractors, Rotavators, Pumps &amp; Certified Bio-Inputs
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    Compare verified and unverified input dealers transparently with SMAM / PMKSY subsidy guides and delivery charges included.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => loginDemoRole('farmer')}
                  className="text-xs font-bold text-[#15803D] dark:text-emerald-400 hover:underline self-start cursor-pointer"
                >
                  Open Agri Store Preview →
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12">
              <div className="sm:col-span-5 h-44 sm:h-auto bg-slate-100 dark:bg-slate-800">
                <img
                  src={DEMO_CROPS_CRATES_IMG}
                  alt="Harvested Indian onions, tomatoes, and pomegranates sorted in crates for direct buyer procurement"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-7 p-5 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wide text-sky-700 dark:text-sky-400">
                    {t.buyerPortal.portalTitle}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                    India-Wide Farmer-to-Buyer Direct Trade
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    Browse produce across all 28 States &amp; 8 UTs, submit transparent counter-offers, arrange shared logistics, and track 9-stage simulated dispatch.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => loginDemoRole('buyer')}
                  className="text-xs font-bold text-sky-700 dark:text-sky-400 hover:underline self-start cursor-pointer"
                >
                  Enter Buyer Portal →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* How MANDISETU Works & Schemes */}
        <section id="schemes" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{t.landing.howItWorksTitle}</h2>
              <ol className="space-y-4">
                {[
                  '01. Digital Farm Identity & Document Vault (7/12, 8A, Crops, Facilities)',
                  '02. Personalized Gemini AI Advisory, Seasonal Plan & Soil Nutrient Analysis',
                  '03. Net Realization Comparison across Nearby vs Distant Mandis',
                  '04. Smart Agri Store Input Comparison & Shared Transport Booking',
                  '05. Direct Farmer-to-Buyer Negotiation, FPO Pooling & Order Tracking',
                ].map((step) => (
                  <li key={step} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                    <CheckCircle2 className="w-5 h-5 text-[#15803D] dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col">
              <AgriPhoto
                src={DEMO_FAMILY_IMG}
                alt="Indian farming family standing in green agricultural field"
                aspectClassName="aspect-[16/7]"
                className="rounded-none border-0 border-b border-slate-200 dark:border-slate-800"
                caption="Illustrative agricultural community photograph — official MahaDBT / CSC verification is required for all scheme eligibility & benefits."
              />
              <div className="p-6 sm:p-8 space-y-5 flex-1">
                <div className="flex items-center gap-2.5 text-[#15803D] dark:text-emerald-400">
                  <Landmark className="w-5 h-5" />
                  <span className="text-sm font-bold">{t.landing.schemesSectionTitle}</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Cross-reference your landholding, water source, and uploaded 7/12 &amp; 8A documents against official MahaDBT, PMKSY, PM-KISAN, SMAM, MIDH, and PMFBY portals.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
                    <FileCheck2 className="w-5 h-5 text-[#15803D] dark:text-emerald-400" />
                    <div className="text-sm font-bold text-slate-900 dark:text-white">Private Document Vault</div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">Upload PDF/images with consent-based tracking and missing document alerts.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
                    <Landmark className="w-5 h-5 text-[#D97706]" />
                    <div className="text-sm font-bold text-slate-900 dark:text-white">11-Section Farm AI Report</div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">Generate &amp; print a personalized Farm Intelligence PDF summary anytime.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Demonstration Testimonials */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-slate-200 dark:border-slate-800">
          <div className="mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{t.landing.testimonialsTitle}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.landing.testimonialsNotice}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {demoTestimonials.map((item) => (
              <div key={item.name} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">"{item.quote}"</p>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{item.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{item.role}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Quiet Footer with Required Trust Disclaimer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex items-start gap-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-xs text-slate-600 dark:text-slate-300">
            <ShieldAlert className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <p>{t.common.disclaimer}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span>MANDISETU 2.0 · {t.tagline}</span>
            <span>India-Wide Agritech Marketplace &amp; Farmer Intelligence (28 States · 8 UTs)</span>
          </div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 pt-1">
            This website was created by Vedant Chaudhari.
          </p>
        </div>
      </footer>
    </div>
  );
};
