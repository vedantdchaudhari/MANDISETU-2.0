import React, { useMemo, useState } from 'react';
import {
  ShoppingBag,
  MapPin,
  Search,
  ShieldCheck,
  AlertTriangle,
  Store,
  Leaf,
  CheckCircle2,
  X,
  ArrowRight,
  Sparkles,
  RotateCcw,
  Eye,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEMO_AGRI_PRODUCTS, DEMO_STORE_IMG } from '../../data/demoData';
import { compareAgriStoreOffers, type AgriStoreFilterMode } from '../../utils/ecosystemEngines';
import { AgriPhoto } from '../AgriPhoto';
import type { AgriStoreCategory, AgriStoreProduct } from '../../types';

const STORE_CATEGORIES: Array<'All' | AgriStoreCategory> = [
  'All',
  'Tractors & Implements',
  'Irrigation & Equipment',
  'Fertilizers',
  'Biofertilizers',
  'Organic Farm Inputs',
  'Seeds',
  'Plant Protection',
  'Agri Tools',
];

export const SmartAgriStoreView: React.FC = () => {
  const { t, profile, activeSoilReport, setActiveSubModule } = useApp();
  const [category, setCategory] = useState<'All' | AgriStoreCategory>('All');
  const [filterMode, setFilterMode] = useState<AgriStoreFilterMode>('lowest_price');
  const [searchQuery, setSearchQuery] = useState('');
  const [compareProduct, setCompareProduct] = useState<AgriStoreProduct | null>(null);
  const [detailProduct, setDetailProduct] = useState<AgriStoreProduct | null>(null);

  const handleResetFilters = () => {
    setCategory('All');
    setFilterMode('lowest_price');
    setSearchQuery('');
  };

  const comparedEntries = useMemo(
    () =>
      compareAgriStoreOffers(DEMO_AGRI_PRODUCTS, {
        category,
        filterMode,
        searchQuery,
      }),
    [category, filterMode, searchQuery]
  );

  const activeDetailEntry = useMemo(() => {
    if (!detailProduct) return null;
    return comparedEntries.find((e) => e.product.id === detailProduct.id) ?? null;
  }, [detailProduct, comparedEntries]);

  const soilLowNutrients = useMemo(() => {
    if (!activeSoilReport) return [];
    return activeSoilReport.metrics.filter((m) => m.status === 'Low').map((m) => m.label);
  }, [activeSoilReport]);

  const activeCompareEntry = useMemo(() => {
    if (!compareProduct) return null;
    return comparedEntries.find((e) => e.product.id === compareProduct.id) ?? null;
  }, [compareProduct, comparedEntries]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D] dark:text-emerald-400 uppercase tracking-wide">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{t.ecosystem.agriStoreTitle}</span>
              </span>
              <span className="text-[11px] font-semibold bg-[#FEF3C7] dark:bg-amber-950/60 text-[#92400E] dark:text-amber-300 px-2 py-0.5 rounded">
                Demonstration Store &amp; Price Listings
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Affordable Fertilizers, Biofertilizers, Seeds &amp; Inputs Store
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Compare <strong>Total Estimated Purchase Cost</strong> (Product Price + Delivery/Transport) across nearby FPO &amp; agro stores for{' '}
              <strong>{profile.village}, {profile.district}</strong>. Always check soil fit and official product labels.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setFilterMode('nearest_store')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] cursor-pointer"
              >
                <MapPin className="w-4 h-4" />
                <span>{t.ecosystem.findNearbyStore}</span>
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('biofertilizers')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#166534] dark:text-emerald-300 text-xs font-bold hover:opacity-90 cursor-pointer"
              >
                <Leaf className="w-4 h-4" />
                <span>Biofertilizers &amp; Organic Priority</span>
              </button>
            </div>
          </div>
          <div className="lg:col-span-4 h-44 lg:h-auto bg-slate-100 dark:bg-slate-800">
            <img
              src={DEMO_STORE_IMG}
              alt="Agricultural biofertilizer and soil input bags"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Soil & Crop Fit Guidance */}
      <div className="bg-[#DCFCE7]/40 dark:bg-emerald-950/40 border border-[#15803D]/25 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-xs text-[#166534] dark:text-emerald-300">
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <strong>Soil &amp; Crop Smart Guidance ({profile.currentCrops.join(', ') || 'General Crops'}):</strong>{' '}
            {soilLowNutrients.length > 0
              ? `Your latest soil report shows Low: ${soilLowNutrients.join(', ')}. Biofertilizers, Enriched Vermicompost, and targeted Zinc-EDTA fit these gaps better than blanket Urea/Potash.`
              : 'Upload your Soil Health Report to avoid unnecessary chemical fertilizer spending and prioritize biofertilizers/organic inputs.'}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveSubModule('soil_health')}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer"
        >
          <span>Open Soil Health</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Mandatory Caution for Plant Protection & Chemicals */}
      <div className="flex items-start gap-2.5 bg-[#FEF3C7]/70 dark:bg-amber-950/50 border border-[#D97706]/30 rounded-xl p-3.5 text-xs text-[#92400E] dark:text-amber-300">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
        <p>
          <strong>Safety &amp; Regulatory Caution:</strong> Store prices and availability below are labeled <strong>Demonstration Data</strong>. For chemical fertilizers or CIBRC plant protection products, always read label instructions, follow KVK/agronomist dosage advice, and check expiry &amp; FCO/CIBRC registration before purchase.
        </p>
      </div>

      {/* Search & Category Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fertilizer, biofertilizer, Onion seed, Neem oil..."
              aria-label="Search agricultural inputs"
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
            />
          </div>
          <select
            aria-label="Filter store results"
            value={filterMode}
            onChange={(e) => setFilterMode(e.target.value as AgriStoreFilterMode)}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold"
          >
            <option value="lowest_price">Sort: Lowest Total Price</option>
            <option value="nearest_store">Sort: Nearest Store</option>
            <option value="available_only">Filter: Available Only</option>
            <option value="biofertilizers">Filter: Biofertilizers</option>
            <option value="organic_inputs">Filter: Organic Farm Inputs</option>
            <option value="verified_sellers">Filter: Verified Demo Sellers</option>
          </select>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.buyerPortal.resetFilters}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STORE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                if (filterMode === 'biofertilizers' || filterMode === 'organic_inputs') {
                  setFilterMode('lowest_price');
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#15803D] text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {comparedEntries.map(({ product, bestOffer, totalEstimatedCostInr, allAvailableOffers }) => (
          <div
            key={product.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between"
          >
            <div>
              <AgriPhoto
                src={product.imagePath || DEMO_STORE_IMG}
                alt={`${product.name} — ${product.brandOrManufacturer}`}
                aspectClassName="aspect-[16/7]"
                className="rounded-none border-0 border-b border-slate-200 dark:border-slate-800"
                badge={product.category}
              />
              <div className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                      <span className="px-2 py-0.5 rounded bg-[#FEF3C7] dark:bg-amber-950/60 text-[#92400E] dark:text-amber-300">
                        Demo Listing
                      </span>
                      {bestOffer.verifiedSeller ? (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#166534] dark:text-emerald-300">
                          <ShieldCheck className="w-3 h-3" />
                          <span>Verified Seller</span>
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          Unverified Demo
                        </span>
                      )}
                    </div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white mt-1.5">{product.name}</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {product.brandOrManufacturer} · Pack: {product.packSizeOrWeight}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Total Est. Cost</div>
                    <div className="text-lg font-extrabold text-[#15803D] dark:text-emerald-400 tabular-nums">
                      ₹{totalEstimatedCostInr.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      ₹{bestOffer.priceInr.toLocaleString('en-IN')} + ₹{bestOffer.deliveryCostInr} deliv.
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-800/70 rounded-xl p-3">
                  <div>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Crops: </span>
                    <span className="text-slate-600 dark:text-slate-400">{product.recommendedCrops.join(', ')}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Best Store: </span>
                    <span className="text-slate-600 dark:text-slate-400">
                      {bestOffer.sellerName} ({bestOffer.distanceKm} km)
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Active / Spec: </span>
                    <span className="text-slate-600 dark:text-slate-400">{product.nutrientsOrActiveIngredient}</span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {product.registrationOrFcoInfo} · Updated {bestOffer.updatedDate} ·{' '}
                  {bestOffer.available ? 'In Stock (Demo)' : 'Check Stock'}
                </p>
              </div>
            </div>

            <div className="px-5 pb-5 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {allAvailableOffers.length} store offer(s)
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDetailProduct(product)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Product Details</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCompareProduct(product)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-emerald-700 text-white text-xs font-bold hover:bg-slate-800 dark:hover:bg-emerald-600 cursor-pointer"
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>{t.ecosystem.compareStorePrices}</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {comparedEntries.length === 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No matching input listings found for your current filter.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.buyerPortal.resetFilters}</span>
          </button>
        </div>
      )}

      {/* Smart Price Comparison Modal */}
      {activeCompareEntry && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-4 my-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Smart Price Comparison · {activeCompareEntry.product.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pack: {activeCompareEntry.product.packSizeOrWeight} · Ranked by Total Estimated Purchase Cost (Product + Transport/Delivery)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCompareProduct(null)}
                aria-label={t.common.close}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {activeCompareEntry.allAvailableOffers.map((offer, idx) => (
                <div
                  key={offer.id}
                  className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    idx === 0
                      ? 'border-[#15803D] bg-[#DCFCE7]/30 dark:bg-emerald-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{offer.sellerName}</span>
                      {idx === 0 && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#15803D] text-white">
                          Lowest Total Cost
                        </span>
                      )}
                      {offer.verifiedSeller && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#166534] dark:text-emerald-300">
                          <CheckCircle2 className="w-3 h-3" />
                          Verified Demo
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      {offer.storeLocation} ({offer.distanceKm} km) · {offer.contactNote}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Updated {offer.updatedDate} · {offer.available ? 'Available' : 'Out of stock'}
                    </div>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      Base ₹{offer.priceInr} + Delivery ₹{offer.deliveryCostInr}
                    </div>
                    <div className="text-base font-extrabold text-slate-900 dark:text-white tabular-nums">
                      Total Est. ₹{offer.totalEstimatedCostInr}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Full Product Detail Modal */}
      {activeDetailEntry && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full overflow-hidden my-auto">
            <AgriPhoto
              src={activeDetailEntry.product.imagePath || DEMO_STORE_IMG}
              alt={activeDetailEntry.product.name}
              aspectClassName="aspect-[16/7]"
              className="rounded-none border-0 border-b border-slate-200 dark:border-slate-800"
              badge={`${activeDetailEntry.product.category} · Demo Listing`}
            />
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {activeDetailEntry.product.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {activeDetailEntry.product.brandOrManufacturer} · Pack: {activeDetailEntry.product.packSizeOrWeight}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailProduct(null)}
                  aria-label={t.common.close}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4">
                <div>
                  <span className="font-bold text-slate-800 dark:text-slate-200">Recommended Crops: </span>
                  <span className="text-slate-600 dark:text-slate-300">
                    {activeDetailEntry.product.recommendedCrops.join(', ')}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-slate-800 dark:text-slate-200">Soil Fit: </span>
                  <span className="text-slate-600 dark:text-slate-300">
                    {activeDetailEntry.product.recommendedSoilConditions}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="font-bold text-slate-800 dark:text-slate-200">Specifications / Active Ingredients: </span>
                  <span className="text-slate-600 dark:text-slate-300">
                    {activeDetailEntry.product.nutrientsOrActiveIngredient}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="font-bold text-slate-800 dark:text-slate-200">Usage Guidance: </span>
                  <span className="text-slate-600 dark:text-slate-300">{activeDetailEntry.product.usageGuidance}</span>
                </div>
                <div className="sm:col-span-2 text-[#92400E] dark:text-amber-300">
                  <strong>Label &amp; Safety Caution: </strong>
                  {activeDetailEntry.product.safetyAndLabelCautions}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Seller Offers Comparison ({activeDetailEntry.allAvailableOffers.length})
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {activeDetailEntry.allAvailableOffers.map((offer, i) => (
                    <div
                      key={offer.id}
                      className="flex items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">
                          {offer.sellerName} {i === 0 ? '(Best Total)' : ''}
                        </div>
                        <div className="text-slate-500 dark:text-slate-400">
                          {offer.storeLocation} ({offer.distanceKm} km) · {offer.verifiedSeller ? 'Verified Demo' : 'Unverified Demo'}
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        <div className="font-extrabold text-[#166534] dark:text-emerald-400">
                          ₹{offer.totalEstimatedCostInr.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          ₹{offer.priceInr.toLocaleString('en-IN')} + ₹{offer.deliveryCostInr} deliv.
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
