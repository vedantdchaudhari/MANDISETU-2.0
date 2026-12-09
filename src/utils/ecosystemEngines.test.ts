import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEMO_AGRI_PRODUCTS,
  DEMO_TRANSPORT_PROVIDERS,
  DAILY_GOVERNMENT_NOTICES,
  INITIAL_DEMO_FARMER,
  SAMPLE_DEMO_SOIL_REPORT,
} from '../data/demoData';
import {
  calculateTransparentTransportTotal,
  compareAgriStoreOffers,
  evaluateSoilMetrics,
  filterSchemeNotices,
  generateSeasonalRecommendations,
  getCurrentAgriculturalSeason,
  resolveLocationIntelligence,
} from './ecosystemEngines';
import { getSelectableLanguages, LANGUAGE_REGISTRY } from '../i18n/translations';

test('INITIAL_DEMO_FARMER Rajesh Deshmukh permanent demonstration identity remains intact', () => {
  assert.equal(INITIAL_DEMO_FARMER.uid, 'demo_farmer_rajesh');
  assert.match(INITIAL_DEMO_FARMER.fullName, /Rajesh Deshmukh/);
  assert.equal(INITIAL_DEMO_FARMER.totalAreaAcres, 4.5);
  assert.equal(INITIAL_DEMO_FARMER.village, 'Talegaon Dabhade');
  assert.deepEqual(INITIAL_DEMO_FARMER.currentCrops, ['Onion', 'Pomegranate']);
});

test('getCurrentAgriculturalSeason maps Indian Kharif, Rabi, Zaid calendars accurately', () => {
  assert.equal(getCurrentAgriculturalSeason(new Date('2026-07-15')), 'Kharif');
  assert.equal(getCurrentAgriculturalSeason(new Date('2026-12-08')), 'Rabi');
  assert.equal(getCurrentAgriculturalSeason(new Date('2026-04-10')), 'Zaid');
});

test('generateSeasonalRecommendations produces all advisory fields without claiming guarantees', () => {
  const result = generateSeasonalRecommendations(
    INITIAL_DEMO_FARMER,
    SAMPLE_DEMO_SOIL_REPORT,
    null,
    new Date('2026-12-08')
  );
  assert.equal(result.season, 'Rabi');
  assert.ok(result.recommendations.length >= 2);
  for (const rec of result.recommendations) {
    assert.ok(rec.cropOrActivity.length > 0);
    assert.ok(rec.disclaimerNote.toLowerCase().includes('never guaranteed'));
  }
});

test('evaluateSoilMetrics classifies values accurately and preserves Not Available for missing tests', () => {
  const metrics = evaluateSoilMetrics({
    ph: 7.2,
    ec: 0.4,
    oc: 0.38,
    n: 210,
    p: 16,
    k: 310,
    b: null,
  });
  const ph = metrics.find((m) => m.key === 'ph');
  const oc = metrics.find((m) => m.key === 'oc');
  const k = metrics.find((m) => m.key === 'k');
  const b = metrics.find((m) => m.key === 'b');
  assert.equal(ph?.status, 'Adequate');
  assert.equal(oc?.status, 'Low');
  assert.equal(k?.status, 'High');
  assert.equal(b?.status, 'Not Available');
  assert.equal(b?.value, null);
});

test('compareAgriStoreOffers ranks by total purchase cost including delivery cost', () => {
  const entries = compareAgriStoreOffers(DEMO_AGRI_PRODUCTS, {
    category: 'Fertilizers',
    filterMode: 'lowest_price',
  });
  assert.ok(entries.length > 0);
  const npk = entries.find((e) => e.product.id === 'prod_fert_dap');
  assert.ok(npk);
  // Maval (2150 + 60 = 2210) is lower total cost than Pune (2080 + 180 = 2260) even though Pune base price is lower
  assert.equal(npk.totalEstimatedCostInr, 2210);
});

test('calculateTransparentTransportTotal shows freight + loading + toll upfront', () => {
  const pickup = DEMO_TRANSPORT_PROVIDERS.find((t) => t.vehicleCategory === 'Pickup');
  assert.ok(pickup);
  const quote = calculateTransparentTransportTotal(pickup, 38);
  assert.equal(
    quote.totalEstimatedCostInr,
    quote.freightChargeInr + quote.loadingUnloadingChargeInr + quote.additionalTollOrEntryInr
  );
  assert.ok(quote.sharedEstimatedCostInr && quote.sharedEstimatedCostInr < quote.totalEstimatedCostInr);
});

test('resolveLocationIntelligence returns Talegaon Dabhade node with approximate disclaimer', () => {
  const loc = resolveLocationIntelligence('Maharashtra', 'Pune', 'Maval', 'Talegaon Dabhade');
  assert.ok(loc);
  assert.match(loc.disclaimer, /Approximate/);
});

test('filterSchemeNotices filters New, Closing Soon, and Maharashtra notices cleanly', () => {
  assert.ok(filterSchemeNotices(DAILY_GOVERNMENT_NOTICES, 'Closing Soon').length >= 1);
  assert.ok(filterSchemeNotices(DAILY_GOVERNMENT_NOTICES, 'Maharashtra').every((n) => n.scope === 'Maharashtra'));
});

test('getSelectableLanguages excludes incomplete future regional languages from visible selector', () => {
  const selectable = getSelectableLanguages();
  assert.deepEqual(
    selectable.map((l) => l.code),
    ['mr', 'hi', 'en']
  );
  assert.ok(LANGUAGE_REGISTRY.some((l) => l.code === 'gu' && !l.isComplete));
  assert.ok(selectable.every((l) => l.isComplete));
});
