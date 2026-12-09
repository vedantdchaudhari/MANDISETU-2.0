import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyNegotiationAction,
  buildTransportArrangement,
  createOrderFromAcceptedOffer,
  DEFAULT_MARKETPLACE_FILTERS,
  evaluateBuyerVerificationLabel,
  filterProduceListings,
  getNextOrderStage,
} from './marketplaceEngine.ts';
import type { DirectOrderStage, ProduceListing, ProduceOffer } from '../types.ts';

const SAMPLE_LISTINGS: ProduceListing[] = [
  {
    id: 'lst_1',
    farmerUid: 'demo_farmer_rajesh',
    farmerName: 'Rajesh Deshmukh',
    cropName: 'Onion',
    variety: 'Red Nashik',
    grade: 'Grade A',
    availableQuantity: 40,
    unit: 'Quintal',
    expectedPricePerUnit: 2550,
    minAcceptablePricePrivate: 2400,
    harvestDate: '2026-12-10',
    listedDate: '2026-12-08',
    pickupLocation: 'Gat 142, Talegaon Dabhade',
    state: 'Maharashtra',
    district: 'Pune',
    taluka: 'Maval',
    village: 'Talegaon Dabhade',
    pinCode: '410506',
    photoPaths: ['/src/assets/images/indian_crops_harvest_crates_1796803536928.jpg'],
    description: 'Cured Rabi red onion lot',
    storageAvailable: true,
    transportationRequirement: 'farmer_can_arrange',
    status: 'active',
    approxDistanceKm: 32,
    isDemo: true,
  },
  {
    id: 'lst_2',
    farmerUid: 'farmer_indore_1',
    farmerName: 'Mahesh Patidar',
    cropName: 'Wheat',
    variety: 'Sharbati',
    grade: 'Export Grade',
    availableQuantity: 8,
    unit: 'Ton',
    expectedPricePerUnit: 31000,
    harvestDate: '2026-12-15',
    listedDate: '2026-12-07',
    pickupLocation: 'Sanwer Road Farm',
    state: 'Madhya Pradesh',
    district: 'Indore',
    taluka: 'Sanwer',
    village: 'Sanwer',
    pinCode: '453551',
    photoPaths: ['/src/assets/images/mandi_market_produce_1796794121278.jpg'],
    description: 'Clean Sharbati wheat',
    storageAvailable: true,
    transportationRequirement: 'buyer_pickup_preferred',
    status: 'active',
    approxDistanceKm: 580,
    isDemo: true,
  },
  {
    id: 'lst_paused',
    farmerUid: 'demo_farmer_rajesh',
    farmerName: 'Rajesh Deshmukh',
    cropName: 'Tomato',
    variety: 'Vaishali',
    grade: 'FAQ',
    availableQuantity: 15,
    unit: 'Quintal',
    expectedPricePerUnit: 1900,
    harvestDate: '2026-12-12',
    listedDate: '2026-12-06',
    pickupLocation: 'Talegaon Dabhade',
    state: 'Maharashtra',
    district: 'Pune',
    taluka: 'Maval',
    village: 'Talegaon Dabhade',
    pinCode: '410506',
    photoPaths: [],
    description: 'Paused lot',
    storageAvailable: false,
    transportationRequirement: 'shared_fpo_open',
    status: 'paused',
    approxDistanceKm: 32,
    isDemo: true,
  },
];

const SAMPLE_OFFER: ProduceOffer = {
  id: 'off_1',
  listingId: 'lst_1',
  cropName: 'Onion',
  farmerUid: 'demo_farmer_rajesh',
  farmerName: 'Rajesh Deshmukh',
  farmerLocation: 'Talegaon Dabhade, Pune, Maharashtra',
  buyerUid: 'demo_buyer_vikram',
  buyerName: 'Vikram Kulkarni',
  buyerOrganization: 'Sahyadri Fresh Retail Supply',
  buyerState: 'Maharashtra',
  buyerDistrict: 'Pune',
  buyerVerified: true,
  offerPricePerUnit: 2450,
  quantity: 30,
  unit: 'Quintal',
  pickupDate: '2026-12-12',
  additionalConditions: 'Grade A dry skin bags',
  transportModePreference: 'shared_transport',
  status: 'New Offer',
  lastTurnBy: 'buyer',
  history: [
    {
      id: 'h1',
      actor: 'buyer',
      actorName: 'Vikram Kulkarni',
      action: 'initial_offer',
      pricePerUnit: 2450,
      quantity: 30,
      unit: 'Quintal',
      note: 'Initial offer submitted',
      timestamp: '2026-12-08 10:00',
    },
  ],
  createdAt: '2026-12-08',
  updatedAt: '2026-12-08 10:00',
  isDemo: true,
};

