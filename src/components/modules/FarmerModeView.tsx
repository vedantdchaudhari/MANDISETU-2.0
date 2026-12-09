import React from 'react';
import {
  Camera,
  FlaskConical,
  Landmark,
  LayoutGrid,
  MapPin,
  ShoppingBag,
  Sparkles,
  Sprout,
  TrendingUp,
  Truck,
  UserPlus,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEMO_FARMER_AVATAR } from '../../data/demoData';

export const FarmerModeView: React.FC = () => {
  const {
    t,
    language,
    profile,
    isPermanentDemoFarmerActive,
    setUiMode,
    setActiveTab,
    setActiveSubModule,
    setAiModalOpen,
    speechText,
    isSpeaking,
    stopSpeech,
  } = useApp();

  const summarySpeech =
    language === 'mr'
      ? `नमस्कार ${profile.fullName}. शेतकरी सोपा मोड सुरू आहे. तुम्ही येथून हंगामी सल्ला, माती तपासणी, पीक फोटो तपासणी, स्वस्त कृषी दुकान, बाजारभाव, वाहतूक आणि सरकारी योजना थेट पाहू शकता.`
      : language === 'hi'
      ? `नमस्ते ${profile.fullName}. आसान किसान मोड चालू है। आप यहां से मौसमी सलाह, मिट्टी जांच, फसल फोटो स्कैन, सस्ता कृषि स्टोर, मंडी भाव, परिवहन और सरकारी योजनाएं देख सकते हैं।`
      : `Hello ${profile.fullName}. Farmer Mode is active. Tap any large button for seasonal advice, soil health, crop photo check, agri store prices, mandi rates, transport, or government schemes.`;

  const actions = [
    {
      id: 'seasonal',
      label: t.ecosystem.farmerModeActions.seasonal,
      sub: `${profile.season} · ${profile.currentCrops.join(', ')}`,
      icon: Sprout,
      accent: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100',
      onClick: () => {
        setUiMode('standard');
        setActiveTab('dashboard');
      },
    },
    {
      id: 'soil',
      label: t.ecosystem.farmerModeActions.soil,
      sub: 'PDF / Photo Soil Card Check',
      icon: FlaskConical,
      accent: 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-100',
      onClick: () => setActiveSubModule('soil_health'),
    },
    {
      id: 'cropScan',
      label: t.ecosystem.farmerModeActions.cropScan,
      sub: 'Visual Leaf & Stem Check',
      icon: Camera,
      accent: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100',
      onClick: () => setActiveSubModule('crop_scanner'),
    },
    {
      id: 'agriStore',
      label: t.ecosystem.farmerModeActions.agriStore,
      sub: 'Compare Fertilizer + Delivery',
      icon: ShoppingBag,
      accent: 'bg-sky-50 dark:bg-sky-950/40 border-sky-300 dark:border-sky-800 text-sky-950 dark:text-sky-100',
      onClick: () => setActiveSubModule('agri_store'),
    },
    {
      id: 'mandi',
      label: t.ecosystem.farmerModeActions.mandi,
      sub: 'Net Cash in Hand Calculator',
      icon: TrendingUp,
      accent: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100',
      onClick: () => setActiveTab('market'),
    },
    {
      id: 'transport',
      label: t.ecosystem.farmerModeActions.transport,
      sub: '6 Vehicle Types · Shared Trips',
      icon: Truck,
      accent: 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-100',
      onClick: () => setActiveTab('transport'),
    },
    {
      id: 'schemes',
      label: t.ecosystem.farmerModeActions.schemes,
      sub: 'MahaDBT · PMFBY · PM-KISAN',
      icon: Landmark,
      accent: 'bg-sky-50 dark:bg-sky-950/40 border-sky-300 dark:border-sky-800 text-sky-950 dark:text-sky-100',
      onClick: () => setActiveSubModule('schemes'),
    },
    {
      id: 'aiPilot',
      label: t.ecosystem.farmerModeActions.aiPilot,
      sub: 'Marathi / Hindi / English AI',
      icon: Sparkles,
      accent: 'bg-[#15803D] border-[#15803D] text-white',
      onClick: () => setAiModalOpen(true),
    },
  ];

  return (
    <div className="space-y-6">
      {/* High-contrast Header Card */}
      <section className="bg-white dark:bg-slate-900 border-2 border-[#15803D] rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <img
            src={DEMO_FARMER_AVATAR}
            alt={profile.fullName}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-[#15803D] shrink-0"
          />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded bg-[#DCFCE7] text-[#166534] dark:bg-emerald-900/60 dark:text-emerald-200">
                {t.ecosystem.farmerModeLabel}
              </span>
              {isPermanentDemoFarmerActive && (
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t.ecosystem.demoProfilePermanent}
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              {t.dashboard.welcome}, {profile.fullName}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#15803D] dark:text-emerald-400 shrink-0" />
              <span>
                {profile.village}, {profile.taluka}, {profile.district} · {profile.totalAreaAcres} {t.common.acres}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => (isSpeaking ? stopSpeech() : speechText(summarySpeech))}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#FEF3C7] text-[#92400E] dark:bg-amber-900/50 dark:text-amber-200 text-sm font-bold cursor-pointer"
          >
            {isSpeaking ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            <span>{isSpeaking ? 'Stop Audio' : t.dashboard.readAloud}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubModule('register_farmer')}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white cursor-pointer"
          >
            <UserPlus className="w-5 h-5 text-[#15803D]" />
            <span>{t.ecosystem.recentFarmerReg}</span>
          </button>

          <button
            type="button"
            onClick={() => setUiMode('standard')}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-900 dark:bg-slate-700 text-white text-sm font-bold cursor-pointer"
          >
            <LayoutGrid className="w-5 h-5" />
            <span>{t.ecosystem.standardModeLabel}</span>
          </button>
        </div>
      </section>

      {/* 8 Large Touch-Friendly Action Buttons */}
      <section aria-label="Farmer Quick Actions" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map((act) => {
          const Icon = act.icon;
          const isSolid = act.id === 'aiPilot';
          return (
            <button
              key={act.id}
              type="button"
              onClick={act.onClick}
              className={`rounded-2xl border-2 p-6 text-left flex flex-col justify-between gap-4 min-h-[144px] transition-transform hover:-translate-y-0.5 cursor-pointer ${act.accent}`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    isSolid ? 'bg-white/15 text-white' : 'bg-white dark:bg-slate-900 shadow-xs'
                  }`}
                >
                  <Icon className={`w-6 h-6 ${isSolid ? 'text-white' : 'text-[#15803D] dark:text-emerald-400'}`} />
                </div>
                <span className={`text-xs font-bold ${isSolid ? 'text-emerald-100' : 'opacity-75'}`}>
                  Tap to Open →
                </span>
              </div>
              <div>
                <div className="text-lg font-extrabold leading-snug">{act.label}</div>
                <div className={`text-xs mt-1 font-medium ${isSolid ? 'text-emerald-100' : 'opacity-80'}`}>
                  {act.sub}
                </div>
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
};
