import type {
  BuyerTransportArrangement,
  BuyerTransportMode,
  DirectMarketplaceOrder,
  DirectOrderStage,
  LocationScope,
  ProduceListing,
  ProduceOffer,
  RegisteredBuyerProfile,
} from '../types';

export interface MarketplaceFilterParams {
  searchQuery?: string;
  crop?: string;
  state?: string;
  district?: string;
  grade?: 'All' | ProduceListing['grade'];
  locationScope?: LocationScope;
  buyerState?: string;
  buyerDistrict?: string;
  minQuantity?: number;
  maxPricePerUnit?: number;
  harvestDateOnOrAfter?: string;
  sortBy?: 'newest' | 'lowest_price' | 'nearest_distance' | 'highest_quantity';
  includePaused?: boolean;
}

export const DEFAULT_MARKETPLACE_FILTERS: MarketplaceFilterParams = {
  searchQuery: '',
  crop: 'All',
  state: 'All',
  district: 'All',
  grade: 'All',
  locationScope: 'across_india',
  minQuantity: 0,
  maxPricePerUnit: 0,
  harvestDateOnOrAfter: '',
  sortBy: 'newest',
  includePaused: false,
};

export function normalizePricePerQuintal(price: number, unit: 'Quintal' | 'Ton'): number {
  return unit === 'Ton' ? Math.round(price / 10) : Math.round(price);
}

export function normalizeQuantityTons(qty: number, unit: 'Quintal' | 'Ton'): number {
  return unit === 'Ton' ? qty : Number((qty / 10).toFixed(2));
}