test('filterProduceListings supports crop, state, scope, and Reset Filters defaults', () => {
  const activeAll = filterProduceListings(SAMPLE_LISTINGS, DEFAULT_MARKETPLACE_FILTERS);
  assert.equal(activeAll.length, 2); // paused excluded

  const mpOnly = filterProduceListings(SAMPLE_LISTINGS, {
    ...DEFAULT_MARKETPLACE_FILTERS,
    state: 'Madhya Pradesh',
  });
  assert.equal(mpOnly.length, 1);
  assert.equal(mpOnly[0].id, 'lst_2');

  const nearbyOnly = filterProduceListings(SAMPLE_LISTINGS, {
    ...DEFAULT_MARKETPLACE_FILTERS,
    locationScope: 'nearby',
    buyerState: 'Maharashtra',
    buyerDistrict: 'Pune',
  });
  assert.equal(nearbyOnly.length, 1);
  assert.equal(nearbyOnly[0].id, 'lst_1');
});

test('multi-round negotiation preserves explicit farmer approval and updates history cleanly', () => {
  // Farmer counters buyer offer instead of auto-accepting
  const countered = applyNegotiationAction({
    offer: SAMPLE_OFFER,
    actor: 'farmer',
    actorName: 'Rajesh Deshmukh',
    action: 'counter',
    counterPricePerUnit: 2520,
    note: 'Can close at ₹2,520/qtl with FPO shared loading',
    timestamp: '2026-12-08 11:15',
  });

  assert.equal(countered.status, 'Counter Offer Sent');
  assert.equal(countered.offerPricePerUnit, 2520);
  assert.equal(countered.lastTurnBy, 'farmer');
  assert.equal(countered.history.length, 2);

  // Buyer accepts farmer counter-offer
  const accepted = applyNegotiationAction({
    offer: countered,
    actor: 'buyer',
    actorName: 'Vikram Kulkarni',
    action: 'accept',
    timestamp: '2026-12-08 11:45',
  });
  assert.equal(accepted.status, 'Accepted');
  assert.equal(accepted.history.length, 3);

  // Order created from accepted offer starts at offer_accepted and walks through 9 stages
  const order = createOrderFromAcceptedOffer(accepted, SAMPLE_LISTINGS[0], 'Pune Market Hub');
  assert.equal(order.stage, 'offer_accepted');
  assert.equal(order.agreedPricePerUnit, 2520);
  assert.equal(order.produceSubtotalInr, 2520 * 30);

  let stage: DirectOrderStage = order.stage;
  let steps = 1;
  while (true) {
    const next = getNextOrderStage(stage);
    if (!next) break;
    stage = next;
    steps += 1;
  }
  assert.equal(steps, 9);
  assert.equal(stage, 'order_completed');
});

test('buildTransportArrangement calculates transparent freight + loading + unloading + other charges', () => {
  const shared = buildTransportArrangement({
    mode: 'shared_transport',
    distanceKm: 50,
    quantityTons: 3,
    pickupLocation: 'Talegaon',
    deliveryLocation: 'Pune',
  });
  assert.equal(
    shared.totalEstimatedCostInr,
    shared.freightChargeInr + shared.loadingChargeInr + shared.unloadingChargeInr + shared.otherChargesInr
  );

  const own = buildTransportArrangement({
    mode: 'own_vehicle',
    distanceKm: 50,
    quantityTons: 3,
    pickupLocation: 'Talegaon',
    deliveryLocation: 'Pune',
  });
  assert.equal(own.freightChargeInr, 0);
});

test('evaluateBuyerVerificationLabel never falsely labels unverified demo buyers as verified', () => {
  const unverified = evaluateBuyerVerificationLabel({
    isDemo: true,
    gstNumber: '',
    mandiLicenseNumber: '',
    verificationStatus: 'demo_unverified',
  });
  assert.equal(unverified.isVerified, false);

  const verifiedReal = evaluateBuyerVerificationLabel({
    isDemo: false,
    gstNumber: '27AAACR5055K1Z1',
    mandiLicenseNumber: 'MH-PUNE-APMC-881',
    verificationStatus: 'verified',
  });
  assert.equal(verifiedReal.isVerified, true);
});
