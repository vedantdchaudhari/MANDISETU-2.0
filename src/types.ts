export type Language = 'mr' | 'hi' | 'en';
export type ThemeMode = 'light' | 'dark';
export type UiMode = 'standard' | 'farmer';

export interface LanguageMeta {
  code: string;
  nativeLabel: string;
  englishLabel: string;
  isComplete: boolean;
}

export type UserRole = 'farmer' | 'fpo_admin' | 'buyer';

export interface UserSession {
  uid: string;
  role: UserRole;
  displayName: string;
  email?: string;
  mobile?: string;
  authMode: 'demo' | 'firebase_google' | 'otp_demo';
  emailVerified: boolean;
}

export interface FarmerProfile {
  uid: string;
  id?: string;
  isDemoProfile?: boolean;
  fullName: string;
  mobile: string;
  email: string;
  state: string;
  district: string;
  taluka: string;
  village: string;
  pinCode?: string;
  preferredLanguage: Language;
  farmLocationNote?: string;
  gpsLat?: number;
  gpsLon?: number;
  detailsConfirmed?: boolean;
  // Land Details
  totalAreaAcres: number;
  ownershipType: 'Owner' | 'Joint' | 'Leased';
  surveyGatNumber: string;
  sevenTwelveInfo: string;
  eightAInfo: string;
  irrigationType: string;
  soilType: string;
  waterSource: string;
  // Crop Details
  currentCrops: string[];
  previousCrops: string[];
  season: 'Kharif' | 'Rabi' | 'Zaid' | 'Annual';
  cultivationAreaAcres: number;
  expectedProductionQuintals: number;
  expectedHarvestDate: string;
  // Facilities
  hasTractor: boolean;
  hasWaterPump: boolean;
  hasDrip: boolean;
  hasSprinkler: boolean;
  hasGreenhouse: boolean;
  hasPolyhouse: boolean;
  otherEquipment: string;
  fpoMembership: string;
}

export type DocumentCategory =
  | '7_12_utara'
  | '8a_utara'
  | 'land_record'
  | 'farmer_certificate'
  | 'scheme_doc'
  | 'crop_doc'
  | 'other';

export interface FarmDocument {
  id: string;
  ownerId: string;
  category: DocumentCategory;
  title: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  uploadStatus: 'uploaded_unverified' | 'pending_review';
  notes: string;
  uploadedAt: string;
  previewDataUrl?: string;
}

export interface MandiPriceRecord {
  id: string;
  marketName: string;
  district: string;
  commodity: 'Onion' | 'Tomato' | 'Soybean' | 'Wheat' | 'Pomegranate';
  variety: string;
  grade: 'Grade A' | 'FAQ';
  unit: 'Quintal';
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  priceDate: string;
  source: string;
  dataTag: 'demonstration' | 'verified';
  distanceFromDefaultKm: number;
}

export interface TransportVehicleOption {
  id: string;
  name: string;
  capacityLabel: string;
  maxTons: number;
  ratePerKmInr: number;
  isDemoRate: boolean;
}

export type VehicleCategory =
  | 'Tractor trolley'
  | 'Pickup'
  | 'Chota Hathi'
  | 'Mini truck'
  | 'Medium truck'
  | 'Heavy truck';

export interface TransportProviderListing {
  id: string;
  providerName: string;
  vehicleCategory: VehicleCategory;
  vehicleModel: string;
  capacityTons: number;
  baseRateOrPerKmNote: string;
  fixedBaseChargeInr: number;
  ratePerKmInr: number;
  loadingUnloadingChargeInr: number;
  additionalTollOrEntryInr: number;
  availableRoutes: string[];
  operatingArea: string;
  availabilityStatus: 'Available Nearby' | 'Scheduled' | 'Busy';
  sharedTripEligible: boolean;
  driverExperienceNote: string;
  verificationStatus: 'Verified Demo' | 'Unverified Demo';
  contactActionNote: string;
  distanceFromFarmerKm: number;
  isDemoListing: boolean;
  imagePath?: string;
}

export interface TransportListingReport {
  id: string;
  reporterUid: string;
  listingId: string;
  reason: string;
  createdAt: string;
}

export interface SharedTransportTrip {
  id: string;
  title: string;
  originVillage: string;
  targetMandi: string;
  departureTime: string;
  vehicleType: string;
  availableTons: number;
  estimatedSavingsPercent: number;
  estimatedShareCostInr: number;
  isDemoListing: boolean;
}

