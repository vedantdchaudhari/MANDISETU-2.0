import React, { useState } from 'react';
import { Users, Plus, CheckCircle2, Info, X, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEMO_FPO_IMG, DEMO_WAREHOUSE_IMG } from '../../data/demoData';
import { AgriPhoto } from '../AgriPhoto';
import type { FpoPool } from '../../types';

export const FpoPoolTab: React.FC = () => {
  const {
    t,
    session,
    fpoPools,
    contributions,
    contributeToPool,
    createFpoPool,
    updateFpoPoolStatus,
    buyerRequirements,
    canManageDemoReset,
    setActiveSubModule,
  } = useApp();

  const isFpoAdmin = session?.role === 'fpo_admin';

  const [selectedPoolId, setSelectedPoolId] = useState<string | null>(null);
  const [contribCrop, setContribCrop] = useState('Onion');
  const [contribTons, setContribTons] = useState<number>(2.5);
  const [successMsg, setSuccessMsg] = useState('');

  // FPO Admin new pool modal
  const [showNewPoolForm, setShowNewPoolForm] = useState(false);
  const [newPoolTitle, setNewPoolTitle] = useState('');
  const [newCommodity, setNewCommodity] = useState('Onion');
  const [newTargetTons, setNewTargetTons] = useState(20);
  const [newBonus, setNewBonus] = useState(220);

  const activePool = fpoPools.find((p) => p.id === selectedPoolId) || null;

  const handleOpenContribute = (pool: FpoPool) => {
    setSelectedPoolId(pool.id);
    setContribCrop(pool.commodity);
    setContribTons(2.0);
  };

  const handleSubmitContribution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePool || contribTons <= 0) return;
    await contributeToPool(activePool.id, contribCrop, contribTons);
    setSuccessMsg(
      `Submitted ${contribTons} Tons of ${contribCrop} to ${activePool.poolTitle}. Pooled total and order tracker updated.`
    );
    setSelectedPoolId(null);
  };

  const handleCreatePool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPoolTitle.trim()) return;
    await createFpoPool({
      fpoName: 'Indrayani Valley Agro Producer Co. Ltd.',
      poolTitle: newPoolTitle.trim(),
      commodity: newCommodity,
      grade: 'Grade A',
      targetTons: Math.max(5, newTargetTons),
      bonusPerQuintal: Math.max(0, newBonus),
      referenceMandiPrice: 2460,
      status: 'open',
      dispatchDate: '2026-12-20',
    });
    setNewPoolTitle('');
    setShowNewPoolForm(false);
    setSuccessMsg('Created new FPO collective selling pool.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{t.fpo.title}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.fpo.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canManageDemoReset && (
            <button
              type="button"
              onClick={() => setActiveSubModule('demo_reset')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs font-semibold hover:bg-red-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.buyerPortal.resetDemoData}</span>
            </button>
          )}
          {isFpoAdmin && (
            <button
              type="button"
              onClick={() => setShowNewPoolForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-emerald-700 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-emerald-600 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.fpo.createPoolBtn}</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-start gap-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 text-xs text-slate-600 dark:text-slate-400">
        <Info className="w-4 h-4 text-[#15803D] dark:text-emerald-400 shrink-0 mt-0.5" />
        <span>
          <strong>{t.common.demonstrationData}:</strong> Quantities, member counts, and bulk bonuses below illustrate FPO
          collective lot aggregation workflows.
        </span>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 bg-[#DCFCE7] dark:bg-emerald-950/60 border border-[#15803D]/30 text-[#166534] dark:text-emerald-300 rounded-xl p-3.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* FPO Admin Create Pool Panel */}
      {isFpoAdmin && showNewPoolForm && (
        <form
          onSubmit={handleCreatePool}
          className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl p-5 space-y-4"
        >
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">{t.fpo.adminControls} · New Pool</h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              value={newPoolTitle}
              onChange={(e) => setNewPoolTitle(e.target.value)}
              placeholder="Pool Title (e.g. Maval Red Onion Lot #4)"
              required
              className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
            />
            <select
              value={newCommodity}
              onChange={(e) => setNewCommodity(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              {['Onion', 'Tomato', 'Soybean', 'Wheat', 'Pomegranate'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={5}
              value={newTargetTons}
              onChange={(e) => setNewTargetTons(Number(e.target.value))}
              placeholder="Target Tons"
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <label htmlFor="pool-bonus">Target Bulk Bonus (₹/qtl):</label>
              <input
                id="pool-bonus"
                type="number"
                value={newBonus}
                onChange={(e) => setNewBonus(Number(e.target.value))}
                className="w-24 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowNewPoolForm(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold cursor-pointer"
              >
                Create Pool
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Active FPO Pools */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {fpoPools.map((pool) => {
          const pct = Math.min(100, Math.round((pool.pooledTons / pool.targetTons) * 100));
          return (
            <div key={pool.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {pool.fpoName} · {pool.commodity} ({pool.grade})
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{pool.poolTitle}</h2>
                </div>
                <span className="text-xs font-bold text-[#166534] dark:text-emerald-300 bg-[#DCFCE7] dark:bg-emerald-950/60 px-2.5 py-1 rounded-md capitalize">
                  {pool.status}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-400">
                    {t.fpo.pooledQty}: <strong className="text-slate-900 dark:text-white tabular-nums">{pool.pooledTons} Tons</strong> /{' '}
                    <span className="tabular-nums">{pool.targetTons} Tons</span>
                  </span>
                  <span className="text-[#15803D] dark:text-emerald-400 font-bold tabular-nums">{pct}%</span>
                </div>
                <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#15803D] dark:bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{t.fpo.bulkBonus}</div>
                  <div className="font-bold text-[#166534] dark:text-emerald-300 tabular-nums">+₹{pool.bonusPerQuintal}/qtl</div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Farmers Joined</div>
                  <div className="font-bold text-slate-900 dark:text-white tabular-nums">{pool.interestedFarmersCount}</div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Target Dispatch</div>
                  <div className="font-semibold text-slate-700 dark:text-slate-300">{pool.dispatchDate}</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleOpenContribute(pool)}
                  className="px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] transition-colors cursor-pointer"
                >
                  {t.fpo.contributeBtn}
                </button>

                {isFpoAdmin && (
                  <div className="flex items-center gap-2">
                    <label htmlFor={`status-${pool.id}`} className="text-xs text-slate-500 dark:text-slate-400">
                      Status:
                    </label>
                    <select
                      id={`status-${pool.id}`}
                      value={pool.status}
                      onChange={(e) => updateFpoPoolStatus(pool.id, e.target.value as FpoPool['status'])}
                      className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    >
                      {(['open', 'filling', 'locked', 'dispatched', 'completed'] as const).map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Buyer Bulk Requirements & FPO Showcase */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Active Bulk Buyer Requirements (Demo)</h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {buyerRequirements.map((req) => (
              <div key={req.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {req.commodity} ({req.grade}) · {req.quantityTons} Tons
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {req.organization} · {req.location}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-[#166534] dark:text-emerald-400 tabular-nums">
                    Target ₹{req.targetPricePerQuintal.toLocaleString('en-IN')}/qtl
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 capitalize">{req.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col">
          <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-800">
            <AgriPhoto
              src={DEMO_FPO_IMG}
              alt="FPO coordinator and farmer inspecting produce"
              aspectClassName="aspect-[4/3]"
              className="rounded-none border-0"
              badge="FPO Grading"
            />
            <AgriPhoto
              src={DEMO_WAREHOUSE_IMG}
              alt="Agricultural warehouse bulk grain & produce loading"
              aspectClassName="aspect-[4/3]"
              className="rounded-none border-0"
              badge="Warehouse Dispatch"
            />
          </div>
          <div className="p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#15803D] dark:text-emerald-400">
              <Users className="w-4 h-4" />
              <span>Recent Farmer Contributions ({contributions.length})</span>
            </div>
            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              {contributions.slice(0, 3).map((c) => (
                <div key={c.id} className="flex justify-between">
                  <span>
                    {c.farmerName} ({c.village})
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                    {c.quantityTons} T {c.crop}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contribute Your Produce Modal */}
      {activePool && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contrib-title"
        >
          <form
            onSubmit={handleSubmitContribution}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="contrib-title" className="text-lg font-bold text-slate-900 dark:text-white">
                  {t.fpo.contributeBtn}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{activePool.poolTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPoolId(null)}
                aria-label={t.common.close}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 space-y-1">
              <div>FPO: {activePool.fpoName}</div>
              <div>
                Current Pool: {activePool.pooledTons} / {activePool.targetTons} Tons
              </div>
              <div className="text-[#166534] dark:text-emerald-400 font-semibold">
                Indicative Bulk Bonus: +₹{activePool.bonusPerQuintal}/Quintal (Demo)
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="contrib-crop" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Crop
                </label>
                <input
                  id="contrib-crop"
                  type="text"
                  value={contribCrop}
                  onChange={(e) => setContribCrop(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                />
              </div>

              <div>
                <label htmlFor="contrib-qty" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Quantity (Tons · 1 Ton = 10 Quintals)
                </label>
                <input
                  id="contrib-qty"
                  type="number"
                  step={0.5}
                  min={0.5}
                  max={50}
                  value={contribTons}
                  onChange={(e) => setContribTons(Math.max(0.5, Number(e.target.value)))}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedPoolId(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] cursor-pointer"
              >
                {t.fpo.submitContribution}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
