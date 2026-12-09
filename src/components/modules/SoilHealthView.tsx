import React, { useState } from 'react';
import {
  FlaskConical,
  Upload,
  Sparkles,
  Printer,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  FileSpreadsheet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEMO_SOIL_IMG, SAMPLE_DEMO_SOIL_REPORT } from '../../data/demoData';
import type { SoilHealthReport, SoilMetricStatus } from '../../types';

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

function getStatusBadgeClass(status: SoilMetricStatus): string {
  switch (status) {
    case 'Low':
      return 'bg-[#FEF3C7] dark:bg-amber-950/70 text-[#92400E] dark:text-amber-300 border-[#D97706]/30';
    case 'Adequate':
      return 'bg-[#DCFCE7] dark:bg-emerald-950/70 text-[#166534] dark:text-emerald-300 border-[#15803D]/30';
    case 'High':
      return 'bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 border-sky-300 dark:border-sky-800';
    default:
      return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700';
  }
}

function getBarWidth(status: SoilMetricStatus): string {
  switch (status) {
    case 'Low':
      return '32%';
    case 'Adequate':
      return '68%';
    case 'High':
      return '92%';
    default:
      return '0%';
  }
}

export const SoilHealthView: React.FC = () => {
  const {
    t,
    language,
    profile,
    activeFarmerId,
    soilReports,
    activeSoilReport,
    saveSoilReport,
    setActiveSubModule,
  } = useApp();

  const [selectedReportId, setSelectedReportId] = useState<string>(activeSoilReport?.id || '');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showPrintableReport, setShowPrintableReport] = useState(false);

  const displayedReport: SoilHealthReport | null =
    soilReports.find((r) => r.id === selectedReportId) || activeSoilReport || soilReports[0] || null;

  const handleUploadAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!selectedFile) {
      setErrorMsg('Please select a Soil Health Card PDF or image (JPG/PNG/WEBP) under 5 MB.');
      return;
    }
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(selectedFile.type)) {
      setErrorMsg('Only PDF, JPG, PNG, or WEBP files are supported.');
      return;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      setErrorMsg('File size must be under 5 MB.');
      return;
    }

    setAnalyzing(true);
    try {
      const base64Data = await fileToBase64(selectedFile);
      const res = await fetch('/api/gemini/soil-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileData: base64Data,
          mimeType: selectedFile.type,
          fileName: selectedFile.name,
          profile,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not analyze soil report.');
        return;
      }

      const newReport: SoilHealthReport = {
        id: `soil_${Date.now()}`,
        ownerId: profile.uid,
        farmProfileId: activeFarmerId,
        fileName: selectedFile.name,
        uploadedAt: new Date().toISOString().slice(0, 10),
        sourceType: 'gemini_extracted',
        labNote: data.labNote || 'Gemini extracted Soil Health Report',
        metrics: Array.isArray(data.metrics) ? data.metrics : [],
        summary: data.summary || '',
        fertilizerAndOrganicGuidance: Array.isArray(data.fertilizerAndOrganicGuidance)
          ? data.fertilizerAndOrganicGuidance
          : [],
        disclaimer: data.disclaimer || SAMPLE_DEMO_SOIL_REPORT.disclaimer,
      };
      await saveSoilReport(newReport);
      setSelectedReportId(newReport.id);
      setSelectedFile(null);
    } catch {
      setErrorMsg('Network error reaching Soil Analysis AI service.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleLoadSample = async () => {
    setErrorMsg('');
    const sampleCopy: SoilHealthReport = {
      ...SAMPLE_DEMO_SOIL_REPORT,
      id: `soil_sample_${Date.now()}`,
      farmProfileId: activeFarmerId,
      ownerId: profile.uid,
    };
    await saveSoilReport(sampleCopy);
    setSelectedReportId(sampleCopy.id);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-5 sm:p-6 space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D] dark:text-emerald-400 uppercase tracking-wide">
              <FlaskConical className="w-3.5 h-3.5" />
              <span>{t.ecosystem.soilHealthTitle}</span>
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Soil Health Card Extraction &amp; Nutrient Intelligence
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Upload your PDF or photo Soil Health Report. Missing parameters stay marked{' '}
              <strong>Not Available</strong>—we never invent soil test numbers or alter lab units.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleLoadSample}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#D97706]" />
                <span>{t.ecosystem.loadSampleSoil}</span>
              </button>
              {displayedReport && (
                <button
                  type="button"
                  onClick={() => setShowPrintableReport((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-emerald-700 text-white text-xs font-bold hover:bg-slate-800 dark:hover:bg-emerald-600 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{t.ecosystem.generateSoilReport}</span>
                </button>
              )}
            </div>
          </div>
          <div className="lg:col-span-4 h-44 lg:h-auto bg-slate-100 dark:bg-slate-800">
            <img
              src={DEMO_SOIL_IMG}
              alt="Soil health laboratory testing"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleUploadAnalyze}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 no-print"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{t.ecosystem.uploadSoilReport}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Supports PDF, JPG, PNG, WEBP up to 5 MB · Analyzed securely via Gemini AI
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="file"
              aria-label="Choose Soil Report File"
              accept=".pdf,image/jpeg,image/png,image/webp"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-800 dark:file:text-slate-200 file:font-semibold"
            />
            <button
              type="submit"
              disabled={analyzing}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] disabled:opacity-60 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>{analyzing ? t.common.loading : 'Analyze with Gemini AI'}</span>
            </button>
          </div>
        </div>
        {errorMsg && (
          <div className="flex items-start gap-2 text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-xl p-3">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
      </form>

      {/* Report Selector Tabs if multiple */}
      {soilReports.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 no-print">
          {soilReports.map((rep) => (
            <button
              key={rep.id}
              type="button"
              onClick={() => setSelectedReportId(rep.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                displayedReport?.id === rep.id
                  ? 'bg-[#15803D] border-[#15803D] text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {rep.fileName} ({rep.uploadedAt})
            </button>
          ))}
        </div>
      )}

      {displayedReport ? (
        <div className="space-y-6">
          {/* Plain-Language "What does this mean for my farm?" Card */}
          <div className="bg-[#FEF3C7]/60 dark:bg-amber-950/40 border border-[#D97706]/30 rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#92400E] dark:text-amber-300">
                <Sparkles className="w-4 h-4" />
                <span>What does this soil report mean for my farm?</span>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-white/80 dark:bg-slate-900 text-slate-700 dark:text-slate-300">
                {displayedReport.sourceType === 'sample_demo'
                  ? 'Sample Demo Report'
                  : 'Gemini Extracted Report'}
              </span>
            </div>
            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              {displayedReport.summary}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">{displayedReport.labNote}</p>
          </div>

          {/* Visual Nutrient Health Dashboard */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {displayedReport.metrics.map((metric) => (
              <div
                key={metric.key}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-1">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{metric.label}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getStatusBadgeClass(
                      metric.status
                    )}`}
                  >
                    {metric.status}
                  </span>
                </div>
                <div className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {metric.value !== null ? `${metric.value} ${metric.unit}` : 'Not Available'}
                </div>
                <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      metric.status === 'Adequate'
                        ? 'bg-[#15803D]'
                        : metric.status === 'Low'
                          ? 'bg-[#D97706]'
                          : metric.status === 'High'
                            ? 'bg-sky-600'
                            : 'bg-slate-300'
                    }`}
                    style={{ width: getBarWidth(metric.status) }}
                  />
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Ref: {metric.referenceRange}</div>
              </div>
            ))}
          </div>

          {/* Organic & Fertilizer Priority Guidance */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Balanced Organic, Biofertilizer &amp; Nutrient Guidance
              </h2>
              <button
                type="button"
                onClick={() => setActiveSubModule('agri_store')}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer no-print"
              >
                <span>Compare Matching Inputs in Smart Agri Store</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
              {displayedReport.fertilizerAndOrganicGuidance.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
              {displayedReport.disclaimer}
            </p>
          </div>

          {/* Printable Soil Health Summary Report */}
          {showPrintableReport && (
            <div className="bg-white dark:bg-slate-900 border-2 border-[#15803D] rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    MANDISETU 2.0 · Soil Health Advisory Report
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Farmer: {profile.fullName} · {profile.village}, {profile.district} · File: {displayedReport.fileName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-print inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{t.common.downloadPdf}</span>
                </button>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">{displayedReport.summary}</p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                {displayedReport.metrics.map((m) => (
                  <div key={m.key} className="p-2 rounded border border-slate-200 dark:border-slate-700">
                    <div className="font-semibold text-slate-900 dark:text-white">{m.label}</div>
                    <div className="tabular-nums text-slate-700 dark:text-slate-300">
                      {m.value !== null ? `${m.value} ${m.unit}` : 'Not Available'} ({m.status})
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
          <FlaskConical className="w-10 h-10 text-[#15803D] mx-auto" />
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            No Soil Report Uploaded for This Farm Profile Yet
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Upload your lab PDF or photo above to extract N-P-K, pH, EC, and micronutrients, or load the sample demonstration report.
          </p>
        </div>
      )}
    </div>
  );
};
