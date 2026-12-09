import React, { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, Info, RotateCcw, Sparkles, TrendingUp } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  DEMO_PRODUCE_IMG,
  MAHARASHTRA_VILLAGES,
  TRANSPORT_VEHICLES,
  getCropPhoto,
} from '../../data/demoData';
import { INDIA_STATES_AND_UTS } from '../../data/indiaLocations';
import { compareMandisByNetReturn } from '../../utils/mandiMath';
import { AgriPhoto } from '../AgriPhoto';
import { AnimatedCounter } from '../AnimatedCounter';
import type { MandiPriceRecord } from '../../types';

export const MarketProfitTab: React.FC = () => {
  const { t, mandiPrices, savedMarkets, toggleSavedMarket, openAiWithPrompt } = useApp();

  const [commodity, setCommodity] = useState<MandiPriceRecord['commodity']>('Onion');
  const [grade, setGrade] = useState<'ALL' | 'Grade A' | 'FAQ'>('ALL');
  const [quantityValue, setQuantityValue] = useState<number>(20);
  const [quantityUnit, setQuantityUnit] = useState<'quintal' | 'ton'>('quintal');
  const [selectedState, setSelectedState] = useState<string>('Maharashtra');
  const [selectedVillage, setSelectedVillage] = useState(MAHARASHTRA_VILLAGES[0].label);
  const [vehicleId, setVehicleId] = useState<string>('eicher');
  const [isSharedTransport, setIsSharedTransport] = useState(false);
  const [hamaliPerQuintal, setHamaliPerQuintal] = useState<number>(18);
  const [cessPercent, setCessPercent] = useState<number>(1.5);
  const [otherExpensesInr, setOtherExpensesInr] = useState<number>(150);

  const handleResetFilters = () => {
    setCommodity('Onion');
    setGrade('ALL');
    setQuantityValue(20);
    setQuantityUnit('quintal');
    setSelectedState('Maharashtra');
    setSelectedVillage(MAHARASHTRA_VILLAGES[0].label);
    setVehicleId('eicher');
    setIsSharedTransport(false);
    setHamaliPerQuintal(18);
    setCessPercent(1.5);
    setOtherExpensesInr(150);
  };

  const selectedVehicle = TRANSPORT_VEHICLES.find((v) => v.id === vehicleId) || TRANSPORT_VEHICLES[0];
  const villageObj = MAHARASHTRA_VILLAGES.find((v) => v.label === selectedVillage) || MAHARASHTRA_VILLAGES[0];

  const filteredRecords = useMemo(() => {
    const base = mandiPrices.filter(
      (m) => m.commodity === commodity && (grade === 'ALL' || m.grade === grade)
    );
    return base.map((m) => ({
      ...m,
      distanceFromDefaultKm: Math.max(8, Math.round(m.distanceFromDefaultKm * villageObj.multiplier)),
    }));
  }, [mandiPrices, commodity, grade, villageObj]);

  const ranked = useMemo(
    () =>
      compareMandisByNetReturn(filteredRecords, {
        quantityValue: Math.max(0, quantityValue),
        quantityUnit,
        vehicleRatePerKm: selectedVehicle.ratePerKmInr,
        isSharedTransport,
        hamaliPerQuintal,
        cessPercent,
        otherExpensesInr,
      }),
    [
      filteredRecords,
      quantityValue,
      quantityUnit,
      selectedVehicle,
      isSharedTransport,
      hamaliPerQuintal,
      cessPercent,
      otherExpensesInr,
    ]
  );

  const bestRow = ranked[0];
  const distantRow = ranked.find((r) => r.record.marketName.includes('Lasalgaon')) || ranked[ranked.length - 1];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{t.market.title}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.market.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.buyerPortal.resetFilters}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              openAiWithPrompt(
                `Compare net realization for ${quantityValue} ${quantityUnit} of ${commodity} from ${selectedVillage} (${selectedState}).`
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FEF3C7] dark:bg-amber-950/60 text-[#92400E] dark:text-amber-300 text-xs font-bold hover:bg-amber-200/70 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.common.askAi}</span>
          </button>
        </div>
      </div>

      {/* Commodity & APMC Market Photography Strip */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5">
          <AgriPhoto
            src={getCropPhoto(commodity)}
            alt={`${commodity} graded agricultural commodity`}
            aspectClassName="aspect-[16/7]"
            badge={commodity}
            caption={`Selected Commodity: ${commodity} · Comparing Net Return`}
          />
        </div>
        <div className="md:col-span-7">
          <AgriPhoto
            src={DEMO_PRODUCE_IMG}
            alt="Indian APMC agricultural mandi market produce auction crates"
            aspectClassName="aspect-[16/7]"
            badge={`${selectedState} Mandi Hub`}
            caption="Transparent APMC benchmark comparison: Freight, Hamali & Market Cess deducted upfront."
          />
        </div>
      </section>

      {/* Interactive Calculator Controls */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="calc-state" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              State / UT
            </label>
            <select
              id="calc-state"
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#15803D]"
            >
              {INDIA_STATES_AND_UTS.map((s) => (
                <option key={s.state} value={s.state}>
                  {s.state}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="calc-commodity" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              {t.market.commodity}
            </label>
            <select
              id="calc-commodity"
              value={commodity}
              onChange={(e) => setCommodity(e.target.value as MandiPriceRecord['commodity'])}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#15803D]"
            >
              {(['Onion', 'Tomato', 'Soybean', 'Wheat', 'Pomegranate'] as const).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="calc-grade" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              {t.market.grade}
            </label>
            <select
              id="calc-grade"
              value={grade}
              onChange={(e) => setGrade(e.target.value as 'ALL' | 'Grade A' | 'FAQ')}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#15803D]"
            >
              <option value="ALL">All Grades (Grade A & FAQ)</option>
              <option value="Grade A">Grade A</option>
              <option value="FAQ">FAQ</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="calc-qty" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              {t.market.quantity}
            </label>
            <div className="flex gap-2">
              <input
                id="calc-qty"
                type="number"
                min={1}
                max={2000}
                value={quantityValue}
                onChange={(e) => setQuantityValue(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums focus:outline-none focus:border-[#15803D]"
              />
              <select
                aria-label="Quantity unit"
                value={quantityUnit}
                onChange={(e) => setQuantityUnit(e.target.value as 'quintal' | 'ton')}
                className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                <option value="quintal">{t.market.unitQuintal}</option>
                <option value="ton">{t.market.unitTon}</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="calc-village" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              {t.market.villageLocation}
            </label>
            <select
              id="calc-village"
              value={selectedVillage}
              onChange={(e) => setSelectedVillage(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#15803D]"
            >
              {MAHARASHTRA_VILLAGES.map((v) => (
                <option key={v.label} value={v.label}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="space-y-1.5 lg:col-span-2">
            <label htmlFor="calc-vehicle" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              {t.market.vehicleChoice}
            </label>
            <select
              id="calc-vehicle"
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              {TRANSPORT_VEHICLES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.capacityLabel} · ₹{v.ratePerKmInr}/km Demo)
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="calc-hamali" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              Hamali (₹/Qtl)
            </label>
            <input
              id="calc-hamali"
              type="number"
              min={0}
              value={hamaliPerQuintal}
              onChange={(e) => setHamaliPerQuintal(Math.max(0, Number(e.target.value)))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="calc-cess" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              Mandi Cess (%)
            </label>
            <input
              id="calc-cess"
              type="number"
              step={0.1}
              min={0}
              value={cessPercent}
              onChange={(e) => setCessPercent(Math.max(0, Number(e.target.value)))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="calc-other" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              {t.market.otherExpenses} (₹)
            </label>
            <input
              id="calc-other"
              type="number"
              min={0}
              value={otherExpensesInr}
              onChange={(e) => setOtherExpensesInr(Math.max(0, Number(e.target.value)))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={isSharedTransport}
            onChange={(e) => setIsSharedTransport(e.target.checked)}
            className="rounded border-slate-300 text-[#15803D] focus:ring-[#15803D]"
          />
          <span>{t.market.sharedToggle}</span>
        </label>
      </section>

      {/* Net Realization Insight Summary */}
      {bestRow && distantRow && bestRow.record.id !== distantRow.record.id && (
        <section className="bg-[#DCFCE7]/50 dark:bg-emerald-950/50 border border-[#15803D]/25 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#166534] dark:text-emerald-300">
              <TrendingUp className="w-4 h-4" />
              <span>Net Realization Advantage ({t.market.aiEstimateLabel})</span>
            </div>
            <p className="text-sm text-slate-800 dark:text-slate-200">
              <strong>{bestRow.record.marketName}</strong> ({bestRow.record.distanceFromDefaultKm} km) leaves{' '}
              <strong className="text-[#166534] dark:text-emerald-300 tabular-nums">
                ₹{(bestRow.breakdown.netCashInHand - distantRow.breakdown.netCashInHand).toLocaleString('en-IN')}
              </strong>{' '}
              more estimated net cash in hand than <strong>{distantRow.record.marketName}</strong> (
              {distantRow.record.distanceFromDefaultKm} km) after subtracting ₹
              {distantRow.breakdown.transportCost.toLocaleString('en-IN')} freight.
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-xs text-slate-600 dark:text-slate-400">{t.market.netCashInHand}</div>
            <div className="text-2xl font-extrabold text-[#166534] dark:text-emerald-300">
              <AnimatedCounter value={bestRow.breakdown.netCashInHand} prefix="₹" />
            </div>
          </div>
        </section>
      )}

      {/* Market Comparison Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {ranked.map(({ record, breakdown, rank, isBestNetReturn }) => {
          const isSaved = savedMarkets.includes(record.marketName);
          return (
            <div
              key={record.id}
              className={`bg-white dark:bg-slate-900 rounded-2xl p-5 space-y-4 border ${
                isBestNetReturn ? 'border-[#15803D] dark:border-emerald-500' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">#{rank}</span>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{record.marketName}</h3>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {record.commodity} · {record.grade} ({record.variety}) · {record.distanceFromDefaultKm} km
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isBestNetReturn && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#166534] dark:text-emerald-300 bg-[#DCFCE7] dark:bg-emerald-950/60 px-2.5 py-1 rounded-md">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{t.market.bestNetBadge}</span>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleSavedMarket(record.marketName)}
                    aria-label={`Save ${record.marketName}`}
                    className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                      isSaved
                        ? 'bg-[#DCFCE7] dark:bg-emerald-950/60 border-[#15803D]/30 text-[#166534] dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Rate Meta */}
              <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Modal Price</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                    ₹{record.modalPrice.toLocaleString('en-IN')}/qtl
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Min – Max</div>
                  <div className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                    ₹{record.minPrice}–₹{record.maxPrice}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{record.priceDate}</div>
                  <div className="font-medium text-slate-600 dark:text-slate-300 truncate">{record.source}</div>
                </div>
              </div>

              {/* Net Realization Breakdown */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-700 dark:text-slate-300">
                  <span>
                    {t.market.grossValue} ({breakdown.quantityQuintals} qtl)
                  </span>
                  <span className="font-semibold tabular-nums">
                    <AnimatedCounter value={breakdown.grossMandiValue} prefix="₹" />
                  </span>
                </div>
                <div className="flex justify-between text-red-700 dark:text-red-400">
                  <span>
                    − {t.market.transportCost} ({record.distanceFromDefaultKm} km × ₹{selectedVehicle.ratePerKmInr})
                  </span>
                  <span className="tabular-nums">− ₹{breakdown.transportCost.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-red-700 dark:text-red-400">
                  <span>− {t.market.hamaliCost}</span>
                  <span className="tabular-nums">− ₹{breakdown.hamaliCost.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-red-700 dark:text-red-400">
                  <span>− {t.market.marketCess} ({cessPercent}%)</span>
                  <span className="tabular-nums">− ₹{breakdown.marketCess.toLocaleString('en-IN')}</span>
                </div>
                {breakdown.otherExpenses > 0 && (
                  <div className="flex justify-between text-red-700 dark:text-red-400">
                    <span>− {t.market.otherExpenses}</span>
                    <span className="tabular-nums">− ₹{breakdown.otherExpenses.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">{t.market.netCashInHand}</div>
                    <div className="text-[11px] text-[#92400E] dark:text-amber-400">{t.market.aiEstimateLabel}</div>
                  </div>
                  <div className="text-xl font-extrabold text-[#166534] dark:text-emerald-400">
                    <AnimatedCounter value={breakdown.netCashInHand} prefix="₹" />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                <span>{t.market.demoRateLabel}</span>
                <span>Est. ₹{breakdown.netPerQuintal.toLocaleString('en-IN')}/qtl net</span>
              </div>
            </div>
          );
        })}
      </section>

      <div className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
        <Info className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
        <p>
          <strong>Verified vs Estimated Distinction:</strong> Mandi modal/min/max rates shown above are{' '}
          <strong>Demonstration Reference Records</strong> modeled on AGMARKNET/APMC structures. Transport costs, hamali,
          and net cash-in-hand totals are <strong>AI/Calculator Estimates – Not Guaranteed</strong>.
        </p>
      </div>
    </div>
  );
};
