import React, { useMemo, useState } from 'react';
import {
  Truck,
  MapPin,
  CheckCircle2,
  Info,
  Calendar,
  Scale,
  Flag,
  ShieldCheck,
  X,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  DEMO_TRACTOR_IMG,
  DEMO_TRANSPORT_PROVIDERS,
  DEMO_TRUCK_IMG,
  DEMO_WAREHOUSE_IMG,
  MAHARASHTRA_VILLAGES,
} from '../../data/demoData';
import { calculateTransparentTransportTotal } from '../../utils/ecosystemEngines';
import { AgriPhoto } from '../AgriPhoto';
import type { TransportProviderListing, VehicleCategory } from '../../types';

const MANDI_DISTANCES: Record<string, number> = {
  Chakan: 18,
  'Pune Gultekdi': 38,
  Junnar: 65,
  'Lasalgaon Nashik': 185,
  Solapur: 265,
  Kolhapur: 245,
};

const VEHICLE_CATEGORIES: Array<'All' | VehicleCategory> = [
  'All',
  'Tractor trolley',
  'Pickup',
  'Chota Hathi',
  'Mini truck',
  'Medium truck',
  'Heavy truck',
];

export const TransportTab: React.FC = () => {
  const {
    t,
    profile,
    sharedTrips,
    transportBookings,
    bookTransport,
    flaggedTransportIds,
    reportTransportListing,
  } = useApp();

  const [originVillage, setOriginVillage] = useState(profile.village || 'Talegaon Dabhade');
  const [targetMandi, setTargetMandi] = useState('Pune Gultekdi');
  const [selectedCategory, setSelectedCategory] = useState<'All' | VehicleCategory>('All');
  const [nearbyOnly, setNearbyOnly] = useState(false);
  const [quantityTons, setQuantityTons] = useState(1.5);
  const [bookingMessage, setBookingMessage] = useState('');

  // Comparison modal & report modal
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [reportingListing, setReportingListing] = useState<TransportProviderListing | null>(null);
  const [reportReason, setReportReason] = useState('');

  const villageObj =
    MAHARASHTRA_VILLAGES.find((v) => v.label.includes(originVillage)) || MAHARASHTRA_VILLAGES[0];
  const baseDistance = MANDI_DISTANCES[targetMandi] || 38;
  const estimatedDistanceKm = useMemo(
    () => Math.max(8, Math.round(baseDistance * villageObj.multiplier)),
    [baseDistance, villageObj]
  );

  const quotedListings = useMemo(() => {
    return DEMO_TRANSPORT_PROVIDERS.filter((listing) => {
      if (selectedCategory !== 'All' && listing.vehicleCategory !== selectedCategory) return false;
      if (nearbyOnly && listing.availabilityStatus !== 'Available Nearby') return false;
      return true;
    })
      .map((listing) => calculateTransparentTransportTotal(listing, estimatedDistanceKm))
      .sort((a, b) => a.listing.distanceFromFarmerKm - b.listing.distanceFromFarmerKm);
  }, [estimatedDistanceKm, nearbyOnly, selectedCategory]);

  const allQuotesForCompare = useMemo(
    () =>
      DEMO_TRANSPORT_PROVIDERS.map((listing) =>
        calculateTransparentTransportTotal(listing, estimatedDistanceKm)
      ).sort((a, b) => a.totalEstimatedCostInr - b.totalEstimatedCostInr),
    [estimatedDistanceKm]
  );

  const handleBookProvider = async (
    listing: TransportProviderListing,
    estimatedCostInr: number,
    isShared = false
  ) => {
    const safeTons = Math.min(listing.capacityTons, Math.max(0.5, quantityTons));
    await bookTransport({
      originVillage,
      targetMandi,
      vehicleType: `${listing.vehicleCategory} (${listing.vehicleModel})`,
      isShared,
      quantityTons: safeTons,
      estimatedCostInr,
      status: 'requested',
    });
    setBookingMessage(
      `Demonstration transport request logged with ${listing.providerName} (${listing.vehicleCategory}) to ${targetMandi} · Est. Total ₹${estimatedCostInr.toLocaleString('en-IN')}.`
    );
  };

  const handleBookShared = async (tripId: string) => {
    const trip = sharedTrips.find((s) => s.id === tripId);
    if (!trip) return;
    await bookTransport({
      originVillage: trip.originVillage,
      targetMandi: trip.targetMandi,
      vehicleType: trip.vehicleType,
      isShared: true,
      sharedTripTitle: trip.title,
      quantityTons: Math.min(2, trip.availableTons),
      estimatedCostInr: trip.estimatedShareCostInr,
      status: 'confirmed',
    });
    setBookingMessage(
      `Shared truck space reserved (Demo Workflow): ${trip.title} · Est. Share ₹${trip.estimatedShareCostInr}.`
    );
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingListing || !reportReason.trim()) return;
    await reportTransportListing(reportingListing.id, reportReason.trim());
    setBookingMessage(
      `Report submitted for ${reportingListing.providerName}. Marked as Flagged for Review.`
    );
    setReportingListing(null);
    setReportReason('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{t.transport.title}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.transport.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowCompareModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-emerald-700 text-white text-xs font-bold hover:bg-slate-800 dark:hover:bg-emerald-600 cursor-pointer"
        >
          <Scale className="w-4 h-4" />
          <span>{t.ecosystem.transportCompareTitle}</span>
        </button>
      </div>

      <div className="flex items-start gap-2.5 bg-[#FEF3C7]/60 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-3.5 text-xs text-[#92400E] dark:text-amber-200">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          {t.transport.demoRateNotice} Upfront totals combine fixed/per-km freight, loading/unloading, and toll/entry fees—no hidden surprises.
        </span>
      </div>

      {bookingMessage && (
        <div className="flex items-center gap-2 bg-[#DCFCE7] dark:bg-emerald-950/60 border border-[#15803D]/30 dark:border-emerald-800 text-[#166534] dark:text-emerald-200 rounded-xl p-3.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{bookingMessage}</span>
        </div>
      )}

      {/* Route + Load Controls & Route Snapshot */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="tr-origin" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                {t.transport.originLabel}
              </label>
              <input
                id="tr-origin"
                type="text"
                value={originVillage}
                onChange={(e) => setOriginVillage(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#15803D]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tr-mandi" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                {t.transport.targetMandiLabel}
              </label>
              <select
                id="tr-mandi"
                value={targetMandi}
                onChange={(e) => setTargetMandi(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {Object.keys(MANDI_DISTANCES).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tr-tons" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                Load Weight (Tons)
              </label>
              <input
                id="tr-tons"
                type="number"
                step={0.5}
                min={0.5}
                max={16}
                value={quantityTons}
                onChange={(e) => setQuantityTons(Math.max(0.5, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-bold tabular-nums bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <span className="text-slate-600 dark:text-slate-400">
              Estimated Corridor Distance:{' '}
              <strong className="text-slate-900 dark:text-white tabular-nums">{estimatedDistanceKm} km</strong>
            </span>

            <label className="inline-flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={nearbyOnly}
                onChange={(e) => setNearbyOnly(e.target.checked)}
                className="rounded border-slate-300 text-[#15803D]"
              />
              <span>{t.ecosystem.nearbyVehicles} Only</span>
            </label>
          </div>

          {/* 6 Vehicle Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {VEHICLE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#15803D] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
            {(selectedCategory !== 'All' || nearbyOnly) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setNearbyOnly(false);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer ml-auto"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{t.buyerPortal.resetFilters}</span>
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col">
          <div className="h-40 bg-slate-100 dark:bg-slate-800">
            <img
              src={DEMO_TRUCK_IMG}
              alt="Rural Maharashtra produce pickup loading crates"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-5 space-y-2 flex-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#15803D] dark:text-emerald-400">
              <MapPin className="w-4 h-4" />
              <span>Route Snapshot (Demo Corridor)</span>
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {originVillage} → {targetMandi} APMC ({estimatedDistanceKm} km est.)
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Comparing Tractor Trolley, Chota Hathi, Pickup, Mini, Medium & Heavy trucks with upfront freight + hamali/loading + toll prevents last-minute mandi gate disputes.
            </p>
          </div>
        </div>
      </section>

      {/* Transparent Provider Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {quotedListings.map((quote) => {
          const { listing } = quote;
          const isFlagged = flaggedTransportIds.includes(listing.id);
          const vehiclePhoto =
            listing.vehicleCategory === 'Tractor trolley'
              ? DEMO_TRACTOR_IMG
              : listing.vehicleCategory === 'Heavy truck' || listing.vehicleCategory === 'Medium truck'
              ? DEMO_WAREHOUSE_IMG
              : DEMO_TRUCK_IMG;
          return (
            <div
              key={listing.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <AgriPhoto
                  src={listing.imagePath || vehiclePhoto}
                  alt={`${listing.vehicleCategory} (${listing.vehicleModel})`}
                  aspectClassName="aspect-[16/7]"
                  className="rounded-none border-0 border-b border-slate-200 dark:border-slate-800"
                  badge={listing.vehicleCategory}
                />
                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#DCFCE7] text-[#166534] dark:bg-emerald-950/70 dark:text-emerald-300">
                          {listing.vehicleCategory}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                          {listing.capacityTons} Tons
                        </span>
                      </div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                        {listing.providerName}
                      </h2>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {listing.vehicleModel} · {listing.distanceFromFarmerKm} km away
                      </div>
                    </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded shrink-0 ${
                      listing.availabilityStatus === 'Available Nearby'
                        ? 'bg-[#DCFCE7] text-[#166534] dark:bg-emerald-900/50 dark:text-emerald-200'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {listing.availabilityStatus}
                  </span>
                </div>

                {isFlagged && (
                  <div className="text-[11px] font-bold px-2.5 py-1 rounded bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900">
                    Flagged for Review (Farmer Report Recorded)
                  </div>
                )}

                <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#15803D] dark:text-emerald-400 shrink-0" />
                    <span>
                      {listing.verificationStatus} · {listing.driverExperienceNote}
                    </span>
                  </div>
                  <div>
                    <strong className="text-slate-800 dark:text-slate-200">Tariff:</strong> {listing.baseRateOrPerKmNote}
                  </div>
                  <div>
                    <strong className="text-slate-800 dark:text-slate-200">Routes:</strong>{' '}
                    {listing.availableRoutes.join(' · ')}
                  </div>
                </div>

                {/* Transparent Total Breakdown */}
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3.5 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-700 dark:text-slate-300">
                    <span>Freight ({estimatedDistanceKm} km + base)</span>
                    <span className="tabular-nums font-semibold">₹{quote.freightChargeInr.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-slate-700 dark:text-slate-300">
                    <span>Loading / Unloading</span>
                    <span className="tabular-nums font-semibold">
                      ₹{quote.loadingUnloadingChargeInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-700 dark:text-slate-300">
                    <span>Toll / APMC Entry</span>
                    <span className="tabular-nums font-semibold">
                      ₹{quote.additionalTollOrEntryInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="pt-1.5 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-white">TOTAL ESTIMATED COST</span>
                    <span className="text-base font-extrabold text-[#166534] dark:text-emerald-400 tabular-nums">
                      ₹{quote.totalEstimatedCostInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                  {quote.sharedEstimatedCostInr && (
                    <div className="text-[11px] font-semibold text-[#92400E] dark:text-amber-300">
                      Shared Trip Option (~40% split): ~₹{quote.sharedEstimatedCostInr.toLocaleString('en-IN')}
                    </div>
                  )}
                </div>
              </div>
              <div className="px-5 pb-5 flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleBookProvider(listing, quote.totalEstimatedCostInr, false)}
                  className="flex-1 py-2 px-3 rounded-xl bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] cursor-pointer"
                >
                  Request Vehicle
                </button>
                <button
                  type="button"
                  onClick={() => setReportingListing(listing)}
                  aria-label={`Report suspicious listing ${listing.providerName}`}
                  className="inline-flex items-center gap-1 py-2 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-700 dark:hover:text-red-300 cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Report</span>
                </button>
              </div>
            </div>
            </div>
          );
        })}
      </section>

      {/* Smart Shared Transport Discovery */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.transport.sharedTitle}</h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">Simulated Partner Dispatch Slots</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {sharedTrips.map((trip) => (
            <div
              key={trip.id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {trip.departureTime}
                  </span>
                  <span className="font-bold text-[#166534] dark:text-emerald-400">
                    ~{trip.estimatedSavingsPercent}% Savings
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{trip.title}</h3>
                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
                  <div>Vehicle: {trip.vehicleType}</div>
                  <div className="tabular-nums">Available capacity: {trip.availableTons} Tons</div>
                  <div className="font-semibold text-slate-800 dark:text-white tabular-nums">
                    Est. Farmer Share: ₹{trip.estimatedShareCostInr.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleBookShared(trip.id)}
                className="w-full py-2 px-3 rounded-lg bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] transition-colors cursor-pointer"
              >
                {t.transport.bookSpace}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* My Bookings */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.transport.myBookings}</h2>
        {transportBookings.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No transport bookings yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {transportBookings.map((b) => (
              <div key={b.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Truck className="w-4 h-4 text-[#15803D] dark:text-emerald-400 mt-1 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {b.originVillage} → {b.targetMandi}
                      {b.isShared ? ' (Shared)' : ''}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {b.vehicleType} · {b.quantityTons} Tons · {b.createdAt} {b.isDemo ? '· Demo Booking' : ''}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                    Est. ₹{b.estimatedCostInr.toLocaleString('en-IN')}
                  </div>
                  <div className="text-xs font-semibold text-[#166534] dark:text-emerald-400 capitalize">{b.status}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Compare All 6 Transport Providers Modal */}
      {showCompareModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="compare-transport-title"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 id="compare-transport-title" className="text-lg font-bold text-slate-900 dark:text-white">
                  {t.ecosystem.transportCompareTitle} ({originVillage} → {targetMandi} · {estimatedDistanceKm} km)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sorted by lowest total upfront cost (Freight + Loading/Unloading + Toll)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                aria-label={t.common.close}
                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-3">Category & Model</th>
                    <th className="py-2 pr-3">Cap.</th>
                    <th className="py-2 pr-3">Freight</th>
                    <th className="py-2 pr-3">Loading</th>
                    <th className="py-2 pr-3">Toll</th>
                    <th className="py-2 pr-3">Total Est.</th>
                    <th className="py-2">Shared</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {allQuotesForCompare.map((q) => (
                    <tr key={q.listing.id} className="text-slate-800 dark:text-slate-200">
                      <td className="py-3 pr-3">
                        <div className="font-bold text-slate-900 dark:text-white">{q.listing.vehicleCategory}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{q.listing.providerName}</div>
                      </td>
                      <td className="py-3 pr-3 tabular-nums">{q.listing.capacityTons}T</td>
                      <td className="py-3 pr-3 tabular-nums">₹{q.freightChargeInr.toLocaleString('en-IN')}</td>
                      <td className="py-3 pr-3 tabular-nums">₹{q.loadingUnloadingChargeInr.toLocaleString('en-IN')}</td>
                      <td className="py-3 pr-3 tabular-nums">₹{q.additionalTollOrEntryInr.toLocaleString('en-IN')}</td>
                      <td className="py-3 pr-3 font-extrabold text-[#166534] dark:text-emerald-400 tabular-nums">
                        ₹{q.totalEstimatedCostInr.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 tabular-nums">
                        {q.sharedEstimatedCostInr ? `~₹${q.sharedEstimatedCostInr.toLocaleString('en-IN')}` : 'Full load'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Report Suspicious / Misleading Listing Modal */}
      {reportingListing && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-listing-title"
        >
          <form
            onSubmit={handleSubmitReport}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 id="report-listing-title" className="text-base font-bold text-slate-900 dark:text-white">
                  {t.ecosystem.reportListing}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {reportingListing.providerName} · {reportingListing.vehicleCategory}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReportingListing(null)}
                aria-label={t.common.close}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="report-reason" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                Describe misleading rate, hidden charge, or contact issue
              </label>
              <textarea
                id="report-reason"
                rows={3}
                required
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="e.g. Driver asked extra unloading fee not listed here..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportingListing(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-red-700 text-white text-xs font-bold hover:bg-red-800 cursor-pointer"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