export interface TransportBooking {
  id: string;
  farmerUid: string;
  originVillage: string;
  targetMandi: string;
  vehicleType: string;
  isShared: boolean;
  sharedTripTitle?: string;
  quantityTons: number;
  estimatedCostInr: number;
  status: 'requested' | 'confirmed' | 'in_transit' | 'completed';
  createdAt: string;
  isDemo: boolean;
}

export interface FpoPool {
  id: string;
  adminUid: string;
  fpoName: string;
  poolTitle: string;
  commodity: string;
  grade: string;
  targetTons: number;
  pooledTons: number;
  bonusPerQuintal: number;
  referenceMandiPrice: number;
  status: 'open' | 'filling' | 'locked' | 'dispatched' | 'completed';
  interestedFarmersCount: number;
  dispatchDate: string;
  isDemo: boolean;
}

export interface PoolContribution {
  id: string;
  poolId: string;
  farmerUid: string;
  farmerName: string;
  village: string;
  crop: string;
  quantityTons: number;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

export type OrderStatus =
  | 'request_submitted'
  | 'fpo_verified'
  | 'vehicle_assigned'
  | 'delivered'
  | 'payment_credited';

export interface MarketplaceOrder {
  id: string;
  farmerUid: string;
  fpoAdminUid: string;
  crop: string;
  quantityQuintals: number;
  buyerName: string;
  fpoName: string;
  transportInfo: string;
  orderDate: string;
  status: OrderStatus;
  estimatedAmountInr: number;
  isDemo: boolean;
}

export interface BuyerProfile {
  id: string;
  name: string;
  organization: string;
  location: string;
  requiredCommodities: string[];
  quantityRequirementTons: number;
  rating: number;
  verificationStatus: 'demo_unverified' | 'verified';
  gstVerified: boolean;
  mandiLicenseVerified: boolean;
  isDemo: boolean;
  imagePath?: string;
}

export interface BuyerRequirement {
  id: string;
  buyerUid: string;
  buyerName: string;
  organization: string;
  location: string;
  commodity: string;
  grade: string;
  quantityTons: number;
  targetPricePerQuintal: number;
  status: 'open' | 'fulfilled' | 'closed';
  createdAt: string;
  isDemo: boolean;
}

export interface GovernmentScheme {
  id: string;
  name: string;
  department: string;
  purpose: string;
  eligibilitySummary: string;
  potentialBenefits: string;
  requiredDocuments: string[];
  applicationProcess: string;
  officialLink: string;
  source: string;
  lastVerifiedDate: string;
  rules: {
    maxLandAcres?: number;
    minLandAcres?: number;
    requiresDripEligible?: boolean;
    targetCrops?: string[];
    requiredDocCategories?: DocumentCategory[];
  };
}

export interface DailySchemeNotice {
  id: string;
  title: string;
  department: string;
  announcementDate: string;
  deadlineDate: string;
  status: 'New' | 'Closing Soon' | 'Active';
  scope: 'Maharashtra' | 'Central Government';
  category: 'Equipment Subsidies' | 'Crop Support' | 'Insurance' | 'Micro Irrigation';
  eligibilitySummary: string;
  requiredDocuments: string[];
  potentialBenefits: string;
  officialLink: string;
  lastVerifiedDate: string;
}

export interface SavedSchemeNote {
  schemeId: string;
  status: 'saved' | 'applying' | 'submitted';
  notes: string;
  updatedAt: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  category:
    | 'Tractor'
    | 'Rotavator'
    | 'Water Pump'
    | 'Drip Irrigation'
    | 'Sprinkler'
    | 'Harvesting Equipment'
    | 'Greenhouse'
    | 'Polyhouse';
  uses: string;
  farmingRequirements: string;
  relevantSubsidyScheme: string;
  subsidyRangeNote: string;
  officialSourceUrl: string;
  imagePath?: string;
  indicativePriceNote?: string;
}

export interface WeatherState {
  loading: boolean;
  available: boolean;
  isLive: boolean;
  location: string;
  source?: string;
  fetchedAt?: string;
  reason?: string;
  current?: {
    temperature_2m: number;
    relative_humidity_2m: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
  };
  daily?: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    precipitation_probability_max: number[];
  };
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  category: 'market' | 'fpo' | 'order' | 'scheme' | 'seasonal' | 'transport';
}

export interface NotificationPreferences {
  ownerId: string;
  emailConsent: boolean;
  emailAddress: string;
  marketAlerts: boolean;
  schemeAlerts: boolean;
  seasonalAlerts: boolean;
  transportAlerts: boolean;
  updatedAt: string;
}

