import React, { useState } from 'react';
import { FileText, Upload, Eye, Trash2, RefreshCw, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { DocumentCategory, FarmDocument } from '../../types';

const CATEGORY_LABELS: Record<DocumentCategory, string> = {
  '7_12_utara': '7/12 Utara',
  '8a_utara': '8A Utara',
  land_record: 'Land Records',
  farmer_certificate: 'Farmer Certificates',
  scheme_doc: 'Scheme Documents',
  crop_doc: 'Crop Documents',
  other: 'Other Agricultural Docs',
};

export const DocumentVault: React.FC = () => {
  const { t, documents, addDocument, replaceDocument, deleteDocument } = useApp();
  const [filterCat, setFilterCat] = useState<'all' | DocumentCategory>('all');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('7_12_utara');
  const [notes, setNotes] = useState('');
  const [consentChecked, setConsentChecked] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [previewDoc, setPreviewDoc] = useState<FarmDocument | null>(null);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!consentChecked) {
      setErrorMsg('Please confirm consent for private document processing.');
      return;
    }
    if (!selectedFile) {
      setErrorMsg('Please choose a PDF or image file to upload.');
      return;
    }
    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];
    if (!allowedTypes.includes(selectedFile.type)) {
      setErrorMsg('Only PDF, PNG, JPG, or WEBP files are supported.');
      return;
    }

    let previewDataUrl: string | undefined;
    if (selectedFile.type.startsWith('image/') && selectedFile.size <= 1_500_000) {
      previewDataUrl = await new Promise<string | undefined>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : undefined);
        reader.onerror = () => resolve(undefined);
        reader.readAsDataURL(selectedFile);
      });
    }

    await addDocument({
      category,
      title: title.trim() || selectedFile.name,
      fileName: selectedFile.name,
      mimeType: selectedFile.type,
      sizeBytes: selectedFile.size,
      uploadStatus: 'uploaded_unverified',
      notes: notes.trim(),
      previewDataUrl,
    });

    setTitle('');
    setNotes('');
    setSelectedFile(null);
  };

  const handleReplaceFile = async (docId: string, file: File | undefined) => {
    if (!file) return;
    await replaceDocument(docId, {
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      uploadStatus: 'pending_review',
    });
  };

  const visibleDocs =
    filterCat === 'all' ? documents : documents.filter((d) => d.category === filterCat);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">MY FARM DOCUMENTS</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Private agricultural document vault for 7/12 Utara, 8A Utara, land records, and scheme files.
        </p>
      </div>

      <div className="flex items-start gap-2.5 bg-[#DCFCE7]/50 dark:bg-emerald-950/50 border border-[#15803D]/25 rounded-xl p-4 text-xs text-[#166534] dark:text-emerald-300">
        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
        <p>
          <strong>Privacy & Honesty Notice:</strong> Documents are private to your account. Uploaded files are marked
          <strong> Uploaded (Unverified)</strong>—MANDISETU does not claim official revenue verification unless confirmed by an authorized government portal. Do not upload Aadhaar numbers, OTPs, or banking passwords.
        </p>
      </div>

      {/* Upload Form */}
      <form onSubmit={handleUpload} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">{t.common.uploadDocument}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="doc-cat" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Category
            </label>
            <select
              id="doc-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as DocumentCategory)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="doc-title" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Document Title
            </label>
            <input
              id="doc-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 7/12 Utara Gat 142"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
            />
          </div>
          <div>
            <label htmlFor="doc-file" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Select PDF or Image
            </label>
            <input
              id="doc-file"
              type="file"
              accept=".pdf,image/png,image/jpeg,image/webp"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-600 dark:text-slate-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-800 dark:file:text-slate-200 file:font-semibold"
            />
          </div>
        </div>

        <div>
          <label htmlFor="doc-notes" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
            Notes (optional)
          </label>
          <input
            id="doc-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Revenue circle or scheme reference"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
          />
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={consentChecked}
            onChange={(e) => setConsentChecked(e.target.checked)}
            className="rounded border-slate-300 text-[#15803D]"
          />
          <span>I consent to storing this agricultural document privately in my vault for scheme readiness checks.</span>
        </label>

        {errorMsg && <p className="text-xs text-red-700 dark:text-red-400 font-medium">{errorMsg}</p>}

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>{t.common.uploadDocument}</span>
        </button>
      </form>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setFilterCat('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
            filterCat === 'all' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          All ({documents.length})
        </button>
        {(Object.keys(CATEGORY_LABELS) as DocumentCategory[]).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              filterCat === cat ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Document Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleDocs.map((doc) => (
          <div key={doc.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-[#15803D] dark:text-emerald-400" />
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {CATEGORY_LABELS[doc.category]} · {doc.uploadedAt}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{doc.title}</h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {doc.fileName} · {(doc.sizeBytes / 1024).toFixed(1)} KB
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-[#92400E] dark:text-amber-300 bg-[#FEF3C7] dark:bg-amber-950/60 px-2 py-0.5 rounded">
                {doc.uploadStatus === 'pending_review' ? 'Pending Review' : 'Uploaded · Unverified'}
              </span>
            </div>

            {doc.notes && <p className="text-xs text-slate-600 dark:text-slate-400">{doc.notes}</p>}

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setPreviewDoc(doc)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>

              <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Replace</span>
                <input
                  type="file"
                  accept=".pdf,image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => handleReplaceFile(doc.id, e.target.files?.[0])}
                />
              </label>

              <button
                type="button"
                onClick={() => deleteDocument(doc.id)}
                aria-label={`Delete ${doc.title}`}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 ml-auto cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Document Preview Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{previewDoc.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {previewDoc.fileName} · {previewDoc.mimeType}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                aria-label={t.common.close}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {previewDoc.previewDataUrl ? (
              <img
                src={previewDoc.previewDataUrl}
                alt={previewDoc.title}
                className="max-h-80 w-full object-contain rounded-xl border border-slate-200 dark:border-slate-700"
              />
            ) : (
              <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center space-y-2">
                <FileText className="w-10 h-10 text-[#15803D] dark:text-emerald-400 mx-auto" />
                <div className="text-sm font-semibold text-slate-900 dark:text-white">{previewDoc.fileName}</div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  PDF/document metadata stored privately. Category: {CATEGORY_LABELS[previewDoc.category]}.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
