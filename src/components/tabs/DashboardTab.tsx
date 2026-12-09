import React, { useMemo, useState } from 'react';
import {
  MapPin,
  Volume2,
  VolumeX,
  Sparkles,
  UserCircle2,
  FolderLock,
  Landmark,
  Calculator,
  TrendingUp,
  FileText,
  CloudSun,
  ArrowUpRight,
  RefreshCw,
  UserPlus,
  ShoppingBag,
  Truck,
  FlaskConical,
  Camera,
  Users,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  DEMO_AGRI_PRODUCTS,
  DEMO_CROPS_CRATES_IMG,
  DEMO_FARMER_AVATAR,
  DEMO_IRRIGATION_IMG,
  DEMO_SCAN_IMG,
  DEMO_SOIL_IMG,
  DEMO_STORE_IMG,
  DEMO_TRACTOR_IMG,
  DEMO_TRANSPORT_PROVIDERS,
  INITIAL_DEMO_FARMER,
} from '../../data/demoData';
import { calculateProfileCompletion, compareMandisByNetReturn } from '../../utils/mandiMath';
import {
  calculateTransparentTransportTotal,
  compareAgriStoreOffers,
} from '../../utils/ecosystemEngines';
import { AgriPhoto } from '../AgriPhoto';
import { AnimatedCounter } from '../AnimatedCounter';
import { DailySchemesBanner } from '../modules/DailySchemesBanner';
import { SeasonalAdvisoryPanel } from '../modules/SeasonalAdvisoryPanel';

interface AdvisoryResponse {
  headline: string;
  recommendation: string;
  reasoning: string;
  dataSources: string[];
  missingInfo: string[];
  isEstimate: boolean;
}

