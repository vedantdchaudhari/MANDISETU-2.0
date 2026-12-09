import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateNetRealization,
  compareMandisByNetReturn,
  calculateProfileCompletion,
} from './mandiMath';
import type { FarmerProfile, MandiPriceRecord } from '../types';

test('calculateNetRealization computes exact gross, deductions, and net cash in hand', () => {
  const res = calculateNetRealization({
    modalPricePerQuintal: 2450,
    quantityValue: 20,
    quantityUnit: 'quintal',
    distanceKm: 18,
    vehicleRatePerKm: 16,
    isSharedTransport: false,
    hamaliPerQuintal: 18,
    cessPercent: 1.5,
    otherExpensesInr: 100,
  });

  assert.equal(res.quantityQuintals, 20);
  assert.equal(res.grossMandiValue, 49000);
  assert.equal(res.transportCost, 288);
  assert.equal(res.hamaliCost, 360);
  assert.equal(res.marketCess, 735);
  assert.equal(res.otherExpenses, 100);
  assert.equal(res.totalDeductions, 1483);
  assert.equal(res.netCashInHand, 47517);
});

test('closer mandi (Chakan 18 km) beats distant mandi (Lasalgaon 185 km) when transport outweighs price difference', () => {
  const sampleMandis: MandiPriceRecord[] = [
    {
      id: 'm1',
      marketName: 'Lasalgaon Nashik',
      district: 'Nashik',
      commodity: 'Onion',
      variety: 'Red',
      grade: 'Grade A',
      unit: 'Quintal',
      minPrice: 2300,
      maxPrice: 2700,
      modalPrice: 2550,
      priceDate: '2026-12-08',
      source: 'AGMARKNET Demo Reference',
      dataTag: 'demonstration',
      distanceFromDefaultKm: 185,
    },
    {
      id: 'm2',
      marketName: 'Chakan',
      district: 'Pune',
      commodity: 'Onion',
      variety: 'Red',
      grade: 'Grade A',
      unit: 'Quintal',
      minPrice: 2250,
      maxPrice: 2600,
      modalPrice: 2480,
      priceDate: '2026-12-08',
      source: 'AGMARKNET Demo Reference',
      dataTag: 'demonstration',
      distanceFromDefaultKm: 18,
    },
  ];

  const ranked = compareMandisByNetReturn(sampleMandis, {
    quantityValue: 20,
    quantityUnit: 'quintal',
    vehicleRatePerKm: 28,
  });

  assert.equal(ranked[0].record.marketName, 'Chakan');
  assert.equal(ranked[0].isBestNetReturn, true);
  assert.ok(ranked[0].breakdown.netCashInHand > ranked[1].breakdown.netCashInHand);
});

test('calculateProfileCompletion reports accurate percentage and missing fields', () => {
  const profile: FarmerProfile = {
    uid: 'demo_farmer',
    fullName: 'Rajesh Patil',
    mobile: '9876543210',
    email: 'rajesh@example.com',
    state: 'Maharashtra',
    district: 'Pune',
    taluka: 'Maval',
    village: 'Talegaon Dabhade',
    preferredLanguage: 'mr',
    totalAreaAcres: 4.5,
    ownershipType: 'Owner',
    surveyGatNumber: 'Gat 142/2',
    sevenTwelveInfo: 'Khata 412, Irrigated Seasonal',
    eightAInfo: '',
    irrigationType: 'Drip',
    soilType: 'Black Cotton',
    waterSource: 'Well + Canal',
    currentCrops: ['Onion'],
    previousCrops: ['Soybean'],
    season: 'Rabi',
    cultivationAreaAcres: 3.5,
    expectedProductionQuintals: 140,
    expectedHarvestDate: '2027-02-15',
    hasTractor: false,
    hasWaterPump: true,
    hasDrip: true,
    hasSprinkler: false,
    hasGreenhouse: false,
    hasPolyhouse: false,
    otherEquipment: '',
    fpoMembership: 'Indrayani FPO',
  };

  const result = calculateProfileCompletion(profile);
  assert.equal(result.completedCount, 11);
  assert.equal(result.totalCount, 12);
  assert.equal(result.percentage, 92);
  assert.deepEqual(result.missingFields, ['8A Utara Details']);
});
