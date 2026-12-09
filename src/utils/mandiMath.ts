import type { FarmerProfile, MandiPriceRecord } from '../types';

export interface NetRealizationInput {
  modalPricePerQuintal: number;
  quantityValue: number;
  quantityUnit: 'quintal' | 'ton';
  distanceKm: number;
  vehicleRatePerKm: number;
  isSharedTransport?: boolean;
  sharedDiscountPercent?: number;
  hamaliPerQuintal?: number;
  cessPercent?: number;
  otherExpensesInr?: number;
}

export interface NetRealizationResult {
  quantityQuintals: number;
  grossMandiValue: number;
  transportCost: number;
  hamaliCost: number;
  marketCess: number;
  otherExpenses: number;
  totalDeductions: number;
  netCashInHand: number;
  netPerQuintal: number;
}

export function calculateNetRealization(input: NetRealizationInput): NetRealizationResult {
  const safeQty = Math.max(0, input.quantityValue);
  const quantityQuintals = input.quantityUnit === 'ton' ? safeQty * 10 : safeQty;
  const grossMandiValue = Math.round(Math.max(0, input.modalPricePerQuintal) * quantityQuintals);

  const rawTransport = Math.max(0, input.distanceKm) * Math.max(0, input.vehicleRatePerKm);
  const discountFactor = input.isSharedTransport
    ? Math.max(0.1, 1 - Math.min(80, Math.max(0, input.sharedDiscountPercent ?? 40)) / 100)
    : 1;
  const transportCost = quantityQuintals > 0 ? Math.round(rawTransport * discountFactor) : 0;

  const hamaliPerQuintal = input.hamaliPerQuintal ?? 18;
  const hamaliCost = Math.round(quantityQuintals * Math.max(0, hamaliPerQuintal));

  const cessPercent = input.cessPercent ?? 1.5;
  const marketCess = Math.round(grossMandiValue * (Math.max(0, cessPercent) / 100));

  const otherExpenses = Math.round(Math.max(0, input.otherExpensesInr ?? 0));
  const totalDeductions = transportCost + hamaliCost + marketCess + otherExpenses;
  const netCashInHand = grossMandiValue - totalDeductions;
  const netPerQuintal = quantityQuintals > 0 ? Math.round(netCashInHand / quantityQuintals) : 0;

  return {
    quantityQuintals,
    grossMandiValue,
    transportCost,
    hamaliCost,
    marketCess,
    otherExpenses,
    totalDeductions,
    netCashInHand,
    netPerQuintal,
  };
}

export interface MandiComparisonRow {
  record: MandiPriceRecord;
  breakdown: NetRealizationResult;
  rank: number;
  isBestNetReturn: boolean;
}

export function compareMandisByNetReturn(
  records: MandiPriceRecord[],
  params: {
    quantityValue: number;
    quantityUnit: 'quintal' | 'ton';
    vehicleRatePerKm: number;
    isSharedTransport?: boolean;
    hamaliPerQuintal?: number;
    cessPercent?: number;
    otherExpensesInr?: number;
  }
): MandiComparisonRow[] {
  const computed = records.map((record) => ({
    record,
    breakdown: calculateNetRealization({
      modalPricePerQuintal: record.modalPrice,
      quantityValue: params.quantityValue,
      quantityUnit: params.quantityUnit,
      distanceKm: record.distanceFromDefaultKm,
      vehicleRatePerKm: params.vehicleRatePerKm,
      isSharedTransport: params.isSharedTransport,
      hamaliPerQuintal: params.hamaliPerQuintal,
      cessPercent: params.cessPercent,
      otherExpensesInr: params.otherExpensesInr,
    }),
  }));

  computed.sort((a, b) => b.breakdown.netCashInHand - a.breakdown.netCashInHand);

  return computed.map((item, idx) => ({
    ...item,
    rank: idx + 1,
    isBestNetReturn: idx === 0 && item.breakdown.quantityQuintals > 0,
  }));
}

export function calculateProfileCompletion(profile: FarmerProfile): {
  percentage: number;
  completedCount: number;
  totalCount: number;
  missingFields: string[];
} {
  const checks: Array<{ key: string; ok: boolean }> = [
    { key: 'Full Name', ok: profile.fullName.trim().length > 0 },
    { key: 'Mobile Number', ok: profile.mobile.trim().length >= 10 },
    { key: 'Village & Taluka', ok: profile.village.trim().length > 0 && profile.taluka.trim().length > 0 },
    { key: 'District & State', ok: profile.district.trim().length > 0 && profile.state.trim().length > 0 },
    { key: 'Total Land Area', ok: profile.totalAreaAcres > 0 },
    { key: 'Survey / Gat Number', ok: profile.surveyGatNumber.trim().length > 0 },
    { key: '7/12 Utara Details', ok: profile.sevenTwelveInfo.trim().length > 0 },
    { key: '8A Utara Details', ok: profile.eightAInfo.trim().length > 0 },
    { key: 'Irrigation & Soil Info', ok: profile.irrigationType.trim().length > 0 && profile.soilType.trim().length > 0 },
    { key: 'Current Crops', ok: profile.currentCrops.length > 0 },
    { key: 'Expected Harvest Date', ok: profile.expectedHarvestDate.trim().length > 0 },
    { key: 'FPO Membership / Equipment', ok: profile.fpoMembership.trim().length > 0 || profile.hasTractor || profile.hasDrip || profile.hasWaterPump },
  ];

  const completedCount = checks.filter((c) => c.ok).length;
  const totalCount = checks.length;
  const percentage = Math.round((completedCount / totalCount) * 100);
  const missingFields = checks.filter((c) => !c.ok).map((c) => c.key);

  return { percentage, completedCount, totalCount, missingFields };
}
