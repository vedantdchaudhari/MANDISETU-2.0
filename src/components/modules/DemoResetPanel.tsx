import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, History, RotateCcw, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const DemoResetPanel: React.FC = () => {
  const {
    t,
    canManageDemoReset,
    resetDemoData,
    demoResetLogs,
    registeredFarmers,
  } = useApp();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  if (!canManageDemoReset) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900 rounded-2xl p-6 space-y-2">
        <div className="flex items-center gap-2 text-red-700 dark:text-red-400 font-bold text-sm">
          <ShieldAlert className="w-5 h-5" />
          <span>Authorized Admin / Demo Management Role Required</span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Demo data reset controls are strictly restricted to FPO Admin / authorized demonstration administrators and are never exposed to ordinary farmer accounts.
        </p>
      </div>
    );
  }

  const handleConfirmReset = async () => {
    const res = await resetDemoData();
    setConfirmOpen(false);
    if (res.ok) {
      setStatusMessage(
        `Original demonstration data restored cleanly. Preserved ${registeredFarmers.length} custom registered farmer profile(s) and all user documents.`
      );
    } else {
      setStatusMessage(res.reason || 'Reset denied.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#D97706] dark:text-amber-400">
          Admin &amp; Demo Management Console
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
          Demonstration Environment Reset &amp; Audit Log
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Restore Rajesh Deshmukh&apos;s baseline demonstration records, demo buyers, FPO pools, produce listings, and orders for clean presentations without touching real registered users.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 space-y-1.5">
            <div className="font-bold text-[#166534] dark:text-emerald-300">Restored When Reset Runs</div>
            <ul className="list-disc list-inside text-slate-700 dark:text-slate-300 space-y-1">
              <li>Rajesh Deshmukh active demo farmer profile &amp; baseline demo documents</li>
              <li>Demo buyers, buyer requirements, and India-wide sample listings</li>
              <li>Initial FPO collective selling pools &amp; pool contributions</li>
              <li>Initial demonstration produce offers, direct orders &amp; transport bookings</li>
            </ul>
          </div>
          <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 space-y-1.5">
            <div className="font-bold text-[#92400E] dark:text-amber-300">Strictly Preserved (Never Deleted)</div>
            <ul className="list-disc list-inside text-slate-700 dark:text-slate-300 space-y-1">
              <li>All custom registered farmers ({registeredFarmers.length} saved separately)</li>
              <li>Real uploaded user documents, soil lab reports, and crop scans</li>
              <li>Non-demo buyer registrations and non-demo produce listings</li>
              <li>Timestamped audit log of reset operations</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t.buyerPortal.resetDemoData}</span>
          </button>

          {statusMessage && (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#166534] dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>
      </div>

      {/* Audit Trail */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <History className="w-4 h-4 text-[#15803D]" />
          <span>Demo Reset Audit Log ({demoResetLogs.length})</span>
        </div>
        {demoResetLogs.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No reset actions recorded in this session yet.
          </p>
        ) : (
          <div className="space-y-2">
            {demoResetLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">{log.adminName}</span>{' '}
                  restored {log.restoredModules.length} demo modules (preserved {log.preservedCustomFarmersCount} custom farmer profile(s)).
                </div>
                <span className="text-[11px] text-slate-500 tabular-nums">{log.resetAt}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirmation Dialog */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-confirm-title"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
              <div>
                <h3 id="reset-confirm-title" className="text-base font-bold text-slate-900 dark:text-white">
                  Confirm Demonstration Reset
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  {t.buyerPortal.resetConfirmQuestion}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                Yes, Restore Demo Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
