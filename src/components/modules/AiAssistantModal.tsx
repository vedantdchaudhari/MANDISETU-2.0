import React, { useEffect, useState } from 'react';
import { Sparkles, Send, FileText, Printer, Volume2, RefreshCw, X, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  DEMO_AGRI_PRODUCTS,
  DEMO_TRANSPORT_PROVIDERS,
  GOVERNMENT_SCHEMES,
} from '../../data/demoData';
import { compareMandisByNetReturn } from '../../utils/mandiMath';
import { evaluateSchemeEligibility } from '../../utils/schemeEngine';
import {
  calculateTransparentTransportTotal,
  compareAgriStoreOffers,
  generateSeasonalRecommendations,
} from '../../utils/ecosystemEngines';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  reasoning?: string;
  sources?: string[];
  missingInfo?: string[];
  actionSteps?: string[];
}

const SAMPLE_PROMPTS = [
  'Which market should I compare for my onion crop?',
  'Based on my Soil Health Report, which biofertilizers or inputs should I prioritize?',
  'What is my seasonal farming plan for this month?',
  'Compare affordable fertilizer prices with delivery near me.',
  'Which transport vehicle gives the lowest total freight to Pune?',
  'Which government schemes may fit my farm?',
];

export const AiAssistantModal: React.FC = () => {
  const {
    isAiModalOpen,
    setAiModalOpen,
    aiInitialPrompt,
    language,
    t,
    profile,
    locationIntelligence,
    activeSoilReport,
    cropScans,
    documents,
    mandiPrices,
    weather,
    farmReport,
    setFarmReport,
    speechText,
  } = useApp();

  const [mode, setMode] = useState<'chat' | 'report'>('chat');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isAiModalOpen) return;
    if (aiInitialPrompt === '__GENERATE_REPORT__') {
      setMode('report');
    } else if (aiInitialPrompt) {
      setMode('chat');
      setInput(aiInitialPrompt);
    }
  }, [isAiModalOpen, aiInitialPrompt]);

  if (!isAiModalOpen) return null;

  const rankedComparisons = compareMandisByNetReturn(
    mandiPrices.filter((m) => m.commodity === (profile.currentCrops[0] || 'Onion')),
    { quantityValue: 20, quantityUnit: 'quintal', vehicleRatePerKm: 16 }
  );

  const schemeEvals = GOVERNMENT_SCHEMES.map((s) => ({
    name: s.name,
    ...evaluateSchemeEligibility(s, profile, documents),
  }));

  const seasonalPreview = generateSeasonalRecommendations(profile, activeSoilReport, weather);
  const storePreview = compareAgriStoreOffers(DEMO_AGRI_PRODUCTS, { filterMode: 'lowest_price' })
    .slice(0, 4)
    .map((e) => ({
      product: e.product.name,
      category: e.product.category,
      bestSeller: e.bestOffer.sellerName,
      totalCostInr: e.totalEstimatedCostInr,
    }));
  const transportPreview = DEMO_TRANSPORT_PROVIDERS.slice(0, 4).map((p) => {
    const q = calculateTransparentTransportTotal(p, 18);
    return {
      provider: p.providerName,
      vehicleCategory: p.vehicleCategory,
      capacityTons: p.capacityTons,
      estimatedTotal18KmInr: q.totalEstimatedCostInr,
    };
  });

  const handleSendChat = async (questionText?: string) => {
    const q = (questionText ?? input).trim();
    if (!q || busy) return;
    setErrorMsg('');
    setMessages((prev) => [...prev, { id: `u_${Date.now()}`, role: 'user', text: q }]);
    if (!questionText) setInput('');
    setBusy(true);

    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: q,
          history: messages.slice(-4).map((m) => ({ role: m.role, text: m.text })),
          profile,
          locationIntelligence,
          soilReportSummary: activeSoilReport
            ? {
                fileName: activeSoilReport.fileName,
                sourceType: activeSoilReport.sourceType,
                summary: activeSoilReport.summary,
                metrics: activeSoilReport.metrics,
              }
            : null,
          latestCropScan: cropScans[0]
            ? {
                crop: cropScans[0].crop,
                plantPart: cropScans[0].plantPart,
                observedSymptoms: cropScans[0].observedSymptoms,
                possibleCauses: cropScans[0].possibleCauses,
              }
            : null,
          seasonalPlan: seasonalPreview.recommendations.map((r) => ({
            season: r.season,
            cropOrActivity: r.cropOrActivity,
            sowingWindow: r.approximateSowingWindow,
          })),
          agriStoreTopOffers: storePreview,
          transportTopQuotes: transportPreview,
          marketComparisons: rankedComparisons.slice(0, 4).map((r) => ({
            market: r.record.marketName,
            distanceKm: r.record.distanceFromDefaultKm,
            modalPrice: r.record.modalPrice,
            netCashInHand20Qtl: r.breakdown.netCashInHand,
          })),
          schemes: schemeEvals,
          weather,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'AI PILOT request failed.');
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            text: data.answer,
            reasoning: data.reasoning,
            sources: data.sources,
            missingInfo: data.missingInfo,
            actionSteps: data.actionSteps,
          },
        ]);
      }
    } catch {
      setErrorMsg('Unable to reach server AI PILOT endpoint.');
    } finally {
      setBusy(false);
    }
  };

  const handleGenerateReport = async () => {
    setBusy(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/gemini/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          documents,
          soilSummary: activeSoilReport
            ? {
                fileName: activeSoilReport.fileName,
                summary: activeSoilReport.summary,
                metrics: activeSoilReport.metrics,
              }
            : null,
          marketComparisons: rankedComparisons.slice(0, 4).map((r) => ({
            market: r.record.marketName,
            distanceKm: r.record.distanceFromDefaultKm,
            modalPrice: r.record.modalPrice,
            netCashInHand20Qtl: r.breakdown.netCashInHand,
          })),
          schemes: schemeEvals,
          weather,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Report generation failed.');
      } else {
        setFarmReport(data);
      }
    } catch {
      setErrorMsg('Unable to reach server report endpoint.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#15803D] dark:text-emerald-400" />
            <div>
              <h2 id="ai-modal-title" className="text-base font-bold text-slate-900 dark:text-white">
                {t.ecosystem.aiPilotTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Grounded in {profile.fullName} · {profile.village} · {t.common.aiEstimate}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setMode('chat')}
                className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  mode === 'chat'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                AI PILOT Chat
              </button>
              <button
                type="button"
                onClick={() => setMode('report')}
                className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  mode === 'report'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Farm AI Report
              </button>
            </div>
            <button
              type="button"
              onClick={() => setAiModalOpen(false)}
              aria-label={t.common.close}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Grounded Ecosystem Context Strip */}
        <div className="px-5 py-2 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-2 text-[11px] text-slate-600 dark:text-slate-300 no-print">
          <span className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            Location: {profile.district} ({locationIntelligence ? 'Mapped' : 'Manual'})
          </span>
          <span className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            Soil Card: {activeSoilReport ? 'Loaded' : 'None'}
          </span>
          <span className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            Crop Scans: {cropScans.length}
          </span>
          <span className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            Season: {seasonalPreview.season}
          </span>
          <span className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            Weather: {weather.isLive ? 'Live' : 'Offline'}
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {errorMsg && (
            <div className="flex items-start gap-2 text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {mode === 'chat' ? (
            <div className="space-y-4">
              {messages.length === 0 && (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Ask AI PILOT about markets, soil health, crop scans, seasonal advice, agri store inputs, transport, or schemes:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SAMPLE_PROMPTS.map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => handleSendChat(sp)}
                        className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-[#DCFCE7]/50 dark:hover:bg-emerald-950/50 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer text-left"
                      >
                        {sp}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-2xl p-4 space-y-2 ${
                    msg.role === 'user'
                      ? 'bg-[#15803D] text-white ml-8'
                      : 'bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white mr-4'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                  {msg.reasoning && (
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      <strong>Reasoning:</strong> {msg.reasoning}
                    </p>
                  )}
                  {msg.actionSteps && msg.actionSteps.length > 0 && (
                    <ul className="list-disc pl-4 text-xs text-slate-700 dark:text-slate-300 space-y-0.5">
                      {msg.actionSteps.map((st) => (
                        <li key={st}>{st}</li>
                      ))}
                    </ul>
                  )}
                  {msg.sources && msg.sources.length > 0 && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <strong>Sources:</strong> {msg.sources.join(' · ')}
                    </p>
                  )}
                  {msg.missingInfo && msg.missingInfo.length > 0 && (
                    <p className="text-xs text-[#92400E] dark:text-amber-300">
                      <strong>Missing Info:</strong> {msg.missingInfo.join(', ')}
                    </p>
                  )}
                  {msg.role === 'assistant' && (
                    <button
                      type="button"
                      onClick={() => speechText(msg.text)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{t.dashboard.readAloud}</span>
                    </button>
                  )}
                </div>
              ))}

              {busy && <p className="text-xs text-slate-500 dark:text-slate-400">{t.common.loading}</p>}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 no-print">
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  Analyzes saved farm profile, {documents.length} documents, soil health summary, mandi net realization, and scheme eligibility.
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleGenerateReport}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
                    <span>{farmReport ? 'Regenerate Report' : t.common.generateReport}</span>
                  </button>
                  {farmReport && (
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>{t.common.downloadPdf}</span>
                    </button>
                  )}
                </div>
              </div>

              {farmReport ? (
                <div className="space-y-4 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 bg-slate-50/60 dark:bg-slate-800/50">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        MANDISETU 2.0 – My Farm AI Intelligence Report
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Generated: {farmReport.generatedAt.slice(0, 10)} · AI Estimate – Not Guaranteed
                      </p>
                    </div>
                    <FileText className="w-6 h-6 text-[#15803D] dark:text-emerald-400" />
                  </div>

                  {[
                    ['01. Farmer Summary', farmReport.farmerSummary],
                    ['02. Land Details', farmReport.landDetailsSummary],
                    ['03. Crop Information', farmReport.cropInformationSummary],
                    ['04. Farming Facilities', farmReport.farmingFacilitiesSummary],
                    ['07. Market Opportunities', farmReport.marketOpportunities],
                    ['08. Estimated Net Realization', farmReport.estimatedNetRealizationSummary],
                    ['10. Weather Information', farmReport.weatherInformationSummary],
                  ].map(([title, content]) => (
                    <div key={title} className="space-y-1">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{title}</div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{content}</p>
                    </div>
                  ))}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white mb-1">
                        05. Potentially Relevant Schemes
                      </div>
                      <ul className="list-disc pl-4 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                        {farmReport.potentiallyRelevantSchemes.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white mb-1">
                        06. Missing Document Checklist
                      </div>
                      <ul className="list-disc pl-4 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                        {farmReport.missingDocumentChecklist.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white mb-1">
                        09. Equipment Suggestions
                      </div>
                      <ul className="list-disc pl-4 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                        {farmReport.equipmentSuggestions.map((eq) => (
                          <li key={eq}>{eq}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white mb-1">
                        11. Recommended Next Actions
                      </div>
                      <ul className="list-disc pl-4 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                        {farmReport.recommendedNextActions.map((act) => (
                          <li key={act}>{act}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2">
                  <FileText className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-sm font-semibold text-slate-800 dark:text-white">
                    No Farm Intelligence Report generated yet
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Click "{t.common.generateReport}" above to analyze your saved profile and mandi data with Gemini AI.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Chat Input Footer */}
        {mode === 'chat' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat();
            }}
            className="p-4 border-t border-slate-200 dark:border-slate-800 flex gap-2 no-print"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask AI PILOT about soil, crops, agri store, transport, mandis, or schemes..."
              aria-label="Ask AI PILOT"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#15803D]"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="px-4 py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