export interface LocationIntelligence {
  state: string;
  district: string;
  taluka: string;
  village: string;
  lat: number;
  lon: number;
  approxAnnualRainfallMm: string;
  historicalRainfallPattern: string;
  localClimateZone: string;
  typicalTempRangeC: string;
  nearbyWaterResources: string[];
  regionalSoilPattern: string;
  nearbyMarkets: string[];
  nearbyFertilizerStores: string[];
  nearbyEquipmentProviders: string[];
  availableTransportServices: string[];
  disclaimer: string;
}

export interface SeasonalRecommendation {
  id: string;
  season: 'Kharif' | 'Rabi' | 'Zaid';
  cropOrActivity: string;
  varietyOrInputGuidance: string;
  reasonForRecommendation: string;
  approximateSowingWindow: string;
  waterAndIrrigationRequirement: string;
  estimatedCostRangeNote: string;
  governmentSupportNote: string;
  riskFactorsAndCare: string;
  disclaimerNote: string;
  missingDetailsPrompt?: string;
}

export interface SavedSeasonalPlan {
  id: string;
  ownerId: string;
  season: string;
  cropOrActivity: string;
  rationale: string;
  updatedAt: string;
}

export type AgriStoreCategory =
  | 'Fertilizers'
  | 'Biofertilizers'
  | 'Organic Farm Inputs'
  | 'Seeds'
  | 'Plant Protection'
  | 'Irrigation & Equipment'
  | 'Tractors & Implements'
  | 'Agri Tools';

export interface AgriStoreOffer {
  id: string;
  sellerName: string;
  storeLocation: string;
  distanceKm: number;
  priceInr: number;
  deliveryCostInr: number;
  available: boolean;
  verifiedSeller: boolean;
  updatedDate: string;
  contactNote: string;
}

export interface AgriStoreProduct {
  id: string;
  name: string;
  brandOrManufacturer: string;
  category: AgriStoreCategory;
  packSizeOrWeight: string;
  recommendedCrops: string[];
  recommendedSoilConditions: string;
  nutrientsOrActiveIngredient: string;
  usageGuidance: string;
  safetyAndLabelCautions: string;
  registrationOrFcoInfo: string;
  isDemoListing: boolean;
  imagePath?: string;
  offers: AgriStoreOffer[];
}

export type SoilMetricStatus = 'Low' | 'Adequate' | 'High' | 'Not Available';

export interface SoilMetricReading {
  key: string;
  label: string;
  value: number | null;
  unit: string;
  status: SoilMetricStatus;
  referenceRange: string;
}

export interface SoilHealthReport {
  id: string;
  ownerId: string;
  farmProfileId: string;
  fileName: string;
  uploadedAt: string;
  sourceType: 'gemini_extracted' | 'sample_demo';
  labNote: string;
  metrics: SoilMetricReading[];
  summary: string;
  fertilizerAndOrganicGuidance: string[];
  disclaimer: string;
}

export interface CropScanResult {
  id: string;
  ownerId: string;
  crop: string;
  plantPart: 'Leaf' | 'Stem' | 'Fruit' | 'Root' | 'Whole Plant';
  createdAt: string;
  observedSymptoms: string;
  possibleCauses: string[];
  confidenceAndUncertainty: string;
  additionalInfoNeeded: string[];
  safeImmediateSteps: string[];
  preventiveMeasures: string[];
  expertConsultationAdvice: string;
  imagePreviewUrl?: string;
  isAiEstimate: boolean;
}

export interface FarmAiReport {
  farmerSummary: string;
  landDetailsSummary: string;
  cropInformationSummary: string;
  farmingFacilitiesSummary: string;
  potentiallyRelevantSchemes: string[];
  missingDocumentChecklist: string[];
  marketOpportunities: string;
  estimatedNetRealizationSummary: string;
  equipmentSuggestions: string[];
  weatherInformationSummary: string;
  recommendedNextActions: string[];
  generatedAt: string;
  isEstimate: boolean;
}

// ==================================================
// FINAL VISUAL & MARKETPLACE EXPANSION TYPES
// ==================================================

export type LocationScope = 'nearby' | 'within_state' | 'across_india';

export type BuyerBusinessType =
  | 'Wholesaler'
  | 'Retailer'
  | 'Food Processor'
  | 'Exporter'
  | 'FPO Buyer'
  | 'Institutional Buyer';

