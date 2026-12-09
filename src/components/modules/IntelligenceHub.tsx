import React, { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  CloudSun,
  ExternalLink,
  Info,
  Mail,
  RefreshCw,
  Send,
  ShieldCheck,
  Sprout,
  Star,
  Wrench,
  Bell,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  CROP_INTELLIGENCE_GUIDES,
  DEMO_TRACTOR_IMG,
  EQUIPMENT_CATALOG,
  GOVERNMENT_SCHEMES,
  MAHARASHTRA_VILLAGES,
  getCropPhoto,
} from '../../data/demoData';
import { INDIA_STATES_AND_UTS } from '../../data/indiaLocations';
import { evaluateSchemeEligibility } from '../../utils/schemeEngine';
import { AgriPhoto } from '../AgriPhoto';
import { DailySchemesBanner } from './DailySchemesBanner';
import type { BuyerProfile, SavedSchemeNote } from '../../types';

export const SchemeFinderView: React.FC = () => {
  const { profile, documents, savedSchemes, saveSchemeNote } = useApp();
  const [editingNotes, setEditingNotes] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Government Scheme Finder</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Evaluates your saved farm profile ({profile.totalAreaAcres} acres · {profile.currentCrops.join(', ')}) and uploaded documents. Subsidy approval is never guaranteed.
        </p>
      </div>

      <DailySchemesBanner />

      <div className="space-y-4">
        {GOVERNMENT_SCHEMES.map((scheme) => {
          const evalRes = evaluateSchemeEligibility(scheme, profile, documents);
          const saved = savedSchemes[scheme.id];
          const noteDraft = editingNotes[scheme.id] ?? saved?.notes ?? '';

          const statusLabel =
            evalRes.status === 'potentially_eligible'
              ? 'Potentially Eligible'
              : evalRes.status === 'more_info_required'
              ? 'More Information Required'
              : 'Eligibility Conditions Not Met';

          const statusClass =
            evalRes.status === 'potentially_eligible'
              ? 'bg-[#DCFCE7] dark:bg-emerald-950/70 text-[#166534] dark:text-emerald-300'
              : evalRes.status === 'more_info_required'
              ? 'bg-[#FEF3C7] dark:bg-amber-950/60 text-[#92400E] dark:text-amber-300'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300';

          return (
            <div key={scheme.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {scheme.department} · Verified {scheme.lastVerifiedDate} · {scheme.source}
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{scheme.name}</h2>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-md ${statusClass}`}>{statusLabel}</span>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300">{scheme.purpose}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 rounded-xl p-4">
                <div className="space-y-1">
                  <div className="font-bold text-slate-800 dark:text-slate-200">Potential Benefits (Indicative)</div>
                  <p className="text-slate-600 dark:text-slate-400">{scheme.potentialBenefits}</p>
                </div>
                <div className="space-y-1">
                  <div className="font-bold text-slate-800 dark:text-slate-200">Required Documents</div>
                  <p className="text-slate-600 dark:text-slate-400">{scheme.requiredDocuments.join(' · ')}</p>
                </div>
                <div className="space-y-1 md:col-span-2">
                  <div className="font-bold text-slate-800 dark:text-slate-200">Application Process</div>
                  <p className="text-slate-600 dark:text-slate-400">{scheme.applicationProcess}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-xs">
                {evalRes.matchedReasons.length > 0 && (
                  <div className="text-[#166534] dark:text-emerald-400">
                    <strong>Matched:</strong> {evalRes.matchedReasons.join(' · ')}
                  </div>
                )}
                {evalRes.missingRequirements.length > 0 && (
                  <div className="text-[#92400E] dark:text-amber-300">
                    <strong>Missing / Action:</strong> {evalRes.missingRequirements.join(' · ')}
                  </div>
                )}
              </div>

              {/* Save & Notes */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-2.5 sm:items-center">
                <input
                  type="text"
                  value={noteDraft}
                  onChange={(e) => setEditingNotes((prev) => ({ ...prev, [scheme.id]: e.target.value }))}
                  placeholder="Personal application notes (e.g. applied via CSC on...)"
                  aria-label={`Application notes for ${scheme.name}`}
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs"
                />
                <select
                  aria-label={`Application status for ${scheme.name}`}
                  value={saved?.status ?? 'saved'}
                  onChange={(e) =>
                    saveSchemeNote(scheme.id, e.target.value as SavedSchemeNote['status'], noteDraft)
                  }
                  className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="saved">Saved</option>
                  <option value="applying">Preparing</option>
                  <option value="submitted">Submitted</option>
                </select>
                <button
                  type="button"
                  onClick={() => saveSchemeNote(scheme.id, saved?.status ?? 'saved', noteDraft)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{saved ? 'Update Note' : 'Save Scheme'}</span>
                </button>
                <a
                  href={scheme.officialLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-[#15803D] dark:hover:text-emerald-400 px-2 py-1"
                >
                  <span>Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const CropIntelligenceView: React.FC = () => {
  const { profile, setActiveTab, setActiveSubModule } = useApp();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Crop Intelligence</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Seasonal calendar, irrigation practices, harvest planning, and market insights aligned with Maharashtra crops ({profile.currentCrops.join(', ')}).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {CROP_INTELLIGENCE_GUIDES.map((guide) => (
          <div key={guide.crop} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between">
            <div>
              <AgriPhoto
                src={getCropPhoto(guide.crop)}
                alt={`${guide.crop} agricultural harvest`}
                aspectClassName="aspect-[16/7]"
                className="rounded-none border-0 border-b border-slate-200 dark:border-slate-800"
                badge={guide.seasons.split(',')[0]}
              />
              <div className="p-5 space-y-3">
                <div className="flex items-center gap-2 text-[#15803D] dark:text-emerald-400">
                  <Sprout className="w-5 h-5" />
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">{guide.crop}</h2>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed">
                  <div>
                    <strong>Seasons:</strong> {guide.seasons}
                  </div>
                  <div>
                    <strong>Harvest Window:</strong> {guide.harvestWindow}
                  </div>
                  <div>
                    <strong>Irrigation Guidance:</strong> {guide.irrigationGuidance}
                  </div>
                  <div>
                    <strong>Cultivation & Grading:</strong> {guide.cultivationNote}
                  </div>
                  <div>
                    <strong>Government Support:</strong> {guide.govtSupport}
                  </div>
                  <div className="p-3 rounded-xl bg-[#DCFCE7]/40 dark:bg-emerald-950/40 text-[#166534] dark:text-emerald-300">
                    <strong>Market Insight:</strong> {guide.marketInsight}
                  </div>
                </div>
              </div>
            </div>
            <div className="px-5 pb-5">
              <button
                type="button"
                onClick={() => {
                  setActiveSubModule(null);
                  setActiveTab('market');
                }}
                className="text-xs font-semibold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer"
              >
                Compare live demo rates for this crop
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const EquipmentFinderView: React.FC = () => {
  const { t } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const categories = ['All', ...new Set(EQUIPMENT_CATALOG.map((e) => e.category))];
  const visible =
    selectedCategory === 'All'
      ? EQUIPMENT_CATALOG
      : EQUIPMENT_CATALOG.filter((e) => e.category === selectedCategory);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Equipment &amp; Subsidy Finder</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Explore tractors, rotavators, water pumps, micro-irrigation, and protected cultivation equipment with indicative scheme links.
          </p>
        </div>
        {selectedCategory !== 'All' && (
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.buyerPortal.resetFilters}</span>
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              selectedCategory === cat
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visible.map((eq) => (
          <div key={eq.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between">
            <div>
              <AgriPhoto
                src={eq.imagePath || DEMO_TRACTOR_IMG}
                alt={eq.name}
                aspectClassName="aspect-[16/7]"
                className="rounded-none border-0 border-b border-slate-200 dark:border-slate-800"
                badge={eq.category}
              />
              <div className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">{eq.name}</h2>
                    {eq.indicativePriceNote && (
                      <div className="text-xs font-bold text-[#15803D] dark:text-emerald-400 mt-0.5">
                        {eq.indicativePriceNote}
                      </div>
                    )}
                  </div>
                  <Wrench className="w-5 h-5 text-[#15803D] dark:text-emerald-400 shrink-0" />
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{eq.uses}</p>
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  <strong>Farming Requirements:</strong> {eq.farmingRequirements}
                </div>
                <div className="p-3 rounded-xl bg-[#FEF3C7]/60 dark:bg-amber-950/40 text-xs text-[#92400E] dark:text-amber-300 space-y-1">
                  <div className="font-bold">{eq.relevantSubsidyScheme}</div>
                  <div>{eq.subsidyRangeNote}</div>
                </div>
              </div>
            </div>
            <div className="px-5 pb-5">
              <a
                href={eq.officialSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] dark:text-emerald-400 hover:underline"
              >
                <span>Official Scheme Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const WeatherInsightsView: React.FC = () => {
  const { weather, refreshWeather } = useApp();
  const [selectedLoc, setSelectedLoc] = useState(MAHARASHTRA_VILLAGES[0].label);

  const handleLocChange = (label: string) => {
    setSelectedLoc(label);
    const found = MAHARASHTRA_VILLAGES.find((v) => v.label === label);
    if (found) {
      refreshWeather(found.lat, found.lon, found.label);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Weather & Farm Alerts</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Live meteorological data via Open-Meteo API when network access is available. Never fabricates current weather.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Select weather location"
            value={selectedLoc}
            onChange={(e) => handleLocChange(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          >
            {MAHARASHTRA_VILLAGES.map((v) => (
              <option key={v.label} value={v.label}>
                {v.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => handleLocChange(selectedLoc)}
            className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            aria-label="Refresh weather"
          >
            <RefreshCw className={`w-4 h-4 ${weather.loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {weather.available && weather.current ? (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Temperature</div>
              <div className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                {weather.current.temperature_2m}°C
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Relative Humidity</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {weather.current.relative_humidity_2m}%
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Current Precipitation</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {weather.current.precipitation} mm
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Wind Speed</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {weather.current.wind_speed_10m} km/h
              </div>
            </div>
          </div>

          {weather.daily && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">4-Day Forecast ({weather.source})</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {weather.daily.time.map((dateStr, idx) => (
                  <div key={dateStr} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1 text-xs">
                    <div className="font-bold text-slate-900 dark:text-white">{dateStr}</div>
                    <div className="tabular-nums text-slate-700 dark:text-slate-300">
                      {weather.daily?.temperature_2m_min[idx]}°C – {weather.daily?.temperature_2m_max[idx]}°C
                    </div>
                    <div className="tabular-nums text-slate-600 dark:text-slate-400">
                      Rain: {weather.daily?.precipitation_sum[idx]} mm ({weather.daily?.precipitation_probability_max[idx]}%)
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <CloudSun className="w-5 h-5 text-[#D97706]" />
            <span>Live Weather Feed Unavailable</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {weather.reason || 'External meteorological API is unreachable in this environment. No synthetic weather readings are shown.'}
          </p>
        </div>
      )}
    </div>
  );
};

export const BuyerDirectoryView: React.FC = () => {
  const { t, session, buyers, allIndiaBuyers, buyerRequirements, postBuyerRequirement, requestBuyerQuote } = useApp();
  const isBuyer = session?.role === 'buyer';

  const [stateFilter, setStateFilter] = useState<string>('All');
  const [verifiedFilter, setVerifiedFilter] = useState<'all' | 'verified' | 'unverified'>('all');
  const [commodity, setCommodity] = useState('Onion');
  const [grade, setGrade] = useState('Grade A');
  const [quantityTons, setQuantityTons] = useState(15);
  const [targetPrice, setTargetPrice] = useState(2650);
  const [location, setLocation] = useState('Pune APMC Hub');
  const [quoteStatus, setQuoteStatus] = useState('');

  const filteredIndiaBuyers = allIndiaBuyers.filter((b) => {
    if (stateFilter !== 'All' && b.state !== stateFilter) return false;
    if (verifiedFilter === 'verified' && b.verificationStatus !== 'verified') return false;
    if (verifiedFilter === 'unverified' && b.verificationStatus === 'verified') return false;
    return true;
  });

  const handleResetBuyerFilters = () => {
    setStateFilter('All');
    setVerifiedFilter('all');
  };

  const handlePostReq = async (e: React.FormEvent) => {
    e.preventDefault();
    await postBuyerRequirement({
      buyerName: session?.displayName || 'Buyer',
      organization: 'Sahyadri Fresh Retail Supply (Demo)',
      location,
      commodity,
      grade,
      quantityTons,
      targetPricePerQuintal: targetPrice,
      status: 'open',
    });
    setQuoteStatus(`Posted bulk requirement for ${quantityTons} Tons of ${commodity}.`);
  };

  const handleQuote = (b: BuyerProfile) => {
    requestBuyerQuote(b, b.requiredCommodities[0] || 'Onion', 5);
    setQuoteStatus(`Quotation request sent to ${b.organization} (Demonstration Workflow).`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">India-Wide Buyer Discovery Directory</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Connect directly with regional &amp; national agricultural buyers across India. Demo profiles and KYC statuses are labeled transparently.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter buyers by state"
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-slate-100"
          >
            <option value="All">All States &amp; UTs (India)</option>
            {INDIA_STATES_AND_UTS.map((s) => (
              <option key={s.state} value={s.state}>
                {s.state}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter buyers by verification status"
            value={verifiedFilter}
            onChange={(e) => setVerifiedFilter(e.target.value as 'all' | 'verified' | 'unverified')}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-slate-100"
          >
            <option value="all">All KYC Statuses</option>
            <option value="verified">Verified Demo Only</option>
            <option value="unverified">Unverified / Pending</option>
          </select>
          <button
            type="button"
            onClick={handleResetBuyerFilters}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.buyerPortal.resetFilters}</span>
          </button>
        </div>
      </div>

      {quoteStatus && (
        <div className="flex items-center gap-2 bg-[#DCFCE7] dark:bg-emerald-950/60 border border-[#15803D]/30 text-[#166534] dark:text-emerald-300 rounded-xl p-3.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{quoteStatus}</span>
        </div>
      )}

      {/* India-Wide Registered & National Buyers Directory */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredIndiaBuyers.map((ib) => (
          <div key={ib.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded ${
                    ib.verificationStatus === 'verified'
                      ? 'bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#166534] dark:text-emerald-300'
                      : 'bg-[#FEF3C7] dark:bg-amber-950/60 text-[#92400E] dark:text-amber-300'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{ib.verificationStatus === 'verified' ? 'Verified Buyer (Demo)' : 'Demo / Unverified'}</span>
                </span>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{ib.businessType}</span>
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">{ib.organization}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {ib.buyerName} · {ib.city}, {ib.district}, {ib.state} ({ib.pinCode})
              </p>
              <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1">
                <div>
                  <strong>Crops Sought:</strong> {ib.requiredCommodities.join(', ')}
                </div>
                <div className="tabular-nums">
                  <strong>Requirement Volume:</strong> ~{ib.requiredQuantityTons} Tons
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setQuoteStatus(`Direct enquiry shared with ${ib.organization} (${ib.state}) — manage offers in Direct Produce Marketplace.`)}
              className="w-full py-2 px-3 rounded-lg bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] cursor-pointer"
            >
              Connect with {ib.state} Buyer
            </button>
          </div>
        ))}
      </div>

      {/* Buyer Role Bulk Requirement Form */}
      {isBuyer && (
        <form onSubmit={handlePostReq} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Post Bulk Commodity Requirement (Buyer Portal)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <select
              value={commodity}
              onChange={(e) => setCommodity(e.target.value)}
              aria-label="Commodity"
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              {['Onion', 'Tomato', 'Soybean', 'Wheat', 'Pomegranate'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              aria-label="Grade"
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value="Grade A">Grade A</option>
              <option value="FAQ">FAQ</option>
            </select>
            <input
              type="number"
              min={1}
              value={quantityTons}
              onChange={(e) => setQuantityTons(Number(e.target.value))}
              aria-label="Quantity in tons"
              placeholder="Tons"
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
            />
            <input
              type="number"
              min={500}
              value={targetPrice}
              onChange={(e) => setTargetPrice(Number(e.target.value))}
              aria-label="Target price per quintal"
              placeholder="₹/Qtl"
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
            />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              aria-label="Delivery location"
              placeholder="Location"
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#D97706] text-white text-xs font-bold hover:bg-[#B45309] cursor-pointer"
          >
            Publish Bulk Requirement
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {buyers.map((buyer) => (
          <div key={buyer.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded ${
                    buyer.verificationStatus === 'verified'
                      ? 'bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#166534] dark:text-emerald-300'
                      : 'bg-[#FEF3C7] dark:bg-amber-950/60 text-[#92400E] dark:text-amber-300'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {buyer.verificationStatus === 'verified' ? 'Verified Buyer (Demo)' : 'Unverified (Demo)'}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                  <Star className="w-3.5 h-3.5 text-[#D97706]" />
                  {buyer.rating}
                </span>
              </div>

              <h2 className="text-base font-bold text-slate-900 dark:text-white">{buyer.organization}</h2>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Contact: {buyer.name} · {buyer.location}
              </div>

              <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1 pt-1">
                <div>
                  <strong>Commodities:</strong> {buyer.requiredCommodities.join(', ')}
                </div>
                <div className="tabular-nums">
                  <strong>Monthly Demand:</strong> ~{buyer.quantityRequirementTons} Tons
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  GST: {buyer.gstVerified ? 'Checked (Demo)' : 'Pending'} · Mandi License:{' '}
                  {buyer.mandiLicenseVerified ? 'Checked (Demo)' : 'Not Verified'}
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => handleQuote(buyer)}
                className="flex-1 py-2 px-3 rounded-lg bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] cursor-pointer"
              >
                Request Quote
              </button>
              <button
                type="button"
                onClick={() => handleQuote(buyer)}
                className="py-2 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Connect
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Posted Bulk Requirements List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">Live Bulk Procurement Requirements ({buyerRequirements.length})</h2>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {buyerRequirements.map((r) => (
            <div key={r.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-bold text-slate-900 dark:text-white">
                  {r.commodity} ({r.grade}) · {r.quantityTons} Tons
                </span>
                <span className="text-slate-500 dark:text-slate-400 ml-2">
                  {r.organization} · {r.location}
                </span>
              </div>
              <span className="font-bold text-[#166534] dark:text-emerald-400 tabular-nums">
                Target ₹{r.targetPricePerQuintal.toLocaleString('en-IN')}/qtl
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>Buyer profiles shown above are demonstration profiles illustrating GST/APMC license verification workflows.</span>
      </div>
    </div>
  );
};

export const NotificationsView: React.FC = () => {
  const {
    t,
    notifications,
    markAllNotificationsRead,
    savedMarkets,
    setActiveTab,
    setActiveSubModule,
    notificationPrefs,
    updateNotificationPrefs,
    profile,
  } = useApp();

  const [emailInput, setEmailInput] = useState(notificationPrefs.emailAddress || profile.email || '');
  const [consent, setConsent] = useState(notificationPrefs.emailConsent);
  const [cats, setCats] = useState({
    marketAlerts: notificationPrefs.marketAlerts,
    schemeAlerts: notificationPrefs.schemeAlerts,
    seasonalAlerts: notificationPrefs.seasonalAlerts,
    transportAlerts: notificationPrefs.transportAlerts,
  });
  const [prefSavedMsg, setPrefSavedMsg] = useState('');
  const [testEmailStatus, setTestEmailStatus] = useState('');
  const [sendingTest, setSendingTest] = useState(false);

  const handleSavePrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateNotificationPrefs({
      emailConsent: consent,
      emailAddress: emailInput.trim(),
      ...cats,
    });
    setPrefSavedMsg(
      consent
        ? 'Email alert preferences saved with explicit opt-in consent.'
        : 'Email alert opt-out saved. Only in-app alerts will appear.'
    );
    setTimeout(() => setPrefSavedMsg(''), 4000);
  };

  const handleSendTestAlert = async () => {
    setTestEmailStatus('');
    if (!consent || !emailInput.trim()) {
      setTestEmailStatus('Please enter a valid email address and check explicit opt-in consent first.');
      return;
    }
    setSendingTest(true);
    try {
      const res = await fetch('/api/notifications/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailConsent: consent,
          emailAddress: emailInput.trim(),
          subject: `MANDISETU 2.0 Farmer Alert — ${profile.district} (${profile.currentCrops[0] || 'Farm'})`,
          body: `Namaskar ${profile.fullName}, this is your opted-in alert check for ${profile.village}, ${profile.taluka}. Review Mandi prices & active schemes in MANDISETU.`,
          category: 'schemeAlerts',
        }),
      });
      const data = (await res.json()) as {
        sent?: boolean;
        configured?: boolean;
        message?: string;
        error?: string;
      };
      setTestEmailStatus(
        data.message || data.error || 'Email alert check processed (SMTP unconfigured falls back to in-app logging).'
      );
    } catch {
      setTestEmailStatus('Could not reach email notification endpoint.');
    } finally {
      setSendingTest(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Notification Center & Saved Markets
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Updates on your FPO pools, transport slots, bookmarked mandis, and opt-in farmer email alerts.
          </p>
        </div>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          Mark all read
        </button>
      </div>

      {/* Opt-In Email Notifications Card */}
      <form
        onSubmit={handleSavePrefs}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <Mail className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
          <span>{t.ecosystem.emailAlertsTitle}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label htmlFor="notif-email" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Farmer Email Address
            </label>
            <input
              id="notif-email"
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="farmer@example.com"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
            />
          </div>

          <label className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-[#15803D]"
            />
            <span>
              <strong>Explicit Opt-In Consent:</strong> I want to receive optional agricultural price, scheme, and seasonal alerts via email.
            </span>
          </label>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { key: 'marketAlerts' as const, label: 'Mandi Price Alerts' },
            { key: 'schemeAlerts' as const, label: 'Govt Scheme Alerts' },
            { key: 'seasonalAlerts' as const, label: 'Seasonal Crop Alerts' },
            { key: 'transportAlerts' as const, label: 'Shared Transport' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={cats[item.key]}
                onChange={(e) => setCats((prev) => ({ ...prev, [item.key]: e.target.checked }))}
                className="rounded border-slate-300 text-[#15803D]"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] cursor-pointer"
          >
            Save Alert Preferences
          </button>
          <button
            type="button"
            disabled={sendingTest}
            onClick={handleSendTestAlert}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-60"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{sendingTest ? 'Sending...' : 'Send Test Alert'}</span>
          </button>
        </div>

        {prefSavedMsg && (
          <p className="text-xs font-semibold text-[#166534] dark:text-emerald-400">{prefSavedMsg}</p>
        )}
        {testEmailStatus && (
          <div className="p-3 rounded-xl bg-[#FEF3C7]/70 dark:bg-amber-950/40 border border-[#D97706]/30 text-xs text-[#92400E] dark:text-amber-300">
            {testEmailStatus}
          </div>
        )}
      </form>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">Saved Mandis ({savedMarkets.length})</h2>
        <div className="flex flex-wrap gap-2">
          {savedMarkets.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setActiveSubModule(null);
                setActiveTab('market');
              }}
              className="px-3 py-1.5 rounded-lg bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#166534] dark:text-emerald-300 text-xs font-semibold cursor-pointer"
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
        {notifications.map((n) => (
          <div key={n.id} className="p-4 flex items-start gap-3">
            <Bell className={`w-4 h-4 mt-0.5 shrink-0 ${n.read ? 'text-slate-400' : 'text-[#D97706]'}`} />
            <div className="flex-1 space-y-0.5">
              <div className="flex justify-between gap-2">
                <span className="text-sm font-bold text-slate-900 dark:text-white">{n.title}</span>
                <span className="text-xs text-slate-400">{n.timestamp}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">{n.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
