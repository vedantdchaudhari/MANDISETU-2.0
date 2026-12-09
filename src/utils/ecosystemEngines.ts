import type {
  AgriStoreCategory,
  AgriStoreOffer,
  AgriStoreProduct,
  DailySchemeNotice,
  FarmerProfile,
  LocationIntelligence,
  SeasonalRecommendation,
  SoilHealthReport,
  SoilMetricReading,
  SoilMetricStatus,
  TransportProviderListing,
  WeatherState,
} from '../types';
import { DEMO_LOCATION_REGIONS } from '../data/demoData';
import { buildNationalLocationFallback } from '../data/indiaLocations';

export function getCurrentAgriculturalSeason(date: Date = new Date()): 'Kharif' | 'Rabi' | 'Zaid' {
  const month = date.getMonth() + 1; // 1..12
  if (month >= 6 && month <= 10) return 'Kharif';
  if (month >= 3 && month <= 5) return 'Zaid';
  return 'Rabi';
}

export function resolveLocationIntelligence(
  state: string,
  district: string,
  taluka: string,
  village: string
): LocationIntelligence | null {
  const norm = (v: string) => v.trim().toLowerCase();
  const exact = DEMO_LOCATION_REGIONS.find(
    (loc) =>
      norm(loc.state) === norm(state) &&
      norm(loc.district) === norm(district) &&
      norm(loc.taluka) === norm(taluka) &&
      norm(loc.village) === norm(village)
  );
  if (exact) return exact;

  const byDistrict = DEMO_LOCATION_REGIONS.find(
    (loc) => norm(loc.state) === norm(state) && norm(loc.district) === norm(district)
  );
  if (byDistrict) {
    return {
      ...byDistrict,
      taluka: taluka || byDistrict.taluka,
      village: village || byDistrict.village,
      disclaimer:
        'Approximate district-level geographical reference applied because exact village GIS node is not locally cached. Confirm local soil, water source, and land records directly.',
    };
  }

  return buildNationalLocationFallback(state, district, taluka, village);
}

