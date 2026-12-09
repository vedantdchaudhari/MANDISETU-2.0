import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Filter,
  IndianRupee,
  LayoutDashboard,
  MapPin,
  Package,
  PlusCircle,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { INDIA_STATES_AND_UTS, getDistrictsForState } from '../../data/indiaLocations';
import { getCropPhoto } from '../../data/demoData';
import {
  DEFAULT_MARKETPLACE_FILTERS,
  DIRECT_ORDER_STAGES,
  evaluateBuyerVerificationLabel,
  filterProduceListings,
  type MarketplaceFilterParams,
} from '../../utils/marketplaceEngine';
import { AgriPhoto } from '../AgriPhoto';
import type { BuyerBusinessType, BuyerTransportMode, LocationScope, ProduceListing } from '../../types';

const BUSINESS_TYPES: BuyerBusinessType[] = [
  'Wholesaler',
  'Retailer',
  'Food Processor',
  'Exporter',
  'FPO Buyer',
  'Institutional Buyer',
];

const TRANSPORT_MODE_LABELS: Record<BuyerTransportMode, string> = {
  own_vehicle: 'Buyer arranges own vehicle',
  farmer_arrange: 'Farmer arranges local transport',
  mandisetu_provider: 'Book through MANDISETU transport providers',
  shared_transport: 'Shared transport pool (~35% savings est.)',
};