export const DashboardTab: React.FC = () => {
  const {
    t,
    language,
    profile,
    activeFarmerId,
    registeredFarmers,
    isPermanentDemoFarmerActive,
    switchActiveFarmer,
    locationIntelligence,
    activeSoilReport,
    cropScans,
    mandiPrices,
    fpoPools,
    orders,
    weather,
    notifications,
    setActiveTab,
    setActiveSubModule,
    openAiWithPrompt,
    speechText,
    isSpeaking,
    stopSpeech,
  } = useApp();

  const completion = useMemo(() => calculateProfileCompletion(profile), [profile]);

  const primaryCrop = profile.currentCrops[0] || 'Onion';
  const relevantPrices = useMemo(() => {
    const filtered = mandiPrices.filter(
      (m) => m.commodity.toLowerCase() === primaryCrop.toLowerCase() && m.grade === 'Grade A'
    );
    return filtered.length > 0 ? filtered : mandiPrices.filter((m) => m.commodity === 'Onion' && m.grade === 'Grade A');
  }, [mandiPrices, primaryCrop]);

  const rankedMandis = useMemo(
    () =>
      compareMandisByNetReturn(relevantPrices, {
        quantityValue: 20,
        quantityUnit: 'quintal',
        vehicleRatePerKm: 16,
      }),
    [relevantPrices]
  );

  const bestMandi = rankedMandis[0];
  const tickerRecords = useMemo(
    () =>
      ['Pune Gultekdi', 'Lasalgaon Nashik', 'Chakan', 'Junnar', 'Solapur', 'Kolhapur']
        .map((name) => mandiPrices.find((m) => m.marketName === name && m.commodity === 'Onion'))
        .filter(Boolean),
    [mandiPrices]
  );

  const storePreview = useMemo(
    () => compareAgriStoreOffers(DEMO_AGRI_PRODUCTS, { filterMode: 'lowest_price' }).slice(0, 3),
    []
  );

  const nearbyTransportPreview = useMemo(
    () =>
      DEMO_TRANSPORT_PROVIDERS.filter((p) => p.availabilityStatus === 'Available Nearby')
        .slice(0, 3)
        .map((p) => calculateTransparentTransportTotal(p, 18)),
    []
  );

  const featuredPool = fpoPools[0];

  const [aiAdvisory, setAiAdvisory] = useState<AdvisoryResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const defaultAdvisoryText =
    language === 'mr'
      ? `तुमच्या ${profile.village} जवळील चाकण (१८ कि.मी.) बाजारपेठेत वाहतूक खर्च वजा करून लासलगाव (१८५ कि.मी.) पेक्षा अधिक अंदाजित निव्वळ परतावा मिळू शकतो. निर्णय घेण्यापूर्वी आजचे दर तपासा.`
      : language === 'hi'
      ? `आपके ${profile.village} के पास चाकण (18 किमी) मंडी में परिवहन खर्च घटाने के बाद लासलगांव (185 किमी) की तुलना में बेहतर अनुमानित शुद्ध लाभ मिल सकता है। बिक्री से पहले आज के भावों की तुलना करें।`
      : `Your nearby Chakan market (18 km) may offer a better estimated net realization than distant Lasalgaon (185 km) after transportation costs for a 20-quintal lot. Compare today's reference rates before dispatching.`;

  const fetchLiveGeminiAdvisory = async () => {
    setAiLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/gemini/advisory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          marketComparisons: rankedMandis.slice(0, 4).map((r) => ({
            market: r.record.marketName,
            distanceKm: r.record.distanceFromDefaultKm,
            modalPrice: r.record.modalPrice,
            estimatedNetCashInHand20Qtl: r.breakdown.netCashInHand,
          })),
          weather,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || 'Unable to fetch Gemini advisory.');
      } else {
        setAiAdvisory(data);
      }
    } catch {
      setAiError('Network error while contacting Gemini advisory endpoint.');
    } finally {
      setAiLoading(false);
    }
  };

  const quickActions = [
    { label: t.buyerPortal.produceMarketplaceNav, icon: Store, onClick: () => setActiveSubModule('produce_marketplace') },
    { label: t.nav.locationIntel, icon: MapPin, onClick: () => setActiveSubModule('location_intel') },
    { label: t.nav.agriStore, icon: ShoppingBag, onClick: () => setActiveSubModule('agri_store') },
    { label: t.nav.soilHealth, icon: FlaskConical, onClick: () => setActiveSubModule('soil_health') },
    { label: t.nav.cropScanner, icon: Camera, onClick: () => setActiveSubModule('crop_scanner') },
    { label: t.nav.profile, icon: UserCircle2, onClick: () => setActiveSubModule('profile') },
    { label: t.nav.documents, icon: FolderLock, onClick: () => setActiveSubModule('documents') },
    { label: t.common.askAi, icon: Sparkles, onClick: () => openAiWithPrompt(`Which market should I compare for my ${primaryCrop} crop?`) },
    { label: 'Find Schemes', icon: Landmark, onClick: () => setActiveSubModule('schemes') },
    { label: 'Compare Markets', icon: TrendingUp, onClick: () => setActiveTab('market') },
    { label: 'Net Profit Calc', icon: Calculator, onClick: () => setActiveTab('market') },
    { label: 'Farm AI Report', icon: FileText, onClick: () => openAiWithPrompt('__GENERATE_REPORT__') },
  ];

  const activeAdviceSpeech = aiAdvisory
    ? `${aiAdvisory.headline}. ${aiAdvisory.recommendation} ${aiAdvisory.reasoning}`
    : defaultAdvisoryText;

  return (
    <div className="space-y-6">
      {/* 1. Welcome, Profile Switcher, Recent Farmer Registration & Location Summary */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0">
            <img
              src={DEMO_FARMER_AVATAR}
              alt={profile.fullName}
              referrerPolicy="no-referrer"
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {isPermanentDemoFarmerActive && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded bg-[#DCFCE7] text-[#166534] dark:bg-emerald-950/70 dark:text-emerald-300">
                    <ShieldCheck className="w-3 h-3 shrink-0" />
                    <span>{t.ecosystem.demoProfilePermanent}</span>
                  </span>
                )}
              </div>
              <h1 className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white break-words">
                {t.dashboard.welcome}, {profile.fullName}
              </h1>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                <button
                  type="button"
                  onClick={() => setActiveSubModule('location_intel')}
                  className="inline-flex items-center gap-1 text-[#15803D] dark:text-emerald-400 font-semibold hover:underline cursor-pointer text-left"
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {profile.village}, {profile.taluka}, {profile.district}
                  </span>
                </button>
                <span aria-hidden="true">·</span>
                <span>{profile.fpoMembership || 'Independent Farmer'}</span>
                {locationIntelligence && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{locationIntelligence.localClimateZone}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
            {/* Profile Switcher & Recent Farmer Registration */}
            <div className="space-y-1.5 min-w-0 sm:min-w-[220px]">
              <label htmlFor="dash-profile-switcher" className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                {t.ecosystem.profileSwitcher}
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <select
                  id="dash-profile-switcher"
                  value={activeFarmerId}
                  onChange={(e) => switchActiveFarmer(e.target.value)}
                  className="w-full sm:flex-1 min-w-0 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  <option value={INITIAL_DEMO_FARMER.uid}>
                    {INITIAL_DEMO_FARMER.fullName} (Demo)
                  </option>
                  {registeredFarmers.map((rf) => (
                    <option key={rf.id || rf.uid} value={rf.id || rf.uid}>
                      {rf.fullName} ({rf.village})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setActiveSubModule('register_farmer')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] whitespace-nowrap cursor-pointer shrink-0"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{t.ecosystem.recentFarmerReg}</span>
                </button>
              </div>
            </div>

            <div className="min-w-0 sm:min-w-[200px] space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-600 dark:text-slate-400">{t.dashboard.profileCompletion}</span>
                <span className="text-[#15803D] dark:text-emerald-400 tabular-nums">{completion.percentage}%</span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#15803D] rounded-full transition-all duration-300"
                  style={{ width: `${completion.percentage}%` }}
                />
              </div>
              <button
                type="button"
                onClick={() => setActiveSubModule('profile')}
                className="text-xs font-semibold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer"
              >
                Farm profile ({completion.completedCount}/{completion.totalCount})
              </button>
            </div>
          </div>
        </div>

        {/* 4 Compact KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-1">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.dashboard.totalLand}</div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              <AnimatedCounter value={profile.totalAreaAcres} decimals={1} suffix={` ${t.common.acres}`} />
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {profile.surveyGatNumber || 'Survey pending'} · {profile.irrigationType}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-1">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.dashboard.currentCrops}</div>
            <div className="text-lg font-bold text-slate-900 dark:text-white truncate">
              {profile.currentCrops.join(', ') || 'Not set'}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Est. {profile.expectedProductionQuintals} {t.common.quintals} · {profile.season}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-1">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.dashboard.activePools} / {t.dashboard.pendingOrders}
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {fpoPools.length} / {orders.filter((o) => o.status !== 'payment_credited').length}
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('fpo')}
              className="text-xs font-semibold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer"
            >
              View Indrayani FPO Pool
            </button>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-1">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.dashboard.bestNetMandi}</div>
            <div className="text-lg font-bold text-[#166534] dark:text-emerald-400">
              {bestMandi ? bestMandi.record.marketName : '—'}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
              {bestMandi
                ? `Est. ₹${bestMandi.breakdown.netCashInHand.toLocaleString('en-IN')} net (20 Qtl · Demo)`
                : ''}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Urgent Government Notices (Daily Schemes Banner) */}
      <DailySchemesBanner compact />

      {/* 3. Seasonal Farming Advisory */}
      <SeasonalAdvisoryPanel />

      {/* 4. Gemini AI Daily Market Advisory + Weather */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-[#FEF3C7]/45 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#92400E] dark:text-amber-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.dashboard.aiAdvisoryTitle}</h2>
            </div>
            <span className="text-xs font-semibold text-[#92400E] dark:text-amber-200 bg-[#FEF3C7] dark:bg-amber-900/50 px-2.5 py-1 rounded-md">
              {t.dashboard.aiInsightBadge}
            </span>
          </div>

          {aiAdvisory ? (
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{aiAdvisory.headline}</h3>
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{aiAdvisory.recommendation}</p>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{aiAdvisory.reasoning}</p>
              <div className="text-xs text-slate-600 dark:text-slate-400 pt-1">
                Sources: {aiAdvisory.dataSources.join(' · ')}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{defaultAdvisoryText}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Sources: Farmer Profile ({profile.village}, {primaryCrop}) · Demo Mandi Comparison · Transport Tariff Demo (₹16/km)
              </p>
            </div>
          )}

          {aiError && (
            <p className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg p-2.5">
              {aiError}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => (isSpeaking ? stopSpeech() : speechText(activeAdviceSpeech))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-amber-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {isSpeaking ? <VolumeX className="w-4 h-4 text-red-600" /> : <Volume2 className="w-4 h-4 text-[#92400E] dark:text-amber-400" />}
              <span>{isSpeaking ? 'Stop Audio' : t.dashboard.readAloud}</span>
            </button>

            <button
              type="button"
              disabled={aiLoading}
              onClick={fetchLiveGeminiAdvisory}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-700 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${aiLoading ? 'animate-spin' : ''}`} />
              <span>{aiLoading ? t.common.loading : t.dashboard.refreshAi}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('market')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] dark:text-emerald-400 hover:underline ml-auto cursor-pointer"
            >
              <span>Open Market Calculator</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Weather Highlights Card */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CloudSun className="w-5 h-5 text-[#D97706]" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.dashboard.weatherTitle}</h2>
              </div>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {weather.isLive ? 'Live API' : 'Status'}
              </span>
            </div>

            {weather.loading ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.common.loading}</p>
            ) : weather.available && weather.current ? (
              <div className="space-y-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">{weather.location}</div>
                <div className="flex items-baseline gap-4">
                  <div className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {weather.current.temperature_2m}°C
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    Humidity {weather.current.relative_humidity_2m}% · Rain {weather.current.precipitation} mm
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Source: {weather.source}</div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <div className="font-semibold text-slate-800 dark:text-white">{weather.location}</div>
                <p>{weather.reason || 'Live weather feed unavailable in this sandbox.'}</p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setActiveSubModule('weather')}
            className="text-xs font-semibold text-[#15803D] dark:text-emerald-400 hover:underline self-start cursor-pointer"
          >
            View detailed forecast & alerts
          </button>
        </div>
      </section>

      {/* 5. Today's Market Price Ticker */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">{t.dashboard.liveTicker}</h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Onion · Reference Demonstration Records (Not Live Verified Feed)
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {tickerRecords.map((rec) =>
            rec ? (
              <div
                key={rec.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{rec.marketName}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {rec.priceDate} · {rec.source}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-base font-bold text-[#166534] dark:text-emerald-400 tabular-nums">
                    ₹{rec.modalPrice.toLocaleString('en-IN')}/qtl
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    ₹{rec.minPrice}–₹{rec.maxPrice}
                  </div>
                </div>
              </div>
            ) : null
          )}
        </div>
      </section>

      {/* 6. Affordable Fertilizer & Biofertilizer Store Preview + 7. Nearby Transport Availability Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#15803D] dark:text-emerald-400" />
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {t.ecosystem.agriStoreTitle} (Price + Delivery)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveSubModule('agri_store')}
              className="text-xs font-bold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Open Smart Store →
            </button>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <img
              src={DEMO_STORE_IMG}
              alt="Biofertilizers and agricultural store inputs"
              className="w-14 h-14 rounded-lg object-cover shrink-0"
            />
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Compare nearby stores by true total cost (product price + delivery charge) for fertilizers, biofertilizers, organic inputs, and seeds.
            </p>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {storePreview.map((entry) => (
              <div key={entry.product.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 dark:text-white truncate">{entry.product.name}</div>
                  <div className="text-slate-500 dark:text-slate-400 truncate">
                    Best: {entry.bestOffer.sellerName} ({entry.bestOffer.distanceKm} km)
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-extrabold text-[#166534] dark:text-emerald-400 tabular-nums">
                    ₹{entry.totalEstimatedCostInr.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">Incl. delivery</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 7. Nearby Transport Availability Preview */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#D97706]" />
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {t.ecosystem.nearbyVehicles} (18 km Est.)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('transport')}
              className="text-xs font-bold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Compare All 6 Vehicles →
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {nearbyTransportPreview.map((quote) => (
              <div key={quote.listing.id} className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 dark:text-white">
                    {quote.listing.vehicleCategory} · {quote.listing.capacityTons}T
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 truncate">
                    {quote.listing.providerName} · {quote.listing.distanceFromFarmerKm} km away
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-extrabold text-slate-900 dark:text-white tabular-nums">
                    Est. ₹{quote.totalEstimatedCostInr.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-[#166534] dark:text-emerald-400">
                    {quote.sharedEstimatedCostInr
                      ? `Shared ~₹${quote.sharedEstimatedCostInr.toLocaleString('en-IN')}`
                      : 'Incl. loading & toll'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Soil Health Summary Card + 9. Crop Scan Quick Action Card + 10. FPO Collective Selling Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 8. Soil Health Summary */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-[#15803D] dark:text-emerald-400" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">{t.ecosystem.soilHealthTitle}</h2>
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {activeSoilReport?.sourceType === 'gemini_extracted' ? 'Uploaded Report' : 'Demo Card'}
              </span>
            </div>

            <img
              src={DEMO_SOIL_IMG}
              alt="Soil testing lab kit and sample"
              className="h-28 w-full object-cover rounded-xl"
            />

            {activeSoilReport ? (
              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                {activeSoilReport.summary}
              </p>
            ) : (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Upload your Soil Health Card PDF or photo for plain-language nutrient interpretation.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setActiveSubModule('soil_health')}
            className="w-full py-2 px-3 rounded-xl bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#166534] dark:text-emerald-300 text-xs font-bold hover:opacity-90 cursor-pointer"
          >
            Open Soil Intelligence
          </button>
        </div>

        {/* 9. Crop Scan Quick Action Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-[#D97706]" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">{t.ecosystem.cropScanTitle}</h2>
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] dark:bg-amber-900/50 dark:text-amber-200 tabular-nums">
                {cropScans.length} Scans
              </span>
            </div>

            <img
              src={DEMO_SCAN_IMG}
              alt="Farmer inspecting crop leaf health"
              className="h-28 w-full object-cover rounded-xl"
            />

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Upload a clear leaf, stem, or fruit photo for cautious Gemini Vision visual observations and IPM-first care steps (not a confirmed lab diagnosis).
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveSubModule('crop_scanner')}
            className="w-full py-2 px-3 rounded-xl bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] cursor-pointer"
          >
            {t.ecosystem.scanCropPhoto}
          </button>
        </div>

        {/* 10. FPO Collective Selling Preview */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#15803D] dark:text-emerald-400" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">{t.nav.collective}</h2>
              </div>
              <span className="text-[11px] font-bold text-[#166534] dark:text-emerald-400">
                +₹{featuredPool?.bonusPerQuintal ?? 250}/qtl Demo
              </span>
            </div>

            {featuredPool && (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="text-xs font-bold text-slate-900 dark:text-white">{featuredPool.poolTitle}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {featuredPool.fpoName} · Dispatch {featuredPool.dispatchDate}
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#15803D] rounded-full"
                    style={{ width: `${Math.min(100, Math.round((featuredPool.pooledTons / featuredPool.targetTons) * 100))}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                  <span>{featuredPool.pooledTons} / {featuredPool.targetTons} Tons</span>
                  <span>{featuredPool.interestedFarmersCount} Farmers</span>
                </div>
              </div>
            )}

            <p className="text-xs text-slate-600 dark:text-slate-400">
              Combine lots with nearby farmers to unlock bulk buyer bonuses and coordinated dispatch.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('fpo')}
            className="w-full py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Open FPO Collective Pools
          </button>
        </div>
      </section>

      {/* 10B. Farming Activities, Machinery & Direct Produce Marketplace Showcase */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 flex flex-col justify-between">
          <div className="space-y-2.5">
            <AgriPhoto
              src={DEMO_CROPS_CRATES_IMG}
              alt="Fresh harvested crops graded in crates ready for direct buyer offers"
              aspectClassName="aspect-[16/9]"
              badge="Direct Trade"
            />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{t.buyerPortal.produceMarketplaceNav}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Publish crop lots directly for buyers across India, negotiate offers, and confirm pickup transport.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveSubModule('produce_marketplace')}
            className="w-full py-2 px-3 rounded-xl bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] cursor-pointer"
          >
            Manage My Produce Listings &amp; Offers
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 flex flex-col justify-between">
          <div className="space-y-2.5">
            <AgriPhoto
              src={DEMO_IRRIGATION_IMG}
              alt="Drip irrigation and agricultural solar water pump in field"
              aspectClassName="aspect-[16/9]"
              badge="Irrigation & Water"
            />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Irrigation &amp; Smart Store</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Compare drip lines, sprinklers, solar water pumps, and PMKSY Per Drop More Crop subsidies.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveSubModule('agri_store')}
            className="w-full py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Explore Irrigation &amp; Inputs
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 flex flex-col justify-between">
          <div className="space-y-2.5">
            <AgriPhoto
              src={DEMO_TRACTOR_IMG}
              alt="Agricultural tractor and rotavator operating in Indian field"
              aspectClassName="aspect-[16/9]"
              badge="Equipment & Subsidy"
            />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Tractors, Rotavators &amp; CHC</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Check indicative SMAM / MahaDBT mechanization subsidies and nearby custom hiring machinery.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveSubModule('equipment')}
            className="w-full py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Open Equipment &amp; Subsidy Catalog
          </button>
        </div>
      </section>

      {/* 11. Notifications, Recent Activity & Quick Actions */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">{t.dashboard.quickActions}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.label}
                type="button"
                onClick={act.onClick}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 hover:bg-[#DCFCE7]/50 dark:hover:bg-emerald-950/50 hover:border-[#15803D]/30 text-left space-y-1.5 transition-colors cursor-pointer"
              >
                <Icon className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug">{act.label}</div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{t.dashboard.notificationsTitle}</h2>
            <button
              type="button"
              onClick={() => setActiveSubModule('notifications')}
              className="text-xs font-semibold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer"
            >
              View all & Email Alerts
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {notifications.slice(0, 3).map((n) => (
              <div key={n.id} className="py-3 first:pt-1 last:pb-1 space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{n.title}</span>
                  <span className="text-[11px] text-slate-400 shrink-0">{n.timestamp}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">{n.message}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{t.dashboard.recentActivity}</h2>
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className="text-xs font-semibold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Track orders
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {orders.slice(0, 3).map((ord) => (
              <div key={ord.id} className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {ord.id} · {ord.crop}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {ord.quantityQuintals} {t.common.quintals} · {ord.buyerName}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-[#166534] dark:text-emerald-400 tabular-nums">
                    ₹{ord.estimatedAmountInr.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">{ord.status.replace('_', ' ')}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