export function generateSeasonalRecommendations(
  profile: FarmerProfile,
  soilReport?: SoilHealthReport | null,
  weather?: WeatherState | null,
  referenceDate: Date = new Date()
): {
  season: 'Kharif' | 'Rabi' | 'Zaid';
  missingDetails: string[];
  recommendations: SeasonalRecommendation[];
} {
  const season = getCurrentAgriculturalSeason(referenceDate);
  const missingDetails: string[] = [];

  if (!profile.district.trim() || !profile.village.trim()) {
    missingDetails.push('District and Village location');
  }
  if (!profile.totalAreaAcres || profile.totalAreaAcres <= 0) {
    missingDetails.push('Land area in acres (7/12 / farm record)');
  }
  if (!profile.waterSource.trim() || !profile.irrigationType.trim()) {
    missingDetails.push('Confirmed water source & irrigation method');
  }
  if (!profile.soilType.trim()) {
    missingDetails.push('Soil type or Soil Health Report');
  }

  const hasDrip =
    profile.hasDrip || profile.irrigationType.toLowerCase().includes('drip');
  const tempNote =
    weather?.available && weather.current
      ? `Current local temp ${weather.current.temperature_2m}°C, humidity ${weather.current.relative_humidity_2m}%.`
      : 'Check local 7-day forecast before transplanting or spraying.';

  const soilOrganicLow = soilReport?.metrics.some(
    (m) => m.key === 'oc' && m.status === 'Low'
  );
  const soilZincLow = soilReport?.metrics.some(
    (m) => m.key === 'zn' && m.status === 'Low'
  );

  const soilReasonSuffix = soilReport
    ? ` Soil report indicates ${
        soilOrganicLow ? 'Low Organic Carbon' : 'checked organic balance'
      }${soilZincLow ? ' & Low Zinc' : ''}.`
    : ' No uploaded soil test found—confirm soil nutrients before basal fertilizer purchase.';

  const disclaimer =
    'Advisory seasonal guidance only. Yield, prices, and profit are never guaranteed; confirm varieties & doses with local KVK / Agriculture Officer.';

  const baseRecs: Record<'Kharif' | 'Rabi' | 'Zaid', SeasonalRecommendation[]> = {
    Rabi: [
      {
        id: 'seas_rabi_onion',
        season: 'Rabi',
        cropOrActivity: 'Rabi (Unali) Onion – Curing & Storage Focus',
        varietyOrInputGuidance:
          'Varieties like Bhima Shakti, N-2-4-1, or Light Red types + Azotobacter/PSB + Trichoderma bio-treatment.',
        reasonForRecommendation: `Suited to ${profile.district || 'Deccan'} dry mild winter (${season} window) and ${
          hasDrip ? 'your drip irrigation setup' : 'controlled furrow/drip scheduling'
        }.${soilReasonSuffix}`,
        approximateSowingWindow: 'Nov–Dec transplanting (harvest March–April)',
        waterAndIrrigationRequirement: hasDrip
          ? 'Moderate (~12–15 drip cycles; stop 12–15 days prior to harvest for bulb curing).'
          : 'Needs assured borewell/canal interval every 8–10 days.',
        estimatedCostRangeNote:
          'Approx. ₹32,000–₹48,000/acre (highly variable by seed, labor, and fertilizer prices).',
        governmentSupportNote:
          'Check MahaDBT PMKSY Drip subsidy & MIDH Kanda Chawl (Onion Storage) support.',
        riskFactorsAndCare: `Watch for Purple Blotch & Thrips in humid mornings; ${tempNote}`,
        disclaimerNote: disclaimer,
        missingDetailsPrompt:
          missingDetails.length > 0
            ? `Confirm missing details for tighter guidance: ${missingDetails.join(', ')}`
            : undefined,
      },
      {
        id: 'seas_rabi_wheat',
        season: 'Rabi',
        cropOrActivity: 'Rabi Wheat (Lokwan / Sharbati) or Chickpea Rotation',
        varietyOrInputGuidance:
          'Lokwan / MACS-6222 (irrigated) or Digvijay Chickpea (if water is limited) + Vermicompost basal mix.',
        reasonForRecommendation: `Excellent crop rotation after Kharif Soybean to break pest cycles in ${profile.soilType || 'medium black'} soil.${soilReasonSuffix}`,
        approximateSowingWindow: 'Mid-Nov to Mid-Dec (timely sowing protects grain weight)',
        waterAndIrrigationRequirement:
          'Wheat needs 4–5 critical irrigations (21-day CRI stage vital); Chickpea needs only 1–2.',
        estimatedCostRangeNote: 'Approx. ₹14,000–₹21,000/acre indicative input range.',
        governmentSupportNote: 'PMFBY Rabi Crop Insurance & SMAM seed drill / sprinkler support.',
        riskFactorsAndCare: 'Avoid late sowing past Dec 20 to prevent heat stress in February.',
        disclaimerNote: disclaimer,
      },
      {
        id: 'seas_rabi_pom',
        season: 'Rabi',
        cropOrActivity: 'Pomegranate Bahar Nutrition & Moisture Management',
        varietyOrInputGuidance:
          soilOrganicLow
            ? 'Enriched Vermicompost + Neem Cake + Micronutrient Zn-EDTA (per confirmed soil gap).'
            : 'Balanced NPK fertigation + Trichoderma root drenching.',
        reasonForRecommendation: `Aligns with existing orchard / horticulture focus in ${profile.taluka || profile.district}.${soilReasonSuffix}`,
        approximateSowingWindow: 'Hasta / Ambe Bahar care depending on assured irrigation',
        waterAndIrrigationRequirement: 'Requires reliable drip irrigation & mulching to conserve moisture.',
        estimatedCostRangeNote: 'Indicative maintenance ₹25,000–₹45,000/acre (seasonal cycle).',
        governmentSupportNote: 'MIDH Horticulture Orchard Support & MahaDBT Drip Irrigation.',
        riskFactorsAndCare: 'Monitor for Bacterial Blight (Telya) after unexpected showers.',
        disclaimerNote: disclaimer,
      },
    ],
    Kharif: [
      {
        id: 'seas_kharif_soybean',
        season: 'Kharif',
        cropOrActivity: 'Kharif Soybean (JS-335 / KDS-726 Phule Sangam) with Broad-Bed Furrow',
        varietyOrInputGuidance:
          'Rhizobium + PSB seed inoculation + Sulphur/Zinc only if soil report indicates Low.',
        reasonForRecommendation: `Fits monsoon Kharif cycle in ${profile.district || 'Maharashtra'} and fixes atmospheric nitrogen for subsequent Rabi wheat/onion.${soilReasonSuffix}`,
        approximateSowingWindow: 'June 15 – July 10 (after 75–100 mm cumulative soaking rain)',
        waterAndIrrigationRequirement: 'Rainfed with 1–2 protective sprinkler irrigations during dry spells.',
        estimatedCostRangeNote: 'Approx. ₹12,000–₹18,000/acre indicative cultivation cost.',
        governmentSupportNote: 'PMFBY Kharif Insurance + MahaDBT Sprinkler Set subsidy.',
        riskFactorsAndCare: 'Broad-bed furrow protects roots against heavy waterlogging & pod rot.',
        disclaimerNote: disclaimer,
        missingDetailsPrompt:
          missingDetails.length > 0
            ? `Confirm missing details for tighter guidance: ${missingDetails.join(', ')}`
            : undefined,
      },
      {
        id: 'seas_kharif_onion',
        season: 'Kharif',
        cropOrActivity: 'Kharif / Late Kharif Tomato & Raised-Bed Vegetable Management',
        varietyOrInputGuidance: 'Raised beds + plastic/organic mulch + Neem Azadirachtin IPM preventive spray.',
        reasonForRecommendation: `Matches horticulture market corridors near ${profile.village || 'Pune APMC'}.${soilReasonSuffix}`,
        approximateSowingWindow: 'June–August transplanting on raised drainage beds',
        waterAndIrrigationRequirement: 'Drainage-first design; supplemental drip during breaks in monsoon.',
        estimatedCostRangeNote: 'Approx. ₹35,000–₹55,000/acre depending on staking & crates.',
        governmentSupportNote: 'MIDH Shade-Net / Polyhouse & MahaDBT Drip assistance.',
        riskFactorsAndCare: 'High blight and viral whitefly pressure in monsoon—inspect leaves weekly.',
        disclaimerNote: disclaimer,
      },
    ],
    Zaid: [
      {
        id: 'seas_zaid_water',
        season: 'Zaid',
        cropOrActivity: 'Short-Duration Summer Green Gram (Moong) / Soil Solarization & Mulching',
        varietyOrInputGuidance:
          'Only if confirmed borewell/canal water exists; otherwise Green Manuring (Dhaincha/Sunhemp) or Compost enrichment.',
        reasonForRecommendation: `Summer (Zaid) heat raises evapotranspiration; avoid water-heavy crops unless assured irrigation is confirmed.${soilReasonSuffix}`,
        approximateSowingWindow: 'March – Early April (60–65 day cycle)',
        waterAndIrrigationRequirement: 'Requires 3–4 light irrigations; drip/sprinkler strongly preferred.',
        estimatedCostRangeNote: 'Approx. ₹8,000–₹14,000/acre indicative range.',
        governmentSupportNote: 'MahaDBT PMKSY Micro-Irrigation & Soil Health Card testing.',
        riskFactorsAndCare: 'Protect crops from >39°C heatwaves; prioritize soil carbon building before monsoon.',
        disclaimerNote: disclaimer,
        missingDetailsPrompt:
          missingDetails.length > 0
            ? `Confirm missing details for tighter guidance: ${missingDetails.join(', ')}`
            : undefined,
      },
    ],
  };

  return {
    season,
    missingDetails,
    recommendations: baseRecs[season],
  };
}