export function filterProduceListings(
  listings: ProduceListing[],
  params: MarketplaceFilterParams
): ProduceListing[] {
  const {
    searchQuery = '',
    crop = 'All',
    state = 'All',
    district = 'All',
    grade = 'All',
    locationScope = 'across_india',
    buyerState = '',
    buyerDistrict = '',
    minQuantity = 0,
    maxPricePerUnit = 0,
    harvestDateOnOrAfter = '',
    sortBy = 'newest',
    includePaused = false,
  } = params;

  const q = searchQuery.trim().toLowerCase();

  const filtered = listings.filter((item) => {
    if (!includePaused && item.status !== 'active') return false;
    if (crop !== 'All' && item.cropName.toLowerCase() !== crop.toLowerCase()) return false;
    if (grade !== 'All' && item.grade !== grade) return false;
    if (state !== 'All' && item.state.toLowerCase() !== state.toLowerCase()) return false;
    if (district !== 'All' && district && item.district.toLowerCase() !== district.toLowerCase()) return false;

    if (locationScope === 'within_state' && buyerState) {
      if (item.state.toLowerCase() !== buyerState.trim().toLowerCase()) return false;
    } else if (locationScope === 'nearby') {
      const distMatch =
        buyerDistrict && item.district.toLowerCase() === buyerDistrict.trim().toLowerCase();
      const kmMatch = typeof item.approxDistanceKm === 'number' && item.approxDistanceKm <= 120;
      if (!distMatch && !kmMatch) return false;
    }

    if (minQuantity > 0 && item.availableQuantity < minQuantity) return false;
    if (maxPricePerUnit > 0 && item.expectedPricePerUnit > maxPricePerUnit) return false;
    if (harvestDateOnOrAfter && item.harvestDate < harvestDateOnOrAfter) return false;

    if (q) {
      const hay = `${item.cropName} ${item.variety} ${item.farmerName} ${item.state} ${item.district} ${item.village} ${item.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'lowest_price') {
      return normalizePricePerQuintal(a.expectedPricePerUnit, a.unit) -
        normalizePricePerQuintal(b.expectedPricePerUnit, b.unit);
    }
    if (sortBy === 'nearest_distance') {
      return (a.approxDistanceKm ?? 9999) - (b.approxDistanceKm ?? 9999);
    }
    if (sortBy === 'highest_quantity') {
      return normalizeQuantityTons(b.availableQuantity, b.unit) -
        normalizeQuantityTons(a.availableQuantity, a.unit);
    }
    return b.listedDate.localeCompare(a.listedDate);
  });
}

/**
 * Computes transparent buyer-side transport breakdown.
 * Never claims live carrier rates — clearly marked as estimated/agreed quote.
 */
export function buildTransportArrangement(params: {
  mode: BuyerTransportMode;
  distanceKm: number;
  quantityTons: number;
  pickupLocation: string;
  deliveryLocation: string;
  buyerConfirmed?: boolean;
  farmerConfirmed?: boolean;
}): BuyerTransportArrangement {
  const safeKm = Math.max(5, Math.round(params.distanceKm));
  const qty = Math.max(0.5, params.quantityTons);

  let vehicleType = 'Pickup / Mini Truck';
  let capacityLabel = '2 – 6 Tons';
  let freightChargeInr = 0;
  let loadingChargeInr = Math.round(qty * 180);
  let unloadingChargeInr = Math.round(qty * 180);
  let otherChargesInr = safeKm > 80 ? 220 : 60;

  if (params.mode === 'own_vehicle') {
    vehicleType = 'Buyer Own Fleet Vehicle';
    capacityLabel = `${Math.ceil(qty)} Ton Dispatch`;
    freightChargeInr = 0; // Buyer bears fuel internally
    loadingChargeInr = Math.round(qty * 150);
    unloadingChargeInr = 0;
    otherChargesInr = 0;
  } else if (params.mode === 'shared_transport') {
    vehicleType = qty > 4 ? 'Shared Eicher 6T Pool' : 'Shared Pickup Van';
    capacityLabel = 'Shared Load Split (~35% savings)';
    freightChargeInr = Math.round((400 + safeKm * 24) * 0.65);
  } else if (params.mode === 'farmer_arrange') {
    vehicleType = qty > 5 ? 'Medium Farm Truck' : 'Local Pickup / Tractor Trolley';
    capacityLabel = `${Math.max(2, Math.ceil(qty))} Tons`;
    freightChargeInr = Math.round(350 + safeKm * 22);
  } else {
    // mandisetu_provider
    vehicleType = qty > 6 ? 'Ashok Leyland 10T (Partner Estimate)' : 'Eicher Mini Truck (Partner Estimate)';
    capacityLabel = qty > 6 ? '10 Tons' : '6 Tons';
    freightChargeInr = Math.round(600 + safeKm * 26);
  }

  const totalEstimatedCostInr =
    freightChargeInr + loadingChargeInr + unloadingChargeInr + otherChargesInr;

  return {
    mode: params.mode,
    vehicleType,
    capacityLabel,
    routeSummary: `${params.pickupLocation} → ${params.deliveryLocation} (~${safeKm} km)`,
    freightChargeInr,
    loadingChargeInr,
    unloadingChargeInr,
    otherChargesInr,
    totalEstimatedCostInr,
    buyerConfirmed: params.buyerConfirmed ?? (params.mode === 'own_vehicle'),
    farmerConfirmed: params.farmerConfirmed ?? false,
  };
}

export const DIRECT_ORDER_STAGES: Array<{
  key: DirectOrderStage;
  label: string;
  description: string;
}> = [
  { key: 'offer_accepted', label: '1. Offer Accepted', description: 'Farmer explicitly approved agreed price & quantity' },
  { key: 'order_confirmed', label: '2. Order Confirmed', description: 'Lot terms & transport responsibility agreed' },
  { key: 'pickup_scheduled', label: '3. Pickup Scheduled', description: 'Farm pickup date & time window confirmed' },
  { key: 'vehicle_assigned', label: '4. Vehicle Assigned', description: 'Vehicle capacity & route estimate assigned' },
  { key: 'produce_picked_up', label: '5. Produce Picked Up', description: 'Lot weighed and loaded at pickup location' },
  { key: 'in_transit', label: '6. In Transit (Simulated)', description: 'Simulated transit status update (not live GPS)' },
  { key: 'delivered', label: '7. Delivered', description: 'Produce received & verified at buyer hub' },
  { key: 'payment_status_updated', label: '8. Payment Status Updated', description: 'Settlement confirmation recorded' },
  { key: 'order_completed', label: '9. Order Completed', description: 'Transaction closed transparently' },
];

export function getNextOrderStage(current: DirectOrderStage): DirectOrderStage | null {
  const idx = DIRECT_ORDER_STAGES.findIndex((s) => s.key === current);
  if (idx === -1 || idx >= DIRECT_ORDER_STAGES.length - 1) return null;
  return DIRECT_ORDER_STAGES[idx + 1].key;
}

/**
 * Multi-round offer & counter-offer transition helper.
 * STRICT RULE: Never auto-accept on behalf of a farmer or buyer; requires explicit action.
 */
export function applyNegotiationAction(params: {
  offer: ProduceOffer;
  actor: 'farmer' | 'buyer';
  actorName: string;
  action: 'accept' | 'reject' | 'counter' | 'mark_under_review';
  counterPricePerUnit?: number;
  counterQuantity?: number;
  note?: string;
  timestamp?: string;
}): ProduceOffer {
  const now = params.timestamp || new Date().toISOString().slice(0, 16).replace('T', ' ');
  const { offer, actor, actorName, action } = params;

  if (offer.status === 'Accepted' || offer.status === 'Rejected' || offer.status === 'Expired') {
    return offer;
  }

  if (action === 'mark_under_review' && actor === 'farmer') {
    return {
      ...offer,
      status: 'Under Review',
      updatedAt: now,
      history: [
        ...offer.history,
        {
          id: `neg_${Date.now()}`,
          actor: 'farmer',
          actorName,
          action: 'under_review',
          pricePerUnit: offer.offerPricePerUnit,
          quantity: offer.quantity,
          unit: offer.unit,
          note: params.note || 'Farmer marked offer under review.',
          timestamp: now,
        },
      ],
    };
  }

  if (action === 'accept') {
    return {
      ...offer,
      status: 'Accepted',
      lastTurnBy: actor,
      updatedAt: now,
      history: [
        ...offer.history,
        {
          id: `neg_${Date.now()}`,
          actor,
          actorName,
          action: 'accepted',
          pricePerUnit: offer.offerPricePerUnit,
          quantity: offer.quantity,
          unit: offer.unit,
          note: params.note || `${actor === 'farmer' ? 'Farmer' : 'Buyer'} explicitly accepted offer.`,
          timestamp: now,
        },
      ],
    };
  }

  if (action === 'reject') {
    return {
      ...offer,
      status: 'Rejected',
      lastTurnBy: actor,
      updatedAt: now,
      history: [
        ...offer.history,
        {
          id: `neg_${Date.now()}`,
          actor,
          actorName,
          action: 'rejected',
          pricePerUnit: offer.offerPricePerUnit,
          quantity: offer.quantity,
          unit: offer.unit,
          note: params.note || `${actor === 'farmer' ? 'Farmer' : 'Buyer'} declined the offer.`,
          timestamp: now,
        },
      ],
    };
  }

  // Counter-offer
  const nextPrice =
    params.counterPricePerUnit && params.counterPricePerUnit > 0
      ? params.counterPricePerUnit
      : offer.offerPricePerUnit;
  const nextQty =
    params.counterQuantity && params.counterQuantity > 0
      ? params.counterQuantity
      : offer.quantity;

  return {
    ...offer,
    offerPricePerUnit: nextPrice,
    quantity: nextQty,
    status: 'Counter Offer Sent',
    lastTurnBy: actor,
    updatedAt: now,
    history: [
      ...offer.history,
      {
        id: `neg_${Date.now()}`,
        actor,
        actorName,
        action: 'counter_offer',
        pricePerUnit: nextPrice,
        quantity: nextQty,
        unit: offer.unit,
        note: params.note || `Counter offer proposed at ₹${nextPrice}/${offer.unit}.`,
        timestamp: now,
      },
    ],
  };
}

export function createOrderFromAcceptedOffer(
  offer: ProduceOffer,
  listing: ProduceListing,
  buyerDeliveryLocation: string
): DirectMarketplaceOrder {
  const nowDate = new Date().toISOString().slice(0, 10);
  const qtyTons = normalizeQuantityTons(offer.quantity, offer.unit);
  const distanceKm = listing.approxDistanceKm ?? 42;
  const transport = buildTransportArrangement({
    mode: offer.transportModePreference,
    distanceKm,
    quantityTons: qtyTons,
    pickupLocation: `${listing.village}, ${listing.district}, ${listing.state}`,
    deliveryLocation: buyerDeliveryLocation || `${offer.buyerDistrict}, ${offer.buyerState}`,
    buyerConfirmed: true,
    farmerConfirmed: offer.lastTurnBy === 'farmer',
  });

  return {
    id: `ORD-DIR-${Math.floor(1000 + Math.random() * 8999)}`,
    listingId: listing.id,
    offerId: offer.id,
    farmerUid: listing.farmerUid,
    farmerName: listing.farmerName,
    buyerUid: offer.buyerUid,
    buyerName: offer.buyerName,
    buyerOrganization: offer.buyerOrganization,
    cropName: listing.cropName,
    variety: listing.variety,
    grade: listing.grade,
    quantity: offer.quantity,
    unit: offer.unit,
    agreedPricePerUnit: offer.offerPricePerUnit,
    produceSubtotalInr: Math.round(offer.quantity * offer.offerPricePerUnit),
    pickupLocation: `${listing.pickupLocation}, ${listing.district}, ${listing.state}`,
    deliveryLocation: buyerDeliveryLocation || `${offer.buyerDistrict}, ${offer.buyerState}`,
    pickupDate: offer.pickupDate,
    stage: 'offer_accepted',
    paymentStatus: 'Pending Confirmation',
    transport,
    createdAt: nowDate,
    updatedAt: nowDate,
    isDemo: offer.isDemo || listing.isDemo,
  };
}

/**
 * Buyer verification rule:
 * Demo buyers or buyers lacking GST & Mandi license remain 'demo_unverified'
 * unless explicitly verified with non-demo status.
 */
export function evaluateBuyerVerificationLabel(buyer: Pick<RegisteredBuyerProfile, 'isDemo' | 'gstNumber' | 'mandiLicenseNumber' | 'verificationStatus'>): {
  isVerified: boolean;
  label: string;
} {
  if (!buyer.isDemo && buyer.verificationStatus === 'verified' && buyer.gstNumber.trim() && buyer.mandiLicenseNumber.trim()) {
    return { isVerified: true, label: 'Verified Buyer' };
  }
  if (buyer.isDemo && buyer.verificationStatus === 'verified') {
    return { isVerified: true, label: 'Verified Demo Buyer' };
  }
  return { isVerified: false, label: 'Unverified / Demo Pending Verification' };
}