export const BuyerPortalView: React.FC = () => {
  const {
    t,
    buyerTab,
    setBuyerTab,
    activeBuyerProfile,
    registerOrUpdateBuyer,
    produceListings,
    produceOffers,
    submitBuyerOffer,
    respondToOffer,
    directOrders,
    advanceDirectOrderStage,
    updateOrderTransportArrangement,
    buyerRequirements,
    postBuyerRequirement,
  } = useApp();

  // Browse filters + Reset Filters support
  const [filters, setFilters] = useState<MarketplaceFilterParams>({
    ...DEFAULT_MARKETPLACE_FILTERS,
    buyerState: activeBuyerProfile.state,
    buyerDistrict: activeBuyerProfile.district,
  });

  // Offer modal state
  const [offerTarget, setOfferTarget] = useState<ProduceListing | null>(null);
  const [offerPrice, setOfferPrice] = useState<number>(0);
  const [offerQty, setOfferQty] = useState<number>(10);
  const [offerPickupDate, setOfferPickupDate] = useState<string>('2026-12-15');
  const [offerConditions, setOfferConditions] = useState<string>('');
  const [offerTransportMode, setOfferTransportMode] = useState<BuyerTransportMode>('mandisetu_provider');
  const [offerFeedback, setOfferFeedback] = useState('');

  // Counter-offer inline state per offer
  const [counterOfferId, setCounterOfferId] = useState<string | null>(null);
  const [counterPrice, setCounterPrice] = useState<number>(0);
  const [counterNote, setCounterNote] = useState<string>('');

  // Buyer Requirement form state
  const [reqCrop, setReqCrop] = useState('Onion');
  const [reqGrade, setReqGrade] = useState('Grade A');
  const [reqTons, setReqTons] = useState(15);
  const [reqPrice, setReqPrice] = useState(2550);
  const [reqLocation, setReqLocation] = useState(`${activeBuyerProfile.city}, ${activeBuyerProfile.state}`);

  // Buyer Registration / KYC Profile form state
  const [buyerForm, setBuyerForm] = useState({
    buyerName: activeBuyerProfile.buyerName,
    organization: activeBuyerProfile.organization,
    mobile: activeBuyerProfile.mobile,
    email: activeBuyerProfile.email,
    state: activeBuyerProfile.state,
    district: activeBuyerProfile.district,
    city: activeBuyerProfile.city,
    pinCode: activeBuyerProfile.pinCode,
    businessAddress: activeBuyerProfile.businessAddress,
    businessType: activeBuyerProfile.businessType,
    requiredCommoditiesText: activeBuyerProfile.requiredCommodities.join(', '),
    requiredQuantityTons: activeBuyerProfile.requiredQuantityTons,
    gstNumber: activeBuyerProfile.gstNumber,
    mandiLicenseNumber: activeBuyerProfile.mandiLicenseNumber,
  });
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  const verificationInfo = useMemo(
    () => evaluateBuyerVerificationLabel(activeBuyerProfile),
    [activeBuyerProfile]
  );

  const filteredListings = useMemo(
    () =>
      filterProduceListings(produceListings, {
        ...filters,
        buyerState: activeBuyerProfile.state,
        buyerDistrict: activeBuyerProfile.district,
      }),
    [activeBuyerProfile.district, activeBuyerProfile.state, filters, produceListings]
  );

  const myOffers = useMemo(
    () =>
      produceOffers.filter(
        (o) => o.buyerUid === activeBuyerProfile.uid || o.buyerOrganization === activeBuyerProfile.organization || o.isDemo
      ),
    [activeBuyerProfile.organization, activeBuyerProfile.uid, produceOffers]
  );

  const myDirectOrders = useMemo(
    () =>
      directOrders.filter(
        (d) => d.buyerUid === activeBuyerProfile.uid || d.buyerOrganization === activeBuyerProfile.organization || d.isDemo
      ),
    [activeBuyerProfile.organization, activeBuyerProfile.uid, directOrders]
  );

  const availableDistrictsForFilter = useMemo(
    () => (filters.state && filters.state !== 'All' ? getDistrictsForState(filters.state) : []),
    [filters.state]
  );

  const buyerDistrictOptions = useMemo(
    () => getDistrictsForState(buyerForm.state),
    [buyerForm.state]
  );

  const handleResetFilters = () => {
    setFilters({
      ...DEFAULT_MARKETPLACE_FILTERS,
      buyerState: activeBuyerProfile.state,
      buyerDistrict: activeBuyerProfile.district,
    });
  };

  const openOfferModal = (item: ProduceListing) => {
    setOfferTarget(item);
    setOfferPrice(item.expectedPricePerUnit);
    setOfferQty(Math.min(item.availableQuantity, Math.max(5, Math.round(item.availableQuantity / 2))));
    setOfferPickupDate(item.harvestDate || '2026-12-15');
    setOfferConditions('Standard quality check at pickup point; transparent weighbridge slip.');
    setOfferTransportMode('mandisetu_provider');
  };

  const handleSubmitOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerTarget) return;
    await submitBuyerOffer({
      listing: offerTarget,
      offerPricePerUnit: offerPrice,
      quantity: offerQty,
      pickupDate: offerPickupDate,
      additionalConditions: offerConditions,
      transportModePreference: offerTransportMode,
    });
    setOfferTarget(null);
    setOfferFeedback(`Price offer sent to ${offerTarget.farmerName} for ${offerTarget.cropName}!`);
    setTimeout(() => setOfferFeedback(''), 5000);
    setBuyerTab('offers');
  };

  const handleSaveBuyerProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await registerOrUpdateBuyer({
      id: activeBuyerProfile.id,
      buyerName: buyerForm.buyerName,
      organization: buyerForm.organization,
      mobile: buyerForm.mobile,
      email: buyerForm.email,
      state: buyerForm.state,
      district: buyerForm.district,
      city: buyerForm.city,
      pinCode: buyerForm.pinCode,
      businessAddress: buyerForm.businessAddress,
      businessType: buyerForm.businessType,
      requiredCommodities: buyerForm.requiredCommoditiesText
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
      requiredQuantityTons: Number(buyerForm.requiredQuantityTons) || 10,
      gstNumber: buyerForm.gstNumber,
      mandiLicenseNumber: buyerForm.mandiLicenseNumber,
    });
    setProfileSavedMsg('Buyer registration & KYC profile updated cleanly (demo/unverified status preserved honestly).');
    setTimeout(() => setProfileSavedMsg(''), 5000);
  };

  const handlePostReq = async (e: React.FormEvent) => {
    e.preventDefault();
    await postBuyerRequirement({
      buyerName: activeBuyerProfile.buyerName,
      organization: activeBuyerProfile.organization,
      location: reqLocation,
      commodity: reqCrop,
      grade: reqGrade,
      quantityTons: reqTons,
      targetPricePerQuintal: reqPrice,
      status: 'open',
    });
  };

  const completedOrdersCount = myDirectOrders.filter((o) => o.stage === 'order_completed').length;
  const pendingShipmentsCount = myDirectOrders.filter((o) => o.stage !== 'order_completed').length;

  return (
    <div className="space-y-6">
      {/* Buyer Portal Sub-Navigation Strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              {t.buyerPortal.portalTitle}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold ${
                verificationInfo.isVerified
                  ? 'bg-[#DCFCE7] text-[#166534] dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-[#FEF3C7] text-[#92400E] dark:bg-amber-950 dark:text-amber-300'
              }`}
            >
              {verificationInfo.isVerified ? (
                <ShieldCheck className="w-3 h-3" />
              ) : (
                <ShieldAlert className="w-3 h-3" />
              )}
              <span>{verificationInfo.label}</span>
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {activeBuyerProfile.buyerName} · {activeBuyerProfile.organization}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {activeBuyerProfile.city}, {activeBuyerProfile.district}, {activeBuyerProfile.state} · {activeBuyerProfile.businessType}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'dashboard', label: t.buyerPortal.dashboardTab, icon: LayoutDashboard },
              { id: 'browse', label: t.buyerPortal.browseTab, icon: ShoppingBag },
              { id: 'offers', label: `${t.buyerPortal.offersTab} (${myOffers.length})`, icon: Send },
              { id: 'orders', label: `${t.buyerPortal.ordersTab} (${myDirectOrders.length})`, icon: Truck },
              { id: 'requirements', label: t.buyerPortal.requirementsTab, icon: ClipboardCheck },
              { id: 'profile', label: t.buyerPortal.profileTab, icon: Building2 },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = buyerTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setBuyerTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-sky-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {offerFeedback && (
        <div className="bg-[#DCFCE7] dark:bg-emerald-950/70 border border-[#15803D]/30 text-[#166534] dark:text-emerald-300 rounded-xl px-4 py-3 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{offerFeedback}</span>
        </div>
      )}

      {/* 1. BUYER DASHBOARD */}
      {buyerTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Available Produce Lots</div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                {produceListings.filter((l) => l.status === 'active').length}
              </div>
              <div className="text-[11px] text-[#15803D] dark:text-emerald-400 mt-1">Across India-wide states</div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Offers &amp; Negotiations</div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                {myOffers.length}
              </div>
              <div className="text-[11px] text-[#D97706] dark:text-amber-400 mt-1">
                {myOffers.filter((o) => o.status === 'Counter Offer Sent').length} waiting response
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Pending Deliveries</div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                {pendingShipmentsCount}
              </div>
              <div className="text-[11px] text-sky-700 dark:text-sky-400 mt-1">9-step simulated workflow</div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Completed Transactions</div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                {completedOrdersCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Demo + live verified logs</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Quick Procurement Actions
                </h2>
                <button
                  type="button"
                  onClick={() => setBuyerTab('browse')}
                  className="text-xs font-bold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  Browse All Produce →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setBuyerTab('browse')}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-sky-500 text-left space-y-1 transition-colors cursor-pointer"
                >
                  <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-[#15803D]" />
                    <span>Browse Farmer Produce Lots</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Filter by Crop, State, Nearby / Across India, Grade, and submit transparent price offers.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setBuyerTab('offers')}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#D97706] text-left space-y-1 transition-colors cursor-pointer"
                >
                  <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Send className="w-4 h-4 text-[#D97706]" />
                    <span>Respond to Counter Offers</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Review farmer counter-quotes with full timestamped negotiation history.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setBuyerTab('orders')}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-sky-500 text-left space-y-1 transition-colors cursor-pointer"
                >
                  <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Truck className="w-4 h-4 text-sky-700" />
                    <span>Arrange Transport &amp; Track Orders</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Choose own vehicle, farmer dispatch, MANDISETU fleet, or shared pool with cost breakdown.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setBuyerTab('profile')}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 text-left space-y-1 transition-colors cursor-pointer"
                >
                  <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-emerald-700" />
                    <span>Update Buyer KYC &amp; Mandi License</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Manage GST number, APMC mandi license, and multi-state procurement centers.
                  </p>
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
              <AgriPhoto
                src="/src/assets/images/agri_warehouse_bulk_loading_1796803537188.jpg"
                alt="Direct FPO and farmer produce loading warehouse"
                caption="Direct farm-to-buyer lot inspection & loading"
              />
              <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                <div className="font-bold text-slate-900 dark:text-white">Preferred Commodities</div>
                <p>{activeBuyerProfile.requiredCommodities.join(', ') || 'Onion, Tomato, Pomegranate'}</p>
                <p className="text-[11px] text-[#92400E] dark:text-amber-300 pt-1">
                  Note: Demo buyers are clearly labeled unverified unless official GST &amp; Mandi KYC is completed.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. BROWSE FARMER PRODUCE MARKETPLACE */}
      {buyerTab === 'browse' && (
        <div className="space-y-5">
          {/* India-wide Filters + RESET FILTERS */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Filter className="w-4 h-4 text-[#15803D]" />
                <span>Filter India-Wide Farmer Produce Listings</span>
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.buyerPortal.resetFilters}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">Search Crop / Village</label>
                <input
                  type="text"
                  value={filters.searchQuery || ''}
                  onChange={(e) => setFilters((f) => ({ ...f, searchQuery: e.target.value }))}
                  placeholder="Onion, Sharbati, Indore..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">Crop</label>
                <select
                  value={filters.crop || 'All'}
                  onChange={(e) => setFilters((f) => ({ ...f, crop: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                >
                  <option value="All">All Crops</option>
                  <option value="Onion">Onion</option>
                  <option value="Pomegranate">Pomegranate</option>
                  <option value="Tomato">Tomato</option>
                  <option value="Wheat">Wheat</option>
                  <option value="Soybean">Soybean</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">Location Scope</label>
                <select
                  value={filters.locationScope || 'across_india'}
                  onChange={(e) => setFilters((f) => ({ ...f, locationScope: e.target.value as LocationScope }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                >
                  <option value="across_india">Across India (All States &amp; UTs)</option>
                  <option value="within_state">Within State ({activeBuyerProfile.state})</option>
                  <option value="nearby">Nearby ({activeBuyerProfile.district} / ≤ 120 km)</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">State / UT Filter</label>
                <select
                  value={filters.state || 'All'}
                  onChange={(e) => setFilters((f) => ({ ...f, state: e.target.value, district: 'All' }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                >
                  <option value="All">All 28 States &amp; 8 UTs</option>
                  {INDIA_STATES_AND_UTS.map((s) => (
                    <option key={s.state} value={s.state}>
                      {s.state}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">District</label>
                <select
                  value={filters.district || 'All'}
                  onChange={(e) => setFilters((f) => ({ ...f, district: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                >
                  <option value="All">All Districts</option>
                  {availableDistrictsForFilter.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">Grade / Quality</label>
                <select
                  value={filters.grade || 'All'}
                  onChange={(e) => setFilters((f) => ({ ...f, grade: e.target.value as MarketplaceFilterParams['grade'] }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                >
                  <option value="All">All Grades</option>
                  <option value="Grade A">Grade A</option>
                  <option value="Export Grade">Export Grade</option>
                  <option value="FAQ">FAQ</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">Harvest On/After</label>
                <input
                  type="date"
                  value={filters.harvestDateOnOrAfter || ''}
                  onChange={(e) => setFilters((f) => ({ ...f, harvestDateOnOrAfter: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">Sort By</label>
                <select
                  value={filters.sortBy || 'newest'}
                  onChange={(e) => setFilters((f) => ({ ...f, sortBy: e.target.value as MarketplaceFilterParams['sortBy'] }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                >
                  <option value="newest">Listing Date (Newest)</option>
                  <option value="lowest_price">Expected Price (Lowest)</option>
                  <option value="nearest_distance">Distance (Nearest)</option>
                  <option value="highest_quantity">Quantity (Highest)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Produce Cards Grid */}
          {filteredListings.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No active produce listings matched these filters.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.buyerPortal.resetFilters}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredListings.map((item) => (
                <article
                  key={item.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <div className="p-3 pb-0">
                      <AgriPhoto
                        src={item.photoPaths[0] || getCropPhoto(item.cropName)}
                        alt={`${item.cropName} (${item.variety}) by ${item.farmerName}`}
                        badge={item.grade}
                        caption={`${item.village}, ${item.district}, ${item.state}`}
                      />
                    </div>
                    <div className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            {item.cropName} · {item.variety}
                          </h3>
                          <div className="text-xs text-slate-600 dark:text-slate-400">
                            Farmer: {item.farmerName}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-sm font-extrabold text-[#15803D] dark:text-emerald-400 tabular-nums">
                            ₹{item.expectedPricePerUnit.toLocaleString('en-IN')}/{item.unit}
                          </div>
                          <div className="text-[11px] text-slate-500">Expected price</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-800/70 rounded-xl p-2.5">
                        <div>
                          <span className="text-slate-500 block text-[10px]">Available Qty</span>
                          <strong className="text-slate-900 dark:text-white tabular-nums">
                            {item.availableQuantity} {item.unit}
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Harvest Date</span>
                          <strong className="text-slate-900 dark:text-white">{item.harvestDate}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Storage</span>
                          <strong className="text-slate-900 dark:text-white">
                            {item.storageAvailable ? 'Available' : 'Field Dispatch'}
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Approx. Distance</span>
                          <strong className="text-slate-900 dark:text-white tabular-nums">
                            {item.approxDistanceKm ? `~${item.approxDistanceKm} km` : item.state}
                          </strong>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{item.description}</p>
                    </div>
                  </div>

                  <div className="p-4 pt-0">
                    <button
                      type="button"
                      onClick={() => openOfferModal(item)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <IndianRupee className="w-3.5 h-3.5" />
                      <span>Submit Price Offer</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. BUYER OFFERS & MULTI-ROUND NEGOTIATION */}
      {buyerTab === 'offers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Price Offers &amp; Multi-Round Negotiation History
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Farmers review and approve explicitly — zero auto-accepts
            </span>
          </div>

          {myOffers.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-sm text-slate-600 dark:text-slate-400">
              No price offers submitted yet. Browse farmer produce lots to make your first transparent bid.
            </div>
          ) : (
            myOffers.map((offer) => {
              const canBuyerAct =
                offer.status === 'Counter Offer Sent' && offer.lastTurnBy === 'farmer';
              return (
                <div
                  key={offer.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-bold text-slate-900 dark:text-white">
                          {offer.cropName} · {offer.quantity} {offer.unit}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded text-[11px] font-bold ${
                            offer.status === 'Accepted'
                              ? 'bg-[#DCFCE7] text-[#166534] dark:bg-emerald-950 dark:text-emerald-300'
                              : offer.status === 'Rejected'
                              ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                              : offer.status === 'Counter Offer Sent'
                              ? 'bg-[#FEF3C7] text-[#92400E] dark:bg-amber-950 dark:text-amber-300'
                              : 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-300'
                          }`}
                        >
                          {offer.status}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        Farmer: {offer.farmerName} ({offer.farmerLocation}) · Pickup: {offer.pickupDate}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-extrabold text-[#15803D] dark:text-emerald-400 tabular-nums">
                        ₹{offer.offerPricePerUnit.toLocaleString('en-IN')} / {offer.unit}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Total est. ₹{(offer.offerPricePerUnit * offer.quantity).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  {/* Timestamped Negotiation History */}
                  <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Negotiation Audit Trail ({offer.history.length} rounds)
                    </div>
                    {offer.history.map((round) => (
                      <div
                        key={round.id}
                        className="flex flex-wrap items-center justify-between gap-2 text-xs border-b last:border-b-0 border-slate-200/70 dark:border-slate-700/70 pb-1.5 last:pb-0"
                      >
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white">
                            {round.actor === 'farmer' ? 'Farmer' : 'Buyer'} ({round.actorName})
                          </span>{' '}
                          <span className="text-slate-600 dark:text-slate-300">
                            · {round.action.replace('_', ' ')} at ₹{round.pricePerUnit}/{round.unit} ({round.quantity} {round.unit})
                          </span>
                          {round.note && (
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              &ldquo;{round.note}&rdquo;
                            </div>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400 tabular-nums">{round.timestamp}</span>
                      </div>
                    ))}
                  </div>

                  {canBuyerAct && (
                    <div className="space-y-3 pt-1">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            respondToOffer({
                              offerId: offer.id,
                              actor: 'buyer',
                              action: 'accept',
                              note: 'Buyer accepted farmer counter-offer.',
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Accept Farmer Counter Offer</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCounterOfferId(offer.id);
                            setCounterPrice(offer.offerPricePerUnit);
                            setCounterNote('');
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Counter Again</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            respondToOffer({
                              offerId: offer.id,
                              actor: 'buyer',
                              action: 'reject',
                              note: 'Buyer declined counter-offer.',
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-bold hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Decline</span>
                        </button>
                      </div>

                      {counterOfferId === offer.id && (
                        <div className="flex flex-wrap items-end gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                          <div>
                            <label className="text-[11px] font-semibold block mb-1">Revised Offer (₹/{offer.unit})</label>
                            <input
                              type="number"
                              value={counterPrice}
                              onChange={(e) => setCounterPrice(Number(e.target.value))}
                              className="w-36 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs tabular-nums"
                            />
                          </div>
                          <div className="flex-1 min-w-[180px]">
                            <label className="text-[11px] font-semibold block mb-1">Note to Farmer</label>
                            <input
                              type="text"
                              value={counterNote}
                              onChange={(e) => setCounterNote(e.target.value)}
                              placeholder="Optional terms or loading timing..."
                              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await respondToOffer({
                                offerId: offer.id,
                                actor: 'buyer',
                                action: 'counter',
                                counterPricePerUnit: counterPrice,
                                note: counterNote,
                              });
                              setCounterOfferId(null);
                            }}
                            className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                          >
                            Send Counter
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* 4. ORDERS, TRANSPORT REQUIREMENT & 9-STEP SIMULATED SHIPMENT WORKFLOW */}
      {buyerTab === 'orders' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Accepted Orders, Transport Arrangement &amp; 9-Step Shipment Workflow
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Simulated Shipment Workflow for transparent farm-to-hub coordination (not live GPS tracking).
              </p>
            </div>
            <span className="px-2.5 py-1 rounded bg-[#FEF3C7] dark:bg-amber-950 text-[#92400E] dark:text-amber-300 text-[11px] font-bold">
              Simulated Shipment Workflow
            </span>
          </div>

          {myDirectOrders.map((order) => {
            const currentStageIdx = DIRECT_ORDER_STAGES.findIndex((s) => s.key === order.stage);
            const isComplete = order.stage === 'order_completed';
            return (
              <div
                key={order.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-sky-700 dark:text-sky-400">
                      Order {order.id} · Agreed {order.createdAt}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {order.cropName} ({order.variety} · {order.grade}) — {order.quantity} {order.unit}
                    </h3>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      Farmer: {order.farmerName} · Pickup: {order.pickupLocation}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-extrabold text-[#15803D] dark:text-emerald-400 tabular-nums">
                      Produce: ₹{order.produceSubtotalInr.toLocaleString('en-IN')}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      Payment: <strong>{order.paymentStatus}</strong>
                    </div>
                  </div>
                </div>

                {/* Transport Arrangement Options & Transparent Cost Breakdown */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4">
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-slate-900 dark:text-white block">
                      Buyer Transport Requirement Option
                    </label>
                    <select
                      value={order.transport.mode}
                      onChange={(e) =>
                        updateOrderTransportArrangement({
                          orderId: order.id,
                          mode: e.target.value as BuyerTransportMode,
                          buyerConfirmed: true,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    >
                      {Object.entries(TRANSPORT_MODE_LABELS).map(([modeKey, modeLabel]) => (
                        <option key={modeKey} value={modeKey}>
                          {modeLabel}
                        </option>
                      ))}
                    </select>
                    <div className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
                      <div>
                        <strong>Vehicle Type:</strong> {order.transport.vehicleType} ({order.transport.capacityLabel})
                      </div>
                      <div>
                        <strong>Route:</strong> {order.transport.routeSummary}
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            order.transport.buyerConfirmed
                              ? 'bg-[#DCFCE7] text-[#166534]'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          Buyer {order.transport.buyerConfirmed ? 'Confirmed' : 'Pending'}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            order.transport.farmerConfirmed
                              ? 'bg-[#DCFCE7] text-[#166534]'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          Farmer {order.transport.farmerConfirmed ? 'Confirmed' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-700 pt-3 lg:pt-0 lg:pl-4">
                    <div className="font-bold text-slate-900 dark:text-white mb-1">
                      Transparent Estimated Transport Cost Breakdown
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Freight Charges</span>
                      <span className="font-semibold tabular-nums">₹{order.transport.freightChargeInr.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Loading Charges</span>
                      <span className="font-semibold tabular-nums">₹{order.transport.loadingChargeInr.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Unloading Charges</span>
                      <span className="font-semibold tabular-nums">₹{order.transport.unloadingChargeInr.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Other Toll / Hub Charges</span>
                      <span className="font-semibold tabular-nums">₹{order.transport.otherChargesInr.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-1.5 font-extrabold text-slate-900 dark:text-white">
                      <span>Total Estimated Transport</span>
                      <span className="tabular-nums text-[#D97706] dark:text-amber-400">
                        ₹{order.transport.totalEstimatedCostInr.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 9-Step Shipment Visual Timeline */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      9-Stage Order &amp; Simulated Shipment Progress
                    </div>
                    {!isComplete && (
                      <button
                        type="button"
                        onClick={() => advanceDirectOrderStage(order.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Advance Next Stage</span>
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-9 gap-2">
                    {DIRECT_ORDER_STAGES.map((st, idx) => {
                      const done = idx <= currentStageIdx;
                      const current = idx === currentStageIdx;
                      return (
                        <div
                          key={st.key}
                          className={`p-2 rounded-xl border text-[11px] ${
                            current
                              ? 'border-[#15803D] bg-[#DCFCE7] dark:bg-emerald-950 text-[#166534] dark:text-emerald-200 font-bold'
                              : done
                              ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/30 text-slate-800 dark:text-slate-200'
                              : 'border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          <div className="leading-tight">{st.label}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. BUYER PURCHASE REQUIREMENTS */}
      {buyerTab === 'requirements' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handlePostReq}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-[#15803D]" />
              <span>Post Bulk Purchase Requirement</span>
            </h2>
            <div>
              <label className="text-xs font-semibold block mb-1">Commodity</label>
              <input
                type="text"
                value={reqCrop}
                onChange={(e) => setReqCrop(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-semibold block mb-1">Grade</label>
                <input
                  type="text"
                  value={reqGrade}
                  onChange={(e) => setReqGrade(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Qty (Tons)</label>
                <input
                  type="number"
                  min={1}
                  value={reqTons}
                  onChange={(e) => setReqTons(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs tabular-nums"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-semibold block mb-1">Target Price (₹/Qtl)</label>
                <input
                  type="number"
                  min={100}
                  value={reqPrice}
                  onChange={(e) => setReqPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Delivery Hub</label>
                <input
                  type="text"
                  value={reqLocation}
                  onChange={(e) => setReqLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer"
            >
              Publish Requirement for Farmers &amp; FPOs
            </button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {buyerRequirements.map((req) => (
              <div
                key={req.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-slate-900 dark:text-white text-sm">
                    {req.commodity} ({req.grade}) · {req.quantityTons} Tons
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    {req.organization} · Hub: {req.location} · Posted {req.createdAt}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-extrabold text-[#15803D] dark:text-emerald-400 tabular-nums">
                    Target ₹{req.targetPricePerQuintal.toLocaleString('en-IN')}/Qtl
                  </div>
                  <span className="text-[11px] font-semibold uppercase text-slate-500">{req.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. BUYER REGISTRATION & PROFILE KYC */}
      {buyerTab === 'profile' && (
        <form
          onSubmit={handleSaveBuyerProfile}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Buyer Registration &amp; Verification Profile
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Complete your organization details, India-wide address, GST, and Mandi License numbers.
              </p>
            </div>
            <span className="px-3 py-1 rounded-lg bg-[#FEF3C7] dark:bg-amber-950 text-[#92400E] dark:text-amber-300 text-xs font-bold">
              {verificationInfo.label}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold block mb-1">Buyer Full Name</label>
              <input
                type="text"
                required
                value={buyerForm.buyerName}
                onChange={(e) => setBuyerForm((f) => ({ ...f, buyerName: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Company / Organization Name</label>
              <input
                type="text"
                required
                value={buyerForm.organization}
                onChange={(e) => setBuyerForm((f) => ({ ...f, organization: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Business Type</label>
              <select
                value={buyerForm.businessType}
                onChange={(e) => setBuyerForm((f) => ({ ...f, businessType: e.target.value as BuyerBusinessType }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                {BUSINESS_TYPES.map((bt) => (
                  <option key={bt} value={bt}>
                    {bt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Mobile Number</label>
              <input
                type="tel"
                required
                value={buyerForm.mobile}
                onChange={(e) => setBuyerForm((f) => ({ ...f, mobile: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Email Address</label>
              <input
                type="email"
                required
                value={buyerForm.email}
                onChange={(e) => setBuyerForm((f) => ({ ...f, email: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">State / Union Territory (India)</label>
              <select
                value={buyerForm.state}
                onChange={(e) => {
                  const st = e.target.value;
                  const dists = getDistrictsForState(st);
                  setBuyerForm((f) => ({ ...f, state: st, district: dists[0] || '' }));
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                {INDIA_STATES_AND_UTS.map((s) => (
                  <option key={s.state} value={s.state}>
                    {s.state}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">District</label>
              <select
                value={buyerForm.district}
                onChange={(e) => setBuyerForm((f) => ({ ...f, district: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                {buyerDistrictOptions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
                {!buyerDistrictOptions.includes(buyerForm.district) && (
                  <option value={buyerForm.district}>{buyerForm.district || 'Other District'}</option>
                )}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">City / APMC Hub</label>
              <input
                type="text"
                required
                value={buyerForm.city}
                onChange={(e) => setBuyerForm((f) => ({ ...f, city: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">PIN Code</label>
              <input
                type="text"
                value={buyerForm.pinCode}
                onChange={(e) => setBuyerForm((f) => ({ ...f, pinCode: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm tabular-nums"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold block mb-1">Business Address</label>
              <input
                type="text"
                required
                value={buyerForm.businessAddress}
                onChange={(e) => setBuyerForm((f) => ({ ...f, businessAddress: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Required Quantity (Tons/Month)</label>
              <input
                type="number"
                min={1}
                value={buyerForm.requiredQuantityTons}
                onChange={(e) => setBuyerForm((f) => ({ ...f, requiredQuantityTons: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Required Commodities</label>
              <input
                type="text"
                value={buyerForm.requiredCommoditiesText}
                onChange={(e) => setBuyerForm((f) => ({ ...f, requiredCommoditiesText: e.target.value }))}
                placeholder="Onion, Tomato, Pomegranate"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">GSTIN Details</label>
              <input
                type="text"
                value={buyerForm.gstNumber}
                onChange={(e) => setBuyerForm((f) => ({ ...f, gstNumber: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Mandi License Number</label>
              <input
                type="text"
                value={buyerForm.mandiLicenseNumber}
                onChange={(e) => setBuyerForm((f) => ({ ...f, mandiLicenseNumber: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer"
            >
              Save Buyer Registration Profile
            </button>
            {profileSavedMsg && (
              <span className="text-xs font-semibold text-[#166534] dark:text-emerald-400">{profileSavedMsg}</span>
            )}
          </div>
        </form>
      )}

      {/* Submit Price Offer Modal */}
      {offerTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSubmitOffer}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Submit Offer · {offerTarget.cropName} ({offerTarget.grade})
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Farmer expected price: ₹{offerTarget.expectedPricePerUnit}/{offerTarget.unit} · Available:{' '}
                  {offerTarget.availableQuantity} {offerTarget.unit}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOfferTarget(null)}
                className="text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1">Offer Price (₹/{offerTarget.unit})</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Required Qty ({offerTarget.unit})</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={offerTarget.availableQuantity}
                  value={offerQty}
                  onChange={(e) => setOfferQty(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Proposed Pickup Date</label>
                <input
                  type="date"
                  required
                  value={offerPickupDate}
                  onChange={(e) => setOfferPickupDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Transport Option</label>
                <select
                  value={offerTransportMode}
                  onChange={(e) => setOfferTransportMode(e.target.value as BuyerTransportMode)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                >
                  {Object.entries(TRANSPORT_MODE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">Additional Conditions / Packaging Notes</label>
              <textarea
                rows={2}
                value={offerConditions}
                onChange={(e) => setOfferConditions(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                Est. Total: ₹{(offerPrice * offerQty).toLocaleString('en-IN')}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setOfferTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold cursor-pointer"
                >
                  Submit Offer to Farmer
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
