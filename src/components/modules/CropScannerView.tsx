import React, { useState } from 'react';
import {
  Camera,
  Upload,
  AlertTriangle,
  ShieldCheck,
  History,
  Sparkles,
  CheckCircle2,
  Stethoscope,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEMO_SCAN_IMG } from '../../data/demoData';
import type { CropScanResult } from '../../types';

const PLANT_PARTS: CropScanResult['plantPart'][] = ['Leaf', 'Stem', 'Fruit', 'Root', 'Whole Plant'];

function imageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.readAsDataURL(file);
  });
}

export const CropScannerView: React.FC = () => {
  const { t, language, profile, cropScans, saveCropScan } = useApp();
  const [crop, setCrop] = useState(profile.currentCrops[0] || 'Onion');
  const [plantPart, setPlantPart] = useState<CropScanResult['plantPart']>('Leaf');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [scanning, setScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeResult, setActiveResult] = useState<CropScanResult | null>(cropScans[0] ?? null);

  const handleFileChange = async (file: File | undefined) => {
    setErrorMsg('');
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorMsg('Please select a JPG, PNG, or WEBP crop photo.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Photo must be under 5 MB.');
      return;
    }
    setSelectedFile(file);
    const dataUrl = await imageToDataUrl(file);
    setPreviewUrl(dataUrl);
  };

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!selectedFile || !previewUrl) {
      setErrorMsg('Please upload or capture a clear photo of the affected plant part.');
      return;
    }

    setScanning(true);
    try {
      const res = await fetch('/api/gemini/crop-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageData: previewUrl,
          mimeType: selectedFile.type,
          crop,
          plantPart,
          profile,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not inspect crop photo.');
        return;
      }

      const record: CropScanResult = {
        id: `scan_${Date.now()}`,
        ownerId: profile.uid,
        crop: data.crop || crop,
        plantPart: (data.plantPart || plantPart) as CropScanResult['plantPart'],
        createdAt: new Date().toISOString().slice(0, 10),
        observedSymptoms: data.observedSymptoms || '',
        possibleCauses: Array.isArray(data.possibleCauses) ? data.possibleCauses : [],
        confidenceAndUncertainty: data.confidenceAndUncertainty || '',
        additionalInfoNeeded: Array.isArray(data.additionalInfoNeeded) ? data.additionalInfoNeeded : [],
        safeImmediateSteps: Array.isArray(data.safeImmediateSteps) ? data.safeImmediateSteps : [],
        preventiveMeasures: Array.isArray(data.preventiveMeasures) ? data.preventiveMeasures : [],
        expertConsultationAdvice: data.expertConsultationAdvice || '',
        imagePreviewUrl: previewUrl.length < 300_000 ? previewUrl : undefined,
        isAiEstimate: true,
      };
      await saveCropScan(record);
      setActiveResult(record);
    } catch {
      setErrorMsg('Network error reaching Gemini Vision inspection service.');
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-5 sm:p-6 space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D] dark:text-emerald-400 uppercase tracking-wide">
              <Camera className="w-3.5 h-3.5" />
              <span>{t.ecosystem.cropScanTitle}</span>
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Crop Photo Visual Observation &amp; IPM Assistant
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Select your crop and plant part, upload or capture a daylight photo, and get structured visual observations, possible stress causes, and safe Integrated Pest Management (IPM) next steps.
            </p>
          </div>
          <div className="lg:col-span-4 h-40 lg:h-auto bg-slate-100 dark:bg-slate-800">
            <img
              src={DEMO_SCAN_IMG}
              alt="Crop leaf close-up inspection"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Strict Diagnostic Honesty Banner */}
      <div className="flex items-start gap-2.5 bg-[#FEF3C7]/70 dark:bg-amber-950/50 border border-[#D97706]/30 rounded-xl p-4 text-xs text-[#92400E] dark:text-amber-300">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
        <div>
          <strong>Visual Observation Only — Not a Confirmed Lab Diagnosis:</strong> A single smartphone photo cannot definitively confirm fungal, bacterial, viral, or nutrient disorders. Safe preventive &amp; IPM steps are prioritized; always verify before spraying chemicals with your local Krishi Vigyan Kendra (KVK) or Agriculture Officer.
        </div>
      </div>

      {/* Upload & Scan Form */}
      <form
        onSubmit={handleScan}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="scan-crop" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              1. Select Crop
            </label>
            <select
              id="scan-crop"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
            >
              {['Onion', 'Tomato', 'Soybean', 'Wheat', 'Pomegranate', 'Sugarcane', 'Cotton'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="scan-part" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              2. Select Plant Part
            </label>
            <select
              id="scan-part"
              value={plantPart}
              onChange={(e) => setPlantPart(e.target.value as CropScanResult['plantPart'])}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
            >
              {PLANT_PARTS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="scan-file" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              3. Upload / Capture Photo (JPG/PNG)
            </label>
            <input
              id="scan-file"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
              className="w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-800 dark:file:text-slate-200 file:font-semibold"
            />
          </div>
        </div>

        {previewUrl && (
          <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <img src={previewUrl} alt="Selected crop specimen" className="w-20 h-20 object-cover rounded-lg" />
            <div className="text-xs text-slate-600 dark:text-slate-300">
              <div className="font-bold text-slate-900 dark:text-white">{selectedFile?.name}</div>
              <div>
                Crop: {crop} · Plant Part: {plantPart}
              </div>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-xl p-3">
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={scanning}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] disabled:opacity-60 cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>{scanning ? t.common.loading : t.ecosystem.scanCropPhoto}</span>
        </button>
      </form>

      {/* 8-Section Structured Observation Result */}
      {activeResult && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#92400E] dark:text-amber-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Visual Observation · Not a Confirmed Diagnosis</span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                {activeResult.crop} ({activeResult.plantPart}) — {activeResult.createdAt}
              </h2>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded bg-[#DCFCE7] dark:bg-emerald-950 text-[#166534] dark:text-emerald-300">
              Saved to Scan History
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <div className="font-bold text-slate-900 dark:text-white">1. Observed Visual Symptoms</div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{activeResult.observedSymptoms}</p>
            </div>

            <div className="p-4 rounded-xl bg-[#FEF3C7]/40 dark:bg-amber-950/30 border border-[#D97706]/30 space-y-1.5">
              <div className="font-bold text-[#92400E] dark:text-amber-300">
                2. Possible Causes (Visual Hypotheses Only)
              </div>
              <ul className="list-disc list-inside text-slate-700 dark:text-slate-300 space-y-1">
                {activeResult.possibleCauses.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <div className="font-bold text-slate-900 dark:text-white">3. Confidence &amp; Uncertainty</div>
              <p className="text-slate-700 dark:text-slate-300">{activeResult.confidenceAndUncertainty}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <div className="font-bold text-slate-900 dark:text-white">4. Extra Field Information Needed</div>
              <ul className="list-disc list-inside text-slate-700 dark:text-slate-300 space-y-1">
                {activeResult.additionalInfoNeeded.map((info) => (
                  <li key={info}>{info}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-[#DCFCE7]/40 dark:bg-emerald-950/30 border border-[#15803D]/25 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-[#166534] dark:text-emerald-300">
                <ShieldCheck className="w-4 h-4" />
                <span>5. Safe Immediate Steps (IPM-First)</span>
              </div>
              <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                {activeResult.safeImmediateSteps.map((s) => (
                  <li key={s} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <div className="font-bold text-slate-900 dark:text-white">6. Preventive Cultural Measures</div>
              <ul className="list-disc list-inside text-slate-700 dark:text-slate-300 space-y-1">
                {activeResult.preventiveMeasures.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 flex items-start gap-2.5 text-xs text-sky-900 dark:text-sky-200">
            <Stethoscope className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong>7. When to Consult KVK / Agriculture Expert:</strong> {activeResult.expertConsultationAdvice}
            </div>
          </div>
        </div>
      )}

      {/* 8. MY CROP SCAN HISTORY */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <History className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
          <span>8. {t.ecosystem.scanHistory} ({cropScans.length})</span>
        </div>
        {cropScans.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No saved crop photo scans yet. Upload a clear plant photo above to inspect and save it to your farm history.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {cropScans.map((scan) => (
              <button
                key={scan.id}
                type="button"
                onClick={() => setActiveResult(scan)}
                className="text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#15803D] bg-slate-50 dark:bg-slate-800/50 space-y-1 cursor-pointer transition-colors"
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
                  <span>
                    {scan.crop} ({scan.plantPart})
                  </span>
                  <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">{scan.createdAt}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{scan.observedSymptoms}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