export interface StoreComparisonEntry {
  product: AgriStoreProduct;
  bestOffer: AgriStoreOffer;
  totalEstimatedCostInr: number;
  verifiedOffersCount: number;
  allAvailableOffers: Array<AgriStoreOffer & { totalEstimatedCostInr: number }>;
}

export type AgriStoreFilterMode =
  | 'lowest_price'
  | 'nearest_store'
  | 'available_only'
  | 'biofertilizers'
  | 'organic_inputs'
  | 'verified_sellers';

export function compareAgriStoreOffers(
  products: AgriStoreProduct[],
  params: {
    category?: 'All' | AgriStoreCategory;
    filterMode?: AgriStoreFilterMode;
    searchQuery?: string;
  }
): StoreComparisonEntry[] {
  const { category = 'All', filterMode = 'lowest_price', searchQuery = '' } = params;
  const q = searchQuery.trim().toLowerCase();

  let filtered = products.filter((p) => {
    if (category !== 'All' && p.category !== category) return false;
    if (filterMode === 'biofertilizers' && p.category !== 'Biofertilizers') return false;
    if (filterMode === 'organic_inputs' && p.category !== 'Organic Farm Inputs') return false;
    if (q) {
      const hay = `${p.name} ${p.brandOrManufacturer} ${p.recommendedCrops.join(' ')} ${p.nutrientsOrActiveIngredient}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const entries: StoreComparisonEntry[] = [];

  for (const product of filtered) {
    let offers = product.offers.map((o) => ({
      ...o,
      totalEstimatedCostInr: Math.max(0, o.priceInr) + Math.max(0, o.deliveryCostInr),
    }));

    if (filterMode === 'available_only') {
      offers = offers.filter((o) => o.available);
    }
    if (filterMode === 'verified_sellers') {
      offers = offers.filter((o) => o.verifiedSeller);
    }
    if (offers.length === 0) continue;

    offers.sort((a, b) => {
      if (filterMode === 'nearest_store') {
        return a.distanceKm - b.distanceKm || a.totalEstimatedCostInr - b.totalEstimatedCostInr;
      }
      if (a.available !== b.available) return a.available ? -1 : 1;
      return a.totalEstimatedCostInr - b.totalEstimatedCostInr;
    });

    entries.push({
      product,
      bestOffer: offers[0],
      totalEstimatedCostInr: offers[0].totalEstimatedCostInr,
      verifiedOffersCount: offers.filter((o) => o.verifiedSeller).length,
      allAvailableOffers: offers,
    });
  }

  entries.sort((a, b) => {
    if (filterMode === 'nearest_store') {
      return a.bestOffer.distanceKm - b.bestOffer.distanceKm;
    }
    return a.totalEstimatedCostInr - b.totalEstimatedCostInr;
  });

  return entries;
}

export function classifySoilMetric(
  key: string,
  value: number | null | undefined
): { status: SoilMetricStatus; unit: string; label: string; referenceRange: string } {
  const defs: Record<
    string,
    { label: string; unit: string; low: number; high: number; ref: string }
  > = {
    ph: { label: 'Soil pH', unit: 'pH', low: 6.5, high: 7.5, ref: '6.5 – 7.5 (Neutral)' },
    ec: { label: 'Electrical Conductivity (EC)', unit: 'dS/m', low: 0, high: 1.0, ref: '< 1.0 dS/m (Normal)' },
    oc: { label: 'Organic Carbon (OC)', unit: '%', low: 0.5, high: 0.75, ref: '0.50 – 0.75%' },
    n: { label: 'Available Nitrogen (N)', unit: 'kg/ha', low: 280, high: 560, ref: '280 – 560 kg/ha' },
    p: { label: 'Available Phosphorus (P)', unit: 'kg/ha', low: 11, high: 22, ref: '11 – 22 kg/ha' },
    k: { label: 'Available Potassium (K)', unit: 'kg/ha', low: 110, high: 280, ref: '110 – 280 kg/ha' },
    s: { label: 'Available Sulphur (S)', unit: 'ppm', low: 10, high: 30, ref: '> 10 ppm' },
    zn: { label: 'Available Zinc (Zn)', unit: 'ppm', low: 0.6, high: 2.0, ref: '> 0.60 ppm' },
    fe: { label: 'Available Iron (Fe)', unit: 'ppm', low: 4.5, high: 15, ref: '> 4.5 ppm' },
    b: { label: 'Available Boron (B)', unit: 'ppm', low: 0.5, high: 2.0, ref: '> 0.50 ppm' },
  };

  const meta = defs[key] || {
    label: key.toUpperCase(),
    unit: '',
    low: 0,
    high: 100,
    ref: 'Check lab standard',
  };

  if (value === null || value === undefined || Number.isNaN(value)) {
    return { status: 'Not Available', unit: meta.unit, label: meta.label, referenceRange: meta.ref };
  }

  let status: SoilMetricStatus = 'Adequate';
  if (key === 'ec') {
    status = value > meta.high ? 'High' : 'Adequate';
  } else if (value < meta.low) {
    status = 'Low';
  } else if (value > meta.high) {
    status = 'High';
  }

  return {
    status,
    unit: meta.unit,
    label: meta.label,
    referenceRange: meta.ref,
  };
}

export function evaluateSoilMetrics(
  rawValues: Record<string, number | null | undefined>
): SoilMetricReading[] {
  const orderedKeys = ['ph', 'ec', 'oc', 'n', 'p', 'k', 's', 'zn', 'fe', 'b'];
  return orderedKeys.map((key) => {
    const val = rawValues[key] ?? null;
    const classified = classifySoilMetric(key, val);
    return {
      key,
      label: classified.label,
      value: val !== null && val !== undefined && !Number.isNaN(val) ? Number(val) : null,
      unit: classified.unit,
      status: classified.status,
      referenceRange: classified.referenceRange,
    };
  });
}

export interface TransparentTransportQuote {
  listing: TransportProviderListing;
  distanceKm: number;
  freightChargeInr: number;
  loadingUnloadingChargeInr: number;
  additionalTollOrEntryInr: number;
  totalEstimatedCostInr: number;
  sharedEstimatedCostInr: number | null;
}

export function calculateTransparentTransportTotal(
  listing: TransportProviderListing,
  distanceKm: number
): TransparentTransportQuote {
  const safeDist = Math.max(1, distanceKm);
  const freightChargeInr = Math.round(
    listing.fixedBaseChargeInr + safeDist * listing.ratePerKmInr
  );
  const totalEstimatedCostInr =
    freightChargeInr +
    Math.max(0, listing.loadingUnloadingChargeInr) +
    Math.max(0, listing.additionalTollOrEntryInr);

  const sharedEstimatedCostInr = listing.sharedTripEligible
    ? Math.round(totalEstimatedCostInr * 0.6)
    : null;

  return {
    listing,
    distanceKm: safeDist,
    freightChargeInr,
    loadingUnloadingChargeInr: listing.loadingUnloadingChargeInr,
    additionalTollOrEntryInr: listing.additionalTollOrEntryInr,
    totalEstimatedCostInr,
    sharedEstimatedCostInr,
  };
}

export type NoticeFilter =
  | 'All'
  | 'New'
  | 'Closing Soon'
  | 'Active'
  | 'Maharashtra'
  | 'Central Government'
  | 'Equipment Subsidies'
  | 'Crop Support'
  | 'Insurance';

export function filterSchemeNotices(
  notices: DailySchemeNotice[],
  filter: NoticeFilter
): DailySchemeNotice[] {
  if (filter === 'All') return notices;
  if (filter === 'New' || filter === 'Closing Soon' || filter === 'Active') {
    return notices.filter((n) => n.status === filter);
  }
  if (filter === 'Maharashtra' || filter === 'Central Government') {
    return notices.filter((n) => n.scope === filter);
  }
  return notices.filter((n) => n.category === filter);
}
