import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Calendar,
  CloudRain,
  Landmark,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Sprout,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { generateSeasonalRecommendations } from '../../utils/ecosystemEngines';
import type { SeasonalRecommendation } from '../../types';

export const SeasonalAdvisoryPanel: React.FC = () => {
  const {
    t,
    language,
    profile,
    activeSoilReport,
    weather,
    savedSeasonalPlans,
    toggleSaveSeasonalPlan,
    setActiveSubModule,
  } = useApp();

  const localPlan = useMemo(
    () => generateSeasonalRecommendations(profile, activeSoilReport, weather),
    [profile, activeSoilReport, weather]
  );

  const [geminiRecs, setGeminiRecs] = useState<SeasonalRecommendation[] | null>(null);
  const [geminiMissingPrompt, setGeminiMissingPrompt] = useState<string>('');
  const [loadingGemini, setLoadingGemini] = useState(false);
  const [geminiError, setGeminiError] = useState('');
  const [showCompletePlanModal, setShowCompletePlanModal] = useState(false);

  const activeRecs = geminiRecs ?? localPlan.recommendations;

  const handleRefreshLivePlan = async () => {
    setLoadingGemini(true);
    setGeminiError('');
    try {
      const res = await fetch('/api/gemini/seasonal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          soilSummary: activeSoilReport
            ? {
                fileName: activeSoilReport.fileName,
                summary: activeSoilReport.summary,
                metrics: activeSoilReport.metrics,
              }
            : null,
          weather,
          season: localPlan.season,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGeminiError(data.error || 'Could not generate live Gemini seasonal plan.');
      } else if (Array.isArray(data.recommendations)) {
        const mapped: SeasonalRecommendation[] = data.recommendations.map(
          (item: Omit<SeasonalRecommendation, 'id' | 'season' | 'disclaimerNote'>, idx: number) => ({
            id: `gemini_seas_${localPlan.season}_${idx}`,
            season: localPlan.season,
            cropOrActivity: item.cropOrActivity,
            varietyOrInputGuidance: item.varietyOrInputGuidance,
            reasonForRecommendation: item.reasonForRecommendation,
            approximateSowingWindow: item.approximateSowingWindow,
            waterAndIrrigationRequirement: item.waterAndIrrigationRequirement,
            estimatedCostRangeNote: item.estimatedCostRangeNote,
            governmentSupportNote: item.governmentSupportNote,
            riskFactorsAndCare: item.riskFactorsAndCare,
            disclaimerNote:
              'Gemini AI Seasonal Advisory – Yield, rainfall, and profit are never guaranteed. Verify locally.',
            missingDetailsPrompt: data.missingDetailsPrompt || undefined,
          })
        );
        setGeminiRecs(mapped);
        setGeminiMissingPrompt(data.missingDetailsPrompt || '');
      }
    } catch {
      setGeminiError('Network error while contacting server seasonal planning endpoint.');
    } finally {
      setLoadingGemini(false);
    }
  };

  return (
    <section
      aria-labelledby="seasonal-advisory-heading"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sprout className="w-5 h-5 text-[#15803D] dark:text-emerald-400" />
            <h2 id="seasonal-advisory-heading" className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {t.ecosystem.seasonalTitle} ({localPlan.season})
            </h2>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-[#FEF3C7] text-[#92400E] dark:bg-amber-900/40 dark:text-amber-200">
              {geminiRecs ? 'Gemini AI Plan (Estimate)' : 'Rule-Based + Farm Context'}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Tailored for {profile.village}, {profile.district} · {profile.totalAreaAcres} {t.common.acres} ·{' '}
            {activeSoilReport ? `Soil card: ${activeSoilReport.fileName}` : 'No personal soil test uploaded yet'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={loadingGemini}
            onClick={handleRefreshLivePlan}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingGemini ? 'animate-spin' : ''}`} />
            <span>{loadingGemini ? t.common.loading : 'Live Gemini Seasonal Plan'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCompletePlanModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.ecosystem.viewCompletePlan}</span>
          </button>
        </div>
      </div>

      {/* Missing Details Prompt */}
      {(localPlan.missingDetails.length > 0 || geminiMissingPrompt) && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FEF3C7]/60 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-3.5 text-xs text-[#92400E] dark:text-amber-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>Confirm details for sharper recommendations:</strong>{' '}
              {geminiMissingPrompt || localPlan.missingDetails.join(' · ')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveSubModule('location_intel')}
            className="font-bold underline cursor-pointer shrink-0"
          >
            Verify Location & Farm Info
          </button>
        </div>
      )}

      {geminiError && (
        <div className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl p-3">
          {geminiError}
        </div>
      )}

      {/* Recommendation Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {activeRecs.slice(0, 3).map((rec) => {
          const isSaved = savedSeasonalPlans.some((p) => p.id === rec.id);
          return (
            <article
              key={rec.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#DCFCE7] text-[#166534] dark:bg-emerald-950/60 dark:text-emerald-300">
                    {rec.season} Season
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleSaveSeasonalPlan(rec)}
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg border cursor-pointer ${
                      isSaved
                        ? 'bg-[#DCFCE7] border-[#15803D]/30 text-[#166534] dark:bg-emerald-900/40 dark:text-emerald-200'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                    <span>{isSaved ? 'Saved' : t.ecosystem.saveRecommendation}</span>
                  </button>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {rec.cropOrActivity}
                </h3>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {rec.reasonForRecommendation}
                </p>

                <div className="space-y-1.5 text-[11px] text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-200/80 dark:border-slate-700">
                  <div>
                    <strong className="text-slate-800 dark:text-slate-200">Inputs / Variety:</strong>{' '}
                    {rec.varietyOrInputGuidance}
                  </div>
                  <div className="flex items-start gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#15803D] dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-800 dark:text-slate-200">Sowing:</strong> {rec.approximateSowingWindow}
                    </span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <CloudRain className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-800 dark:text-slate-200">Water:</strong> {rec.waterAndIrrigationRequirement}
                    </span>
                  </div>
                  <div>
                    <strong className="text-slate-800 dark:text-slate-200">Indicative Cost:</strong>{' '}
                    {rec.estimatedCostRangeNote}
                  </div>
                  <div className="flex items-start gap-1.5">
                    <Landmark className="w-3.5 h-3.5 text-[#D97706] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-800 dark:text-slate-200">Scheme Support:</strong>{' '}
                      {rec.governmentSupportNote}
                    </span>
                  </div>
                  <div>
                    <strong className="text-slate-800 dark:text-slate-200">Risks & Care:</strong>{' '}
                    {rec.riskFactorsAndCare}
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/80 dark:border-slate-700">
                {rec.disclaimerNote}
              </div>
            </article>
          );
        })}
      </div>

      {/* Complete Seasonal Plan Modal */}
      {showCompletePlanModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="complete-seasonal-modal-title"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-4xl w-full max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div>
                <h3 id="complete-seasonal-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
                  {t.ecosystem.viewCompletePlan} · {localPlan.season} ({profile.village})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {profile.fullName} · {profile.totalAreaAcres} Acres · {profile.irrigationType}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCompletePlanModal(false)}
                aria-label={t.common.close}
                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {activeRecs.map((rec, index) => {
                const isSaved = savedSeasonalPlans.some((p) => p.id === rec.id);
                return (
                  <div
                    key={rec.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-base font-bold text-slate-900 dark:text-white">
                        0{index + 1}. {rec.cropOrActivity}
                      </h4>
                      <button
                        type="button"
                        onClick={() => toggleSaveSeasonalPlan(rec)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] cursor-pointer"
                      >
                        {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                        <span>{isSaved ? 'Saved to Farm Plan' : t.ecosystem.saveRecommendation}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-300">
                      <div>
                        <strong className="text-slate-900 dark:text-white">1. Season:</strong> {rec.season}
                      </div>
                      <div>
                        <strong className="text-slate-900 dark:text-white">2. Sowing Window:</strong>{' '}
                        {rec.approximateSowingWindow}
                      </div>
                      <div className="md:col-span-2">
                        <strong className="text-slate-900 dark:text-white">3. Variety & Input Guidance:</strong>{' '}
                        {rec.varietyOrInputGuidance}
                      </div>
                      <div className="md:col-span-2">
                        <strong className="text-slate-900 dark:text-white">4. Why Recommended:</strong>{' '}
                        {rec.reasonForRecommendation}
                      </div>
                      <div>
                        <strong className="text-slate-900 dark:text-white">5. Water & Irrigation:</strong>{' '}
                        {rec.waterAndIrrigationRequirement}
                      </div>
                      <div>
                        <strong className="text-slate-900 dark:text-white">6. Estimated Cost Range:</strong>{' '}
                        {rec.estimatedCostRangeNote}
                      </div>
                      <div>
                        <strong className="text-slate-900 dark:text-white">7. Govt Scheme Link:</strong>{' '}
                        {rec.governmentSupportNote}
                      </div>
                      <div>
                        <strong className="text-slate-900 dark:text-white">8. Risk & Field Care:</strong>{' '}
                        {rec.riskFactorsAndCare}
                      </div>
                    </div>

                    {rec.missingDetailsPrompt && (
                      <div className="text-xs text-[#92400E] dark:text-amber-300 font-medium">
                        9. Missing Info: {rec.missingDetailsPrompt}
                      </div>
                    )}

                    <div className="flex items-start gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-700">
                      <ShieldAlert className="w-3.5 h-3.5 text-[#D97706] shrink-0 mt-0.5" />
                      <span>{rec.disclaimerNote}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