export interface RegisteredBuyerProfile {
  uid: string;
  id: string;
  buyerName: string;
  organization: string;
  mobile: string;
  email: string;
  state: string;
  district: string;
  city: string;
  pinCode: string;
  businessAddress: string;
  businessType: BuyerBusinessType;
  requiredCommodities: string[];
  requiredQuantityTons: number;
  gstNumber: string;
  mandiLicenseNumber: string;
  verificationStatus: 'demo_unverified' | 'verified';
  isDemo: boolean;
  registeredAt: string;
}

export interface ProduceListing {
  id: string;
  farmerUid: string;
  farmerName: string;
  cropName: string;
  variety: string;
  grade: 'Grade A' | 'FAQ' | 'Export Grade';
  availableQuantity: number;
  unit: 'Quintal' | 'Ton';
  expectedPricePerUnit: number;
  minAcceptablePricePrivate?: number; // Never shown to buyers
  harvestDate: string;
  listedDate: string;
  pickupLocation: string;
  state: string;
  district: string;
  taluka: string;
  village: string;
  pinCode: string;
  photoPaths: string[];
  description: string;
  storageAvailable: boolean;
  transportationRequirement: 'farmer_can_arrange' | 'buyer_pickup_preferred' | 'shared_fpo_open';
  status: 'active' | 'paused' | 'sold';
  approxDistanceKm?: number;
  isDemo: boolean;
}

export type OfferStatus =
  | 'New Offer'
  | 'Under Review'
  | 'Counter Offer Sent'
  | 'Accepted'
  | 'Rejected'
  | 'Expired';

export interface NegotiationRoundEntry {
  id: string;
  actor: 'buyer' | 'farmer';
  actorName: string;
  action: 'initial_offer' | 'counter_offer' | 'accepted' | 'rejected' | 'under_review';
  pricePerUnit: number;
  quantity: number;
  unit: 'Quintal' | 'Ton';
  note: string;
  timestamp: string;
}

export interface ProduceOffer {
  id: string;
  listingId: string;
  cropName: string;
  farmerUid: string;
  farmerName: string;
  farmerLocation: string;
  buyerUid: string;
  buyerName: string;
  buyerOrganization: string;
  buyerState: string;
  buyerDistrict: string;
  buyerVerified: boolean;
  offerPricePerUnit: number;
  quantity: number;
  unit: 'Quintal' | 'Ton';
  pickupDate: string;
  additionalConditions: string;
  transportModePreference: BuyerTransportMode;
  status: OfferStatus;
  lastTurnBy: 'buyer' | 'farmer';
  history: NegotiationRoundEntry[];
  createdAt: string;
  updatedAt: string;
  isDemo: boolean;
}

export type DirectOrderStage =
  | 'offer_accepted'
  | 'order_confirmed'
  | 'pickup_scheduled'
  | 'vehicle_assigned'
  | 'produce_picked_up'
  | 'in_transit'
  | 'delivered'
  | 'payment_status_updated'
  | 'order_completed';

export type BuyerTransportMode =
  | 'own_vehicle'
  | 'farmer_arrange'
  | 'mandisetu_provider'
  | 'shared_transport';

export interface BuyerTransportArrangement {
  mode: BuyerTransportMode;
  vehicleType: string;
  capacityLabel: string;
  routeSummary: string;
  freightChargeInr: number;
  loadingChargeInr: number;
  unloadingChargeInr: number;
  otherChargesInr: number;
  totalEstimatedCostInr: number;
  buyerConfirmed: boolean;
  farmerConfirmed: boolean;
}

export interface DirectMarketplaceOrder {
  id: string;
  listingId: string;
  offerId: string;
  farmerUid: string;
  farmerName: string;
  buyerUid: string;
  buyerName: string;
  buyerOrganization: string;
  cropName: string;
  variety: string;
  grade: string;
  quantity: number;
  unit: 'Quintal' | 'Ton';
  agreedPricePerUnit: number;
  produceSubtotalInr: number;
  pickupLocation: string;
  deliveryLocation: string;
  pickupDate: string;
  stage: DirectOrderStage;
  paymentStatus: 'Pending Confirmation' | 'Invoice Issued' | 'Simulated Settlement Paid';
  transport: BuyerTransportArrangement;
  createdAt: string;
  updatedAt: string;
  isDemo: boolean;
}

export interface DemoResetLogEntry {
  id: string;
  adminUid: string;
  adminName: string;
  resetAt: string;
  restoredModules: string[];
  preservedCustomFarmersCount: number;
}

