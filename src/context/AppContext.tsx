import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  collection,
  getDocs,
  query,
  where,
  limit,
  deleteDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGooglePopup,
  signOutFirebase,
  testConnection,
} from '../firebase';
import {
  DEMO_BUYERS,
  DEMO_MANDI_PRICES,
  DEMO_REGISTERED_BUYERS_INDIA,
  INITIAL_BUYER_REQUIREMENTS,
  INITIAL_DEMO_BUYER_PROFILE,
  INITIAL_DEMO_DOCUMENTS,
  INITIAL_DEMO_FARMER,
  INITIAL_DIRECT_ORDERS,
  INITIAL_FPO_POOLS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_POOL_CONTRIBUTIONS,
  INITIAL_PRODUCE_LISTINGS,
  INITIAL_PRODUCE_OFFERS,
  INITIAL_SHARED_TRIPS,
  INITIAL_TRANSPORT_BOOKINGS,
  SAMPLE_DEMO_SOIL_REPORT,
} from '../data/demoData';
import { TRANSLATIONS, type TranslationPack } from '../i18n/translations';
import { resolveLocationIntelligence } from '../utils/ecosystemEngines';
import {
  applyNegotiationAction,
  buildTransportArrangement,
  createOrderFromAcceptedOffer,
  getNextOrderStage,
  normalizeQuantityTons,
} from '../utils/marketplaceEngine';
import type {
  AppNotification,
  BuyerProfile,
  BuyerRequirement,
  BuyerTransportMode,
  CropScanResult,
  DemoResetLogEntry,
  DirectMarketplaceOrder,
  FarmAiReport,
  FarmDocument,
  FarmerProfile,
  FpoPool,
  Language,
  LocationIntelligence,
  MandiPriceRecord,
  MarketplaceOrder,
  NotificationPreferences,
  OrderStatus,
  PoolContribution,
  ProduceListing,
  ProduceOffer,
  RegisteredBuyerProfile,
  SavedSchemeNote,
  SavedSeasonalPlan,
  SeasonalRecommendation,
  SharedTransportTrip,
  SoilHealthReport,
  ThemeMode,
  TransportBooking,
  UiMode,
  UserRole,
  UserSession,
  WeatherState,
} from '../types';

export type PrimaryTab = 'dashboard' | 'market' | 'transport' | 'fpo' | 'orders';
export type BuyerPrimaryTab = 'dashboard' | 'browse' | 'offers' | 'orders' | 'requirements' | 'profile';
export type SubModule =
  | null
  | 'profile'
  | 'documents'
  | 'schemes'
  | 'crop_intel'
  | 'equipment'
  | 'weather'
  | 'buyers'
  | 'notifications'
  | 'saved_markets'
  | 'location_intel'
  | 'register_farmer'
  | 'agri_store'
  | 'soil_health'
  | 'crop_scanner'
  | 'produce_marketplace'
  | 'demo_reset';

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationPack;
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  uiMode: UiMode;
  setUiMode: (mode: UiMode) => void;
  session: UserSession | null;
  authReady: boolean;
  firestoreConnected: boolean;
  activeTab: PrimaryTab;
  setActiveTab: (tab: PrimaryTab) => void;
  buyerTab: BuyerPrimaryTab;
  setBuyerTab: (tab: BuyerPrimaryTab) => void;
  activeSubModule: SubModule;
  setActiveSubModule: (mod: SubModule) => void;
  isAuthModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  isAiModalOpen: boolean;
  setAiModalOpen: (open: boolean) => void;
  aiInitialPrompt: string;
  openAiWithPrompt: (prompt: string) => void;
  loginDemoRole: (role: UserRole) => void;
  loginOtpDemo: (role: UserRole, mobile: string) => void;
  loginWithGoogle: (role: UserRole) => Promise<void>;
  registerBuyerAccountDemo: (buyerData: Omit<RegisteredBuyerProfile, 'uid' | 'id' | 'verificationStatus' | 'isDemo' | 'registeredAt'>) => void;
  logout: () => Promise<void>;
  // Multi-farmer preservation & switcher
  profile: FarmerProfile;
  activeFarmerId: string;
  registeredFarmers: FarmerProfile[];
  isPermanentDemoFarmerActive: boolean;
  switchActiveFarmer: (farmerId: string) => void;
  registerNewFarmer: (newProfile: Omit<FarmerProfile, 'uid' | 'id' | 'isDemoProfile'>) => Promise<FarmerProfile>;
  updateProfile: (next: FarmerProfile) => Promise<{ savedAsNew: boolean }>;
  // Buyer Portal profile & directory
  activeBuyerProfile: RegisteredBuyerProfile;
  registeredBuyers: RegisteredBuyerProfile[];
  allIndiaBuyers: RegisteredBuyerProfile[];
  registerOrUpdateBuyer: (next: Omit<RegisteredBuyerProfile, 'uid' | 'id' | 'verificationStatus' | 'isDemo' | 'registeredAt'> & { id?: string }) => Promise<RegisteredBuyerProfile>;
  // Farmer-to-Buyer Direct Produce Marketplace, Negotiation & 9-Stage Orders
  produceListings: ProduceListing[];
  publishProduceListing: (listing: Omit<ProduceListing, 'id' | 'farmerUid' | 'farmerName' | 'listedDate' | 'status' | 'isDemo'>) => Promise<ProduceListing>;
  updateProduceListing: (id: string, patch: Partial<ProduceListing>) => Promise<void>;
  togglePauseProduceListing: (id: string) => Promise<void>;
  deleteProduceListing: (id: string) => Promise<void>;
  produceOffers: ProduceOffer[];
  submitBuyerOffer: (params: {
    listing: ProduceListing;
    offerPricePerUnit: number;
    quantity: number;
    pickupDate: string;
    additionalConditions: string;
    transportModePreference: BuyerTransportMode;
  }) => Promise<ProduceOffer>;
  respondToOffer: (params: {
    offerId: string;
    actor: 'farmer' | 'buyer';
    action: 'accept' | 'reject' | 'counter' | 'mark_under_review';
    counterPricePerUnit?: number;
    counterQuantity?: number;
    note?: string;
  }) => Promise<void>;
  directOrders: DirectMarketplaceOrder[];
  advanceDirectOrderStage: (orderId: string) => Promise<void>;
  updateOrderTransportArrangement: (params: {
    orderId: string;
    mode: BuyerTransportMode;
    buyerConfirmed?: boolean;
    farmerConfirmed?: boolean;
  }) => Promise<void>;
  // Admin-Only Demo Reset
  canManageDemoReset: boolean;
  demoResetLogs: DemoResetLogEntry[];
  resetDemoData: () => Promise<{ ok: boolean; reason?: string }>;
  // Location intelligence & GPS
  locationIntelligence: LocationIntelligence | null;
  gpsLocation: { lat: number; lon: number; accuracyMeters?: number } | null;
  setGpsLocation: (coords: { lat: number; lon: number; accuracyMeters?: number } | null) => void;
  // Documents (scoped cleanly; Rajesh demo docs always preserved)
  documents: FarmDocument[];
  addDocument: (docItem: Omit<FarmDocument, 'id' | 'ownerId' | 'uploadedAt'>) => Promise<void>;
  replaceDocument: (id: string, nextFile: Partial<FarmDocument>) => Promise<void>;
  deleteDocument: (id: string) => Promise<void>;
  // Markets & Transport
  mandiPrices: MandiPriceRecord[];
  savedMarkets: string[];
  toggleSavedMarket: (marketName: string) => void;
  sharedTrips: SharedTransportTrip[];
  transportBookings: TransportBooking[];
  bookTransport: (booking: Omit<TransportBooking, 'id' | 'farmerUid' | 'createdAt' | 'isDemo'>) => Promise<void>;
  flaggedTransportIds: string[];
  reportTransportListing: (listingId: string, reason: string) => Promise<void>;
  // FPO & Orders & Buyers
  fpoPools: FpoPool[];
  contributions: PoolContribution[];
  contributeToPool: (poolId: string, crop: string, quantityTons: number) => Promise<void>;
  createFpoPool: (pool: Omit<FpoPool, 'id' | 'adminUid' | 'pooledTons' | 'interestedFarmersCount' | 'isDemo'>) => Promise<void>;
  updateFpoPoolStatus: (poolId: string, status: FpoPool['status']) => Promise<void>;
  orders: MarketplaceOrder[];
  advanceOrderStatus: (orderId: string) => Promise<void>;
  buyers: BuyerProfile[];
  buyerRequirements: BuyerRequirement[];
  postBuyerRequirement: (req: Omit<BuyerRequirement, 'id' | 'buyerUid' | 'createdAt' | 'isDemo'>) => Promise<void>;
  requestBuyerQuote: (buyer: BuyerProfile, commodity: string, quantityTons: number) => void;
  // Schemes & Alerts
  savedSchemes: Record<string, SavedSchemeNote>;
  saveSchemeNote: (schemeId: string, status: SavedSchemeNote['status'], notes: string) => Promise<void>;
  notifications: AppNotification[];
  markAllNotificationsRead: () => void;
  notificationPrefs: NotificationPreferences;
  updateNotificationPrefs: (next: Omit<NotificationPreferences, 'ownerId' | 'updatedAt'>) => Promise<void>;
  // Soil, Crop Scan & Seasonal Plans
  soilReports: SoilHealthReport[];
  activeSoilReport: SoilHealthReport | null;
  saveSoilReport: (report: SoilHealthReport) => Promise<void>;
  cropScans: CropScanResult[];
  saveCropScan: (scan: CropScanResult) => Promise<void>;
  savedSeasonalPlans: SavedSeasonalPlan[];
  toggleSaveSeasonalPlan: (rec: SeasonalRecommendation) => Promise<void>;
  // Weather, Report & Voice
  weather: WeatherState;
  refreshWeather: (lat?: number, lon?: number, location?: string) => Promise<void>;
  farmReport: FarmAiReport | null;
  setFarmReport: (report: FarmAiReport | null) => void;
  speechText: (text: string) => void;
  isSpeaking: boolean;
  stopSpeech: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_PREFIX = 'mandisetu_v2_';

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveStored<T>(key: string, value: T) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // ignore storage quota overflow for large previews
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => loadStored<Language>('lang', 'mr'));
  const [theme, setThemeState] = useState<ThemeMode>(() => loadStored<ThemeMode>('theme', 'light'));
  const [uiMode, setUiModeState] = useState<UiMode>(() => loadStored<UiMode>('uiMode', 'standard'));

  const [session, setSession] = useState<UserSession | null>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return {
        uid: 'demo_farmer_rajesh',
        role: 'farmer',
        displayName: 'राजेश देशमुख (Demo Farmer)',
        mobile: '+91 98220 41234',
        authMode: 'demo',
        emailVerified: true,
      };
    }
    return loadStored<UserSession | null>('session', null);
  });

  const [authReady, setAuthReady] = useState(false);
  const [firestoreConnected, setFirestoreConnected] = useState(false);
  const [activeTab, setActiveTab] = useState<PrimaryTab>('dashboard');
  const [buyerTab, setBuyerTab] = useState<BuyerPrimaryTab>(() =>
    loadStored<BuyerPrimaryTab>('buyerTab', 'dashboard')
  );
  const [activeSubModule, setActiveSubModule] = useState<SubModule>(null);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [isAiModalOpen, setAiModalOpen] = useState(false);
  const [aiInitialPrompt, setAiInitialPrompt] = useState('');

  // Permanent Rajesh Deshmukh demo profile is ALWAYS INITIAL_DEMO_FARMER and never overwritten.
  const [registeredFarmers, setRegisteredFarmers] = useState<FarmerProfile[]>(() =>
    loadStored<FarmerProfile[]>('registeredFarmers', [])
  );
  const [activeFarmerId, setActiveFarmerId] = useState<string>(() =>
    loadStored<string>('activeFarmerId', INITIAL_DEMO_FARMER.uid)
  );
  const [gpsLocation, setGpsLocation] = useState<{ lat: number; lon: number; accuracyMeters?: number } | null>(() =>
    loadStored('gpsLocation', null)
  );

  const [registeredBuyers, setRegisteredBuyers] = useState<RegisteredBuyerProfile[]>(() =>
    loadStored<RegisteredBuyerProfile[]>('registeredBuyers', [])
  );
  const [produceListings, setProduceListings] = useState<ProduceListing[]>(() =>
    loadStored<ProduceListing[]>('produceListings', INITIAL_PRODUCE_LISTINGS)
  );
  const [produceOffers, setProduceOffers] = useState<ProduceOffer[]>(() =>
    loadStored<ProduceOffer[]>('produceOffers', INITIAL_PRODUCE_OFFERS)
  );
  const [directOrders, setDirectOrders] = useState<DirectMarketplaceOrder[]>(() =>
    loadStored<DirectMarketplaceOrder[]>('directOrders', INITIAL_DIRECT_ORDERS)
  );
  const [demoResetLogs, setDemoResetLogs] = useState<DemoResetLogEntry[]>(() =>
    loadStored<DemoResetLogEntry[]>('demoResetLogs', [])
  );

  const [userDocuments, setUserDocuments] = useState<FarmDocument[]>(() => loadStored('userDocuments', []));
  const [savedMarkets, setSavedMarkets] = useState<string[]>(() => loadStored('savedMarkets', ['Chakan', 'Pune Gultekdi']));
  const [transportBookings, setTransportBookings] = useState<TransportBooking[]>(() =>
    loadStored('transportBookings', INITIAL_TRANSPORT_BOOKINGS)
  );
  const [flaggedTransportIds, setFlaggedTransportIds] = useState<string[]>(() =>
    loadStored('flaggedTransportIds', [])
  );
  const [fpoPools, setFpoPools] = useState<FpoPool[]>(() => loadStored('fpoPools', INITIAL_FPO_POOLS));
  const [contributions, setContributions] = useState<PoolContribution[]>(() =>
    loadStored('contributions', INITIAL_POOL_CONTRIBUTIONS)
  );
  const [orders, setOrders] = useState<MarketplaceOrder[]>(() => loadStored('orders', INITIAL_ORDERS));
  const [buyerRequirements, setBuyerRequirements] = useState<BuyerRequirement[]>(() =>
    loadStored('buyerRequirements', INITIAL_BUYER_REQUIREMENTS)
  );
  const [savedSchemes, setSavedSchemes] = useState<Record<string, SavedSchemeNote>>(() =>
    loadStored('savedSchemes', {})
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadStored('notifications', INITIAL_NOTIFICATIONS)
  );
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences>(() =>
    loadStored<NotificationPreferences>('notificationPrefs', {
      ownerId: 'demo_farmer_rajesh',
      emailConsent: false,
      emailAddress: '',
      marketAlerts: true,
      schemeAlerts: true,
      seasonalAlerts: true,
      transportAlerts: true,
      updatedAt: new Date().toISOString().slice(0, 10),
    })
  );

  const [userSoilReports, setUserSoilReports] = useState<SoilHealthReport[]>(() =>
    loadStored<SoilHealthReport[]>('userSoilReports', [])
  );
  const [cropScans, setCropScans] = useState<CropScanResult[]>(() =>
    loadStored<CropScanResult[]>('cropScans', [])
  );
  const [savedSeasonalPlans, setSavedSeasonalPlans] = useState<SavedSeasonalPlan[]>(() =>
    loadStored<SavedSeasonalPlan[]>('savedSeasonalPlans', [])
  );

  const [farmReport, setFarmReport] = useState<FarmAiReport | null>(() => loadStored('farmReport', null));
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [weather, setWeather] = useState<WeatherState>({
    loading: false,
    available: false,
    isLive: false,
    location: 'Talegaon Dabhade, Pune',
  });

  // Resolve active farmer profile cleanly without ever mutating INITIAL_DEMO_FARMER
  const isPermanentDemoFarmerActive = activeFarmerId === INITIAL_DEMO_FARMER.uid;
  const profile: FarmerProfile = useMemo(() => {
    if (activeFarmerId === INITIAL_DEMO_FARMER.uid) {
      return INITIAL_DEMO_FARMER;
    }
    const found = registeredFarmers.find((f) => (f.id || f.uid) === activeFarmerId);
    return found || INITIAL_DEMO_FARMER;
  }, [activeFarmerId, registeredFarmers]);

  // Scoped documents: Rajesh Deshmukh ALWAYS retains his exact INITIAL_DEMO_DOCUMENTS
  const documents: FarmDocument[] = useMemo(() => {
    if (activeFarmerId === INITIAL_DEMO_FARMER.uid) {
      return INITIAL_DEMO_DOCUMENTS;
    }
    return userDocuments.filter((d) => d.ownerId === activeFarmerId);
  }, [activeFarmerId, userDocuments]);

  // Scoped soil reports: Rajesh Deshmukh includes SAMPLE_DEMO_SOIL_REPORT plus any saved reports for active farm
  const soilReports: SoilHealthReport[] = useMemo(() => {
    const own = userSoilReports.filter((r) => r.farmProfileId === activeFarmerId);
    if (activeFarmerId === INITIAL_DEMO_FARMER.uid) {
      return [...own, SAMPLE_DEMO_SOIL_REPORT];
    }
    return own;
  }, [activeFarmerId, userSoilReports]);

  const activeSoilReport = soilReports[0] ?? null;

  const locationIntelligence = useMemo(
    () => resolveLocationIntelligence(profile.state, profile.district, profile.taluka, profile.village),
    [profile.state, profile.district, profile.taluka, profile.village]
  );

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    saveStored('lang', lang);
    document.documentElement.lang = lang;
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
    saveStored('theme', mode);
    document.documentElement.classList.toggle('dark', mode === 'dark');
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      saveStored('theme', next);
      document.documentElement.classList.toggle('dark', next === 'dark');
      return next;
    });
  }, []);

  const setUiMode = useCallback((mode: UiMode) => {
    setUiModeState(mode);
    saveStored('uiMode', mode);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    saveStored('registeredFarmers', registeredFarmers);
  }, [registeredFarmers]);

  useEffect(() => {
    saveStored('activeFarmerId', activeFarmerId);
  }, [activeFarmerId]);

  useEffect(() => {
    saveStored('gpsLocation', gpsLocation);
  }, [gpsLocation]);

  useEffect(() => {
    saveStored('userDocuments', userDocuments);
  }, [userDocuments]);

  useEffect(() => {
    saveStored('savedMarkets', savedMarkets);
  }, [savedMarkets]);

  useEffect(() => {
    saveStored('transportBookings', transportBookings);
  }, [transportBookings]);

  useEffect(() => {
    saveStored('flaggedTransportIds', flaggedTransportIds);
  }, [flaggedTransportIds]);

  useEffect(() => {
    saveStored('fpoPools', fpoPools);
  }, [fpoPools]);

  useEffect(() => {
    saveStored('contributions', contributions);
  }, [contributions]);

  useEffect(() => {
    saveStored('orders', orders);
  }, [orders]);

  useEffect(() => {
    saveStored('buyerRequirements', buyerRequirements);
  }, [buyerRequirements]);

  useEffect(() => {
    saveStored('savedSchemes', savedSchemes);
  }, [savedSchemes]);

  useEffect(() => {
    saveStored('notifications', notifications);
  }, [notifications]);

  useEffect(() => {
    saveStored('notificationPrefs', notificationPrefs);
  }, [notificationPrefs]);

  useEffect(() => {
    saveStored('userSoilReports', userSoilReports);
  }, [userSoilReports]);

  useEffect(() => {
    saveStored('cropScans', cropScans);
  }, [cropScans]);

  useEffect(() => {
    saveStored('savedSeasonalPlans', savedSeasonalPlans);
  }, [savedSeasonalPlans]);

  useEffect(() => {
    saveStored('farmReport', farmReport);
  }, [farmReport]);

  useEffect(() => {
    saveStored('session', session);
  }, [session]);

  useEffect(() => {
    saveStored('buyerTab', buyerTab);
  }, [buyerTab]);

  useEffect(() => {
    saveStored('registeredBuyers', registeredBuyers);
  }, [registeredBuyers]);

  useEffect(() => {
    saveStored('produceListings', produceListings);
  }, [produceListings]);

  useEffect(() => {
    saveStored('produceOffers', produceOffers);
  }, [produceOffers]);

  useEffect(() => {
    saveStored('directOrders', directOrders);
  }, [directOrders]);

  useEffect(() => {
    saveStored('demoResetLogs', demoResetLogs);
  }, [demoResetLogs]);

  const activeBuyerProfile: RegisteredBuyerProfile = useMemo(() => {
    if (session?.role === 'buyer') {
      const own = registeredBuyers.find((b) => b.uid === session.uid || b.id === session.uid);
      if (own) return own;
    }
    return registeredBuyers[0] || INITIAL_DEMO_BUYER_PROFILE;
  }, [registeredBuyers, session]);

  const allIndiaBuyers = useMemo(() => {
    const customIds = new Set(registeredBuyers.map((b) => b.id));
    return [...registeredBuyers, ...DEMO_REGISTERED_BUYERS_INDIA.filter((d) => !customIds.has(d.id))];
  }, [registeredBuyers]);

  const canManageDemoReset = useMemo(
    () =>
      session?.role === 'fpo_admin' ||
      session?.email === 'vedantchaudhari512@gmail.com',
    [session]
  );

  const refreshWeather = useCallback(async (lat = 18.7376, lon = 73.6758, location = 'Talegaon Dabhade, Pune') => {
    setWeather((prev) => ({ ...prev, loading: true, location }));
    try {
      const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}&location=${encodeURIComponent(location)}`);
      const data = await res.json();
      setWeather({
        loading: false,
        available: Boolean(data.available),
        isLive: Boolean(data.isLive),
        location: data.location || location,
        source: data.source,
        fetchedAt: data.fetchedAt,
        reason: data.reason,
        current: data.current,
        daily: data.daily,
      });
    } catch {
      setWeather({
        loading: false,
        available: false,
        isLive: false,
        location,
        reason: 'Unable to reach server weather endpoint.',
      });
    }
  }, []);

  useEffect(() => {
    testConnection().then((ok) => setFirestoreConnected(ok));
    refreshWeather();

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userSnap = await getDoc(doc(db, 'users', user.uid));
          const role = (userSnap.exists() ? userSnap.data().role : 'farmer') as UserRole;
          setSession({
            uid: user.uid,
            role,
            displayName: user.displayName || user.email || 'MANDISETU User',
            email: user.email || undefined,
            authMode: 'firebase_google',
            emailVerified: user.emailVerified,
          });

          const farmsSnap = await getDocs(query(collection(db, 'users', user.uid, 'registeredFarms'), limit(20)));
          if (!farmsSnap.empty) {
            const loadedFarms = farmsSnap.docs.map((d) => ({ ...(d.data() as FarmerProfile), id: d.id }));
            setRegisteredFarmers(loadedFarms);
            setActiveFarmerId(loadedFarms[0].id || user.uid);
          } else {
            const privSnap = await getDoc(doc(db, 'users', user.uid, 'private', 'profile'));
            if (privSnap.exists()) {
              const pData = { ...(privSnap.data() as FarmerProfile), uid: user.uid, id: `farm_${user.uid}` };
              setRegisteredFarmers([pData]);
              setActiveFarmerId(pData.id!);
            }
          }

          const docsSnap = await getDocs(query(collection(db, 'users', user.uid, 'documents'), limit(30)));
          if (!docsSnap.empty) {
            const loadedDocs = docsSnap.docs.map((d) => {
              const raw = d.data();
              return {
                id: raw.id,
                ownerId: raw.ownerId,
                category: raw.category,
                title: raw.title,
                fileName: raw.fileName,
                mimeType: raw.mimeType,
                sizeBytes: raw.sizeBytes,
                uploadStatus: raw.uploadStatus,
                notes: raw.notes || '',
                uploadedAt: new Date().toISOString().slice(0, 10),
              } as FarmDocument;
            });
            setUserDocuments(loadedDocs);
          }

          const bookingsSnap = await getDocs(
            query(collection(db, 'transportBookings'), where('farmerUid', '==', user.uid), limit(25))
          );
          if (!bookingsSnap.empty) {
            setTransportBookings(
              bookingsSnap.docs.map((d) => ({ ...(d.data() as TransportBooking), isDemo: false }))
            );
          }
        } catch (err) {
          console.warn('Firestore hydration note:', err);
        }
      }
      setAuthReady(true);
    });

    return () => unsub();
  }, [refreshWeather]);

  const loginDemoRole = useCallback((role: UserRole) => {
    const names: Record<UserRole, string> = {
      farmer: 'राजेश देशमुख (Demo Farmer)',
      fpo_admin: 'सह्याद्री इंद्रायणी FPO Admin (Demo)',
      buyer: 'विक्रम कुलकर्णी · Sahyadri Retail (Demo)',
    };
    const uids: Record<UserRole, string> = {
      farmer: 'demo_farmer_rajesh',
      fpo_admin: 'demo_fpo_admin',
      buyer: 'demo_buyer_vikram',
    };
    setSession({
      uid: uids[role],
      role,
      displayName: names[role],
      authMode: 'demo',
      emailVerified: true,
    });
    if (role === 'farmer') {
      setActiveFarmerId(INITIAL_DEMO_FARMER.uid);
    }
    setAuthModalOpen(false);
    setActiveSubModule(null);
    if (role === 'buyer') {
      setBuyerTab('dashboard');
    } else if (role === 'fpo_admin') {
      setActiveTab('fpo');
    } else {
      setActiveTab('dashboard');
    }
  }, []);

  const loginOtpDemo = useCallback((role: UserRole, mobile: string) => {
    setSession({
      uid: `demo_otp_${role}`,
      role,
      displayName: role === 'farmer' ? `Farmer (${mobile})` : role === 'fpo_admin' ? `FPO Admin (${mobile})` : `Buyer (${mobile})`,
      mobile,
      authMode: 'otp_demo',
      emailVerified: true,
    });
    setAuthModalOpen(false);
    setActiveSubModule(null);
    if (role === 'buyer') {
      setBuyerTab('dashboard');
    } else {
      setActiveTab(role === 'farmer' ? 'dashboard' : 'fpo');
    }
  }, []);

  const loginWithGoogle = useCallback(
    async (role: UserRole) => {
      const cred = await signInWithGooglePopup();
      const user = cred.user;
      const safeRole: UserRole = role === 'buyer' ? 'buyer' : 'farmer';
      const userRef = doc(db, 'users', user.uid);
      try {
        const existing = await getDoc(userRef);
        if (!existing.exists()) {
          await setDoc(userRef, {
            uid: user.uid,
            role: safeRole,
            displayName: user.displayName || user.email || 'Farmer',
            preferredLanguage: language,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
      }
      setSession({
        uid: user.uid,
        role: safeRole,
        displayName: user.displayName || user.email || 'MANDISETU User',
        email: user.email || undefined,
        authMode: 'firebase_google',
        emailVerified: user.emailVerified,
      });
      setAuthModalOpen(false);
      setActiveSubModule(null);
      if (safeRole === 'buyer') {
        setBuyerTab('dashboard');
      } else {
        setActiveTab('dashboard');
      }
    },
    [language]
  );

  const logout = useCallback(async () => {
    if (session?.authMode === 'firebase_google') {
      await signOutFirebase();
    }
    setSession(null);
    setActiveSubModule(null);
    setActiveTab('dashboard');
    setBuyerTab('dashboard');
  }, [session]);

  const switchActiveFarmer = useCallback(
    (farmerId: string) => {
      setActiveFarmerId(farmerId);
      const target =
        farmerId === INITIAL_DEMO_FARMER.uid
          ? INITIAL_DEMO_FARMER
          : registeredFarmers.find((f) => (f.id || f.uid) === farmerId);
      if (target) {
        const intel = resolveLocationIntelligence(target.state, target.district, target.taluka, target.village);
        if (intel) {
          refreshWeather(intel.lat, intel.lon, `${target.village}, ${target.district}`);
        }
      }
    },
    [registeredFarmers, refreshWeather]
  );

  const registerNewFarmer = useCallback(
    async (newProfile: Omit<FarmerProfile, 'uid' | 'id' | 'isDemoProfile'>): Promise<FarmerProfile> => {
      const farmId = `farm_${Date.now()}`;
      const ownerUid = session?.authMode === 'firebase_google' && auth.currentUser ? auth.currentUser.uid : farmId;
      const created: FarmerProfile = {
        ...newProfile,
        uid: ownerUid,
        id: farmId,
        isDemoProfile: false,
      };
      setRegisteredFarmers((prev) => [created, ...prev]);
      setActiveFarmerId(farmId);

      const intel = resolveLocationIntelligence(created.state, created.district, created.taluka, created.village);
      if (intel) {
        refreshWeather(intel.lat, intel.lon, `${created.village}, ${created.district}`);
      }

      if (session?.authMode === 'firebase_google' && auth.currentUser) {
        const uid = auth.currentUser.uid;
        try {
          await setDoc(doc(db, 'users', uid, 'registeredFarms', farmId), {
            ...created,
            uid,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${uid}/registeredFarms/${farmId}`);
        }
      }

      setNotifications((prev) => [
        {
          id: `n_${Date.now()}`,
          title: `New Farmer Registered: ${created.fullName}`,
          message: `${created.village}, ${created.taluka}, ${created.district} saved separately without altering Rajesh Deshmukh demo.`,
          timestamp: 'Just now',
          read: false,
          category: 'seasonal',
        },
        ...prev,
      ]);

      return created;
    },
    [refreshWeather, session]
  );

  const updateProfile = useCallback(
    async (next: FarmerProfile): Promise<{ savedAsNew: boolean }> => {
      // Never overwrite Rajesh Deshmukh permanent demonstration profile!
      if (activeFarmerId === INITIAL_DEMO_FARMER.uid) {
        const created = await registerNewFarmer({
          ...next,
          fullName: next.fullName.includes('Rajesh Deshmukh')
            ? `${next.fullName} (Custom Copy)`
            : next.fullName,
        });
        return { savedAsNew: Boolean(created) };
      }

      const targetId = next.id || activeFarmerId;
      const updated = { ...next, id: targetId };
      setRegisteredFarmers((prev) =>
        prev.map((f) => ((f.id || f.uid) === targetId ? updated : f))
      );

      if (session?.authMode === 'firebase_google' && auth.currentUser) {
        const uid = auth.currentUser.uid;
        try {
          await setDoc(
            doc(db, 'users', uid, 'registeredFarms', targetId),
            {
              ...updated,
              uid,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${uid}/registeredFarms/${targetId}`);
        }
      }
      return { savedAsNew: false };
    },
    [activeFarmerId, registerNewFarmer, session]
  );

  const addDocument = useCallback(
    async (docItem: Omit<FarmDocument, 'id' | 'ownerId' | 'uploadedAt'>) => {
      const id = `doc_${Date.now()}`;
      const ownerId = activeFarmerId === INITIAL_DEMO_FARMER.uid ? `custom_${Date.now()}` : activeFarmerId;
      const newDoc: FarmDocument = {
        ...docItem,
        id,
        ownerId,
        uploadedAt: new Date().toISOString().slice(0, 10),
      };
      setUserDocuments((prev) => [newDoc, ...prev]);

      if (session?.authMode === 'firebase_google' && auth.currentUser) {
        const uid = auth.currentUser.uid;
        try {
          await setDoc(doc(db, 'users', uid, 'documents', id), {
            id,
            ownerId: uid,
            category: docItem.category,
            title: docItem.title.slice(0, 140),
            fileName: docItem.fileName.slice(0, 180),
            mimeType: docItem.mimeType.slice(0, 80),
            sizeBytes: docItem.sizeBytes,
            uploadStatus: docItem.uploadStatus,
            notes: docItem.notes.slice(0, 400),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${uid}/documents/${id}`);
        }
      }
    },
    [activeFarmerId, session]
  );

  const replaceDocument = useCallback(async (id: string, nextFile: Partial<FarmDocument>) => {
    setUserDocuments((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, ...nextFile, uploadedAt: new Date().toISOString().slice(0, 10) } : d
      )
    );
  }, []);

  const deleteDocument = useCallback(
    async (id: string) => {
      if (id === 'doc_712_demo' || id === 'doc_8a_demo') return; // preserve Rajesh demo docs
      setUserDocuments((prev) => prev.filter((d) => d.id !== id));
      if (session?.authMode === 'firebase_google' && auth.currentUser) {
        const uid = auth.currentUser.uid;
        try {
          await deleteDoc(doc(db, 'users', uid, 'documents', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `users/${uid}/documents/${id}`);
        }
      }
    },
    [session]
  );

  const toggleSavedMarket = useCallback((marketName: string) => {
    setSavedMarkets((prev) =>
      prev.includes(marketName) ? prev.filter((m) => m !== marketName) : [...prev, marketName]
    );
  }, []);

  const bookTransport = useCallback(
    async (booking: Omit<TransportBooking, 'id' | 'farmerUid' | 'createdAt' | 'isDemo'>) => {
      const id = `tb_${Date.now()}`;
      const uid = session?.uid || activeFarmerId;
      const created: TransportBooking = {
        ...booking,
        id,
        farmerUid: uid,
        createdAt: new Date().toISOString().slice(0, 10),
        isDemo: session?.authMode !== 'firebase_google',
      };
      setTransportBookings((prev) => [created, ...prev]);
      setNotifications((prev) => [
        {
          id: `n_${Date.now()}`,
          title: `Transport Request Logged (${booking.targetMandi})`,
          message: `${booking.vehicleType} · ${booking.quantityTons} Tons · Est. ₹${booking.estimatedCostInr}`,
          timestamp: 'Just now',
          read: false,
          category: 'transport',
        },
        ...prev,
      ]);

      if (session?.authMode === 'firebase_google' && auth.currentUser) {
        try {
          await setDoc(doc(db, 'transportBookings', id), {
            id,
            farmerUid: auth.currentUser.uid,
            originVillage: booking.originVillage,
            targetMandi: booking.targetMandi,
            vehicleType: booking.vehicleType,
            isShared: booking.isShared,
            sharedTripTitle: booking.sharedTripTitle || '',
            quantityTons: booking.quantityTons,
            estimatedCostInr: booking.estimatedCostInr,
            status: booking.status,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `transportBookings/${id}`);
        }
      }
    },
    [activeFarmerId, session]
  );

  const reportTransportListing = useCallback(
    async (listingId: string, reason: string) => {
      const id = `trep_${Date.now()}`;
      setFlaggedTransportIds((prev) => (prev.includes(listingId) ? prev : [...prev, listingId]));
      setNotifications((prev) => [
        {
          id: `n_${Date.now()}`,
          title: `Transport Listing Flagged (${listingId})`,
          message: `Report recorded: ${reason.slice(0, 100)}`,
          timestamp: 'Just now',
          read: false,
          category: 'transport',
        },
        ...prev,
      ]);
      if (session?.authMode === 'firebase_google' && auth.currentUser) {
        try {
          await setDoc(doc(db, 'transportReports', id), {
            id,
            reporterUid: auth.currentUser.uid,
            listingId: listingId.slice(0, 128),
            reason: reason.slice(0, 600),
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `transportReports/${id}`);
        }
      }
    },
    [session]
  );

  const contributeToPool = useCallback(
    async (poolId: string, crop: string, quantityTons: number) => {
      const targetPool = fpoPools.find((p) => p.id === poolId);
      if (!targetPool) return;

      const contribution: PoolContribution = {
        id: `contrib_${Date.now()}`,
        poolId,
        farmerUid: session?.uid || activeFarmerId,
        farmerName: profile.fullName,
        village: profile.village,
        crop,
        quantityTons,
        status: 'pending',
        createdAt: new Date().toISOString().slice(0, 10),
      };

      setContributions((prev) => [contribution, ...prev]);
      setFpoPools((prev) =>
        prev.map((p) =>
          p.id === poolId
            ? {
                ...p,
                pooledTons: Number((p.pooledTons + quantityTons).toFixed(2)),
                interestedFarmersCount: p.interestedFarmersCount + 1,
              }
            : p
        )
      );

      const newOrder: MarketplaceOrder = {
        id: `ORD-MS-${Math.floor(3000 + Math.random() * 6000)}`,
        farmerUid: session?.uid || activeFarmerId,
        fpoAdminUid: targetPool.adminUid,
        crop: `${crop} (${targetPool.grade})`,
        quantityQuintals: Math.round(quantityTons * 10),
        buyerName: `${targetPool.fpoName} Collective Lot`,
        fpoName: targetPool.fpoName,
        transportInfo: `Pending FPO Pickup · ${profile.village}`,
        orderDate: new Date().toISOString().slice(0, 10),
        status: 'request_submitted',
        estimatedAmountInr: Math.round(
          quantityTons * 10 * (targetPool.referenceMandiPrice + targetPool.bonusPerQuintal)
        ),
        isDemo: true,
      };
      setOrders((prev) => [newOrder, ...prev]);
      setNotifications((prev) => [
        {
          id: `n_${Date.now()}`,
          title: `Pool Contribution Submitted (${quantityTons} Tons)`,
          message: `Added to ${targetPool.poolTitle}. Order ${newOrder.id} created for tracking.`,
          timestamp: 'Just now',
          read: false,
          category: 'fpo',
        },
        ...prev,
      ]);
    },
    [activeFarmerId, fpoPools, profile, session]
  );

  const createFpoPool = useCallback(
    async (pool: Omit<FpoPool, 'id' | 'adminUid' | 'pooledTons' | 'interestedFarmersCount' | 'isDemo'>) => {
      const created: FpoPool = {
        ...pool,
        id: `pool_${Date.now()}`,
        adminUid: session?.uid || 'demo_fpo_admin',
        pooledTons: 0,
        interestedFarmersCount: 0,
        isDemo: true,
      };
      setFpoPools((prev) => [created, ...prev]);
    },
    [session]
  );

  const updateFpoPoolStatus = useCallback(async (poolId: string, status: FpoPool['status']) => {
    setFpoPools((prev) => prev.map((p) => (p.id === poolId ? { ...p, status } : p)));
  }, []);

  const advanceOrderStatus = useCallback(async (orderId: string) => {
    const flow: OrderStatus[] = [
      'request_submitted',
      'fpo_verified',
      'vehicle_assigned',
      'delivered',
      'payment_credited',
    ];
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const idx = flow.indexOf(o.status);
        if (idx === -1 || idx >= flow.length - 1) return o;
        const nextStatus = flow[idx + 1];
        return { ...o, status: nextStatus };
      })
    );
  }, []);

  const postBuyerRequirement = useCallback(
    async (req: Omit<BuyerRequirement, 'id' | 'buyerUid' | 'createdAt' | 'isDemo'>) => {
      const created: BuyerRequirement = {
        ...req,
        id: `req_${Date.now()}`,
        buyerUid: session?.uid || 'demo_buyer_vikram',
        createdAt: new Date().toISOString().slice(0, 10),
        isDemo: true,
      };
      setBuyerRequirements((prev) => [created, ...prev]);
    },
    [session]
  );

  const requestBuyerQuote = useCallback(
    (buyer: BuyerProfile, commodity: string, quantityTons: number) => {
      setNotifications((prev) => [
        {
          id: `n_${Date.now()}`,
          title: `Quotation Requested: ${buyer.organization}`,
          message: `Sent quote inquiry for ${quantityTons} Tons of ${commodity} (Demo Buyer Workflow).`,
          timestamp: 'Just now',
          read: false,
          category: 'order',
        },
        ...prev,
      ]);
    },
    []
  );

  const saveSchemeNote = useCallback(
    async (schemeId: string, status: SavedSchemeNote['status'], notes: string) => {
      const updatedAt = new Date().toISOString().slice(0, 10);
      setSavedSchemes((prev) => ({
        ...prev,
        [schemeId]: { schemeId, status, notes, updatedAt },
      }));

      if (session?.authMode === 'firebase_google' && auth.currentUser) {
        const uid = auth.currentUser.uid;
        try {
          await setDoc(doc(db, 'users', uid, 'savedSchemes', schemeId), {
            schemeId,
            ownerId: uid,
            status,
            notes: notes.slice(0, 800),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${uid}/savedSchemes/${schemeId}`);
        }
      }
    },
    [session]
  );

  const updateNotificationPrefs = useCallback(
    async (next: Omit<NotificationPreferences, 'ownerId' | 'updatedAt'>) => {
      const uid = session?.uid || activeFarmerId;
      const updated: NotificationPreferences = {
        ...next,
        ownerId: uid,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      setNotificationPrefs(updated);
      if (session?.authMode === 'firebase_google' && auth.currentUser) {
        const authUid = auth.currentUser.uid;
        try {
          await setDoc(doc(db, 'users', authUid, 'preferences', 'alerts'), {
            ...updated,
            ownerId: authUid,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${authUid}/preferences/alerts`);
        }
      }
    },
    [activeFarmerId, session]
  );

  const saveSoilReport = useCallback(
    async (report: SoilHealthReport) => {
      setUserSoilReports((prev) => [report, ...prev]);
      if (session?.authMode === 'firebase_google' && auth.currentUser) {
        const uid = auth.currentUser.uid;
        try {
          await setDoc(doc(db, 'users', uid, 'soilReports', report.id), {
            id: report.id,
            ownerId: uid,
            farmProfileId: report.farmProfileId,
            fileName: report.fileName.slice(0, 180),
            sourceType: report.sourceType,
            summary: report.summary.slice(0, 1600),
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${uid}/soilReports/${report.id}`);
        }
      }
    },
    [session]
  );

  const saveCropScan = useCallback(
    async (scan: CropScanResult) => {
      setCropScans((prev) => [scan, ...prev]);
      if (session?.authMode === 'firebase_google' && auth.currentUser) {
        const uid = auth.currentUser.uid;
        try {
          await setDoc(doc(db, 'users', uid, 'cropScans', scan.id), {
            id: scan.id,
            ownerId: uid,
            crop: scan.crop.slice(0, 80),
            plantPart: scan.plantPart,
            observedSymptoms: scan.observedSymptoms.slice(0, 800),
            confidenceNote: scan.confidenceAndUncertainty.slice(0, 400),
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${uid}/cropScans/${scan.id}`);
        }
      }
    },
    [session]
  );

  const toggleSaveSeasonalPlan = useCallback(
    async (rec: SeasonalRecommendation) => {
      const exists = savedSeasonalPlans.some((p) => p.id === rec.id);
      if (exists) {
        setSavedSeasonalPlans((prev) => prev.filter((p) => p.id !== rec.id));
        if (session?.authMode === 'firebase_google' && auth.currentUser) {
          try {
            await deleteDoc(doc(db, 'users', auth.currentUser.uid, 'savedSeasonalPlans', rec.id));
          } catch (err) {
            handleFirestoreError(err, OperationType.DELETE, `users/${auth.currentUser.uid}/savedSeasonalPlans/${rec.id}`);
          }
        }
        return;
      }

      const plan: SavedSeasonalPlan = {
        id: rec.id,
        ownerId: session?.uid || activeFarmerId,
        season: rec.season,
        cropOrActivity: rec.cropOrActivity,
        rationale: rec.reasonForRecommendation,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      setSavedSeasonalPlans((prev) => [plan, ...prev]);
      if (session?.authMode === 'firebase_google' && auth.currentUser) {
        const uid = auth.currentUser.uid;
        try {
          await setDoc(doc(db, 'users', uid, 'savedSeasonalPlans', rec.id), {
            id: rec.id,
            ownerId: uid,
            season: rec.season.slice(0, 40),
            cropOrActivity: rec.cropOrActivity.slice(0, 140),
            rationale: rec.reasonForRecommendation.slice(0, 800),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${uid}/savedSeasonalPlans/${rec.id}`);
        }
      }
    },
    [activeFarmerId, savedSeasonalPlans, session]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const openAiWithPrompt = useCallback((prompt: string) => {
    setAiInitialPrompt(prompt);
    setAiModalOpen(true);
  }, []);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speechText = useCallback(
    (text: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      utter.rate = 0.95;
      utter.onstart = () => setIsSpeaking(true);
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utter);
    },
    [language]
  );

  // ==================================================
  // BUYER PORTAL, PRODUCE MARKETPLACE & DEMO RESET ACTIONS
  // ==================================================

  const registerOrUpdateBuyer = useCallback(
    async (
      next: Omit<RegisteredBuyerProfile, 'uid' | 'id' | 'verificationStatus' | 'isDemo' | 'registeredAt'> & { id?: string }
    ): Promise<RegisteredBuyerProfile> => {
      const uid = session?.uid || `buyer_${Date.now()}`;
      const buyerId = next.id || `buyer_${uid}`;
      const isGoogleVerified = session?.authMode === 'firebase_google';
      const profileObj: RegisteredBuyerProfile = {
        ...next,
        uid,
        id: buyerId,
        // Never falsely claim demo buyers are verified!
        verificationStatus: 'demo_unverified',
        isDemo: !isGoogleVerified,
        registeredAt: new Date().toISOString().slice(0, 10),
      };

      setRegisteredBuyers((prev) => {
        const without = prev.filter((b) => b.uid !== uid && b.id !== buyerId);
        return [profileObj, ...without];
      });

      if (session?.role === 'buyer') {
        setSession((prev) =>
          prev
            ? {
                ...prev,
                displayName: `${next.buyerName} · ${next.organization}`,
              }
            : prev
        );
      }

      if (isGoogleVerified && auth.currentUser) {
        try {
          await setDoc(doc(db, 'registeredBuyers', auth.currentUser.uid), {
            uid: auth.currentUser.uid,
            id: auth.currentUser.uid,
            buyerName: next.buyerName.slice(0, 120),
            organization: next.organization.slice(0, 140),
            mobile: next.mobile.slice(0, 20),
            email: next.email.slice(0, 160),
            state: next.state.slice(0, 60),
            district: next.district.slice(0, 60),
            city: next.city.slice(0, 80),
            pinCode: next.pinCode.slice(0, 12),
            businessAddress: next.businessAddress.slice(0, 240),
            businessType: next.businessType,
            requiredCommodities: next.requiredCommodities.slice(0, 12),
            requiredQuantityTons: next.requiredQuantityTons,
            gstNumber: next.gstNumber.slice(0, 30),
            mandiLicenseNumber: next.mandiLicenseNumber.slice(0, 60),
            verificationStatus: 'demo_unverified',
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `registeredBuyers/${auth.currentUser.uid}`);
        }
      }

      return profileObj;
    },
    [session]
  );

  const registerBuyerAccountDemo = useCallback(
    (buyerData: Omit<RegisteredBuyerProfile, 'uid' | 'id' | 'verificationStatus' | 'isDemo' | 'registeredAt'>) => {
      const uid = `buyer_reg_${Date.now()}`;
      const created: RegisteredBuyerProfile = {
        ...buyerData,
        uid,
        id: uid,
        verificationStatus: 'demo_unverified',
        isDemo: true,
        registeredAt: new Date().toISOString().slice(0, 10),
      };
      setRegisteredBuyers((prev) => [created, ...prev]);
      setSession({
        uid,
        role: 'buyer',
        displayName: `${buyerData.buyerName} · ${buyerData.organization}`,
        email: buyerData.email,
        mobile: buyerData.mobile,
        authMode: 'otp_demo',
        emailVerified: true,
      });
      setBuyerTab('dashboard');
      setActiveSubModule(null);
      setAuthModalOpen(false);
    },
    []
  );

  const publishProduceListing = useCallback(
    async (
      listing: Omit<ProduceListing, 'id' | 'farmerUid' | 'farmerName' | 'listedDate' | 'status' | 'isDemo'>
    ): Promise<ProduceListing> => {
      const id = `lst_${Date.now()}`;
      const farmerUid = session?.authMode === 'firebase_google' && auth.currentUser ? auth.currentUser.uid : activeFarmerId;
      const created: ProduceListing = {
        ...listing,
        id,
        farmerUid,
        farmerName: profile.fullName,
        listedDate: new Date().toISOString().slice(0, 10),
        status: 'active',
        isDemo: session?.authMode !== 'firebase_google',
      };
      setProduceListings((prev) => [created, ...prev]);
      setNotifications((prev) => [
        {
          id: `n_${Date.now()}`,
          title: `Produce Listed: ${created.cropName} (${created.availableQuantity} ${created.unit})`,
          message: `Published for buyers across India from ${created.village}, ${created.district}, ${created.state}.`,
          timestamp: 'Just now',
          read: false,
          category: 'market',
        },
        ...prev,
      ]);

      if (session?.authMode === 'firebase_google' && auth.currentUser) {
        try {
          await setDoc(doc(db, 'produceListings', id), {
            id,
            farmerUid: auth.currentUser.uid,
            farmerName: profile.fullName.slice(0, 120),
            cropName: created.cropName.slice(0, 60),
            variety: created.variety.slice(0, 80),
            grade: created.grade,
            availableQuantity: created.availableQuantity,
            unit: created.unit,
            expectedPricePerUnit: created.expectedPricePerUnit,
            harvestDate: created.harvestDate,
            listedDate: created.listedDate,
            pickupLocation: created.pickupLocation.slice(0, 160),
            state: created.state.slice(0, 60),
            district: created.district.slice(0, 60),
            taluka: created.taluka.slice(0, 60),
            village: created.village.slice(0, 80),
            pinCode: created.pinCode.slice(0, 12),
            description: created.description.slice(0, 500),
            storageAvailable: created.storageAvailable,
            transportationRequirement: created.transportationRequirement,
            status: created.status,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `produceListings/${id}`);
        }
      }

      return created;
    },
    [activeFarmerId, profile.fullName, session]
  );

  const updateProduceListing = useCallback(async (id: string, patch: Partial<ProduceListing>) => {
    setProduceListings((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  const togglePauseProduceListing = useCallback(async (id: string) => {
    setProduceListings((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === 'active' ? 'paused' : 'active' }
          : item
      )
    );
  }, []);

  const deleteProduceListing = useCallback(
    async (id: string) => {
      setProduceListings((prev) => prev.filter((item) => item.id !== id));
      if (session?.authMode === 'firebase_google' && auth.currentUser) {
        try {
          await deleteDoc(doc(db, 'produceListings', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `produceListings/${id}`);
        }
      }
    },
    [session]
  );

  const submitBuyerOffer = useCallback(
    async (params: {
      listing: ProduceListing;
      offerPricePerUnit: number;
      quantity: number;
      pickupDate: string;
      additionalConditions: string;
      transportModePreference: BuyerTransportMode;
    }): Promise<ProduceOffer> => {
      const id = `offer_${Date.now()}`;
      const nowStamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
      const buyer = activeBuyerProfile;
      const offer: ProduceOffer = {
        id,
        listingId: params.listing.id,
        cropName: params.listing.cropName,
        farmerUid: params.listing.farmerUid,
        farmerName: params.listing.farmerName,
        farmerLocation: `${params.listing.village}, ${params.listing.district}, ${params.listing.state}`,
        buyerUid: session?.uid || buyer.uid,
        buyerName: buyer.buyerName,
        buyerOrganization: buyer.organization,
        buyerState: buyer.state,
        buyerDistrict: buyer.district,
        buyerVerified: !buyer.isDemo && buyer.verificationStatus === 'verified',
        offerPricePerUnit: params.offerPricePerUnit,
        quantity: params.quantity,
        unit: params.listing.unit,
        pickupDate: params.pickupDate,
        additionalConditions: params.additionalConditions,
        transportModePreference: params.transportModePreference,
        status: 'New Offer',
        lastTurnBy: 'buyer',
        history: [
          {
            id: `neg_${Date.now()}`,
            actor: 'buyer',
            actorName: buyer.buyerName,
            action: 'initial_offer',
            pricePerUnit: params.offerPricePerUnit,
            quantity: params.quantity,
            unit: params.listing.unit,
            note: params.additionalConditions || 'Initial buyer offer submitted for review.',
            timestamp: nowStamp,
          },
        ],
        createdAt: new Date().toISOString().slice(0, 10),
        updatedAt: nowStamp,
        isDemo: session?.authMode !== 'firebase_google',
      };

      setProduceOffers((prev) => [offer, ...prev]);
      setNotifications((prev) => [
        {
          id: `n_${Date.now()}`,
          title: `New Buyer Offer: ${params.listing.cropName} (₹${params.offerPricePerUnit}/${params.listing.unit})`,
          message: `${buyer.organization} offered ₹${params.offerPricePerUnit} for ${params.quantity} ${params.listing.unit}.`,
          timestamp: 'Just now',
          read: false,
          category: 'order',
        },
        ...prev,
      ]);
      return offer;
    },
    [activeBuyerProfile, session]
  );

  const respondToOffer = useCallback(
    async (params: {
      offerId: string;
      actor: 'farmer' | 'buyer';
      action: 'accept' | 'reject' | 'counter' | 'mark_under_review';
      counterPricePerUnit?: number;
      counterQuantity?: number;
      note?: string;
    }) => {
      const targetOffer = produceOffers.find((o) => o.id === params.offerId);
      if (!targetOffer) return;

      const actorName =
        params.actor === 'farmer'
          ? profile.fullName
          : activeBuyerProfile.buyerName;

      const updatedOffer = applyNegotiationAction({
        offer: targetOffer,
        actor: params.actor,
        actorName,
        action: params.action,
        counterPricePerUnit: params.counterPricePerUnit,
        counterQuantity: params.counterQuantity,
        note: params.note,
      });

      setProduceOffers((prev) => prev.map((o) => (o.id === params.offerId ? updatedOffer : o)));

      if (params.action === 'accept' && updatedOffer.status === 'Accepted') {
        const listing =
          produceListings.find((l) => l.id === updatedOffer.listingId) || {
            id: updatedOffer.listingId,
            farmerUid: updatedOffer.farmerUid,
            farmerName: updatedOffer.farmerName,
            cropName: updatedOffer.cropName,
            variety: 'Standard Lot',
            grade: 'Grade A' as const,
            availableQuantity: updatedOffer.quantity,
            unit: updatedOffer.unit,
            expectedPricePerUnit: updatedOffer.offerPricePerUnit,
            harvestDate: updatedOffer.pickupDate,
            listedDate: updatedOffer.createdAt,
            pickupLocation: updatedOffer.farmerLocation,
            state: 'Maharashtra',
            district: 'Pune',
            taluka: 'Maval',
            village: 'Talegaon Dabhade',
            pinCode: '410506',
            photoPaths: [],
            description: '',
            storageAvailable: false,
            transportationRequirement: 'farmer_can_arrange' as const,
            status: 'active' as const,
            isDemo: true,
          };

        const createdOrder = createOrderFromAcceptedOffer(
          updatedOffer,
          listing,
          `${activeBuyerProfile.city}, ${activeBuyerProfile.state}`
        );
        setDirectOrders((prev) => [createdOrder, ...prev]);

        // Also mirror into farmer's unified orders timeline if relevant
        setOrders((prev) => [
          {
            id: createdOrder.id,
            farmerUid: createdOrder.farmerUid,
            fpoAdminUid: 'demo_fpo_admin',
            crop: `${createdOrder.cropName} (${createdOrder.grade})`,
            quantityQuintals: Math.round(normalizeQuantityTons(createdOrder.quantity, createdOrder.unit) * 10),
            buyerName: createdOrder.buyerOrganization,
            fpoName: 'Direct Marketplace Order',
            transportInfo: `${createdOrder.transport.vehicleType} · ${createdOrder.transport.routeSummary}`,
            orderDate: createdOrder.createdAt,
            status: 'request_submitted',
            estimatedAmountInr: createdOrder.produceSubtotalInr,
            isDemo: createdOrder.isDemo,
          },
          ...prev,
        ]);

        setNotifications((prev) => [
          {
            id: `n_${Date.now()}`,
            title: `Offer Accepted · Order ${createdOrder.id} Created`,
            message: `${createdOrder.quantity} ${createdOrder.unit} ${createdOrder.cropName} agreed at ₹${createdOrder.agreedPricePerUnit}/${createdOrder.unit}. Coordinate pickup & transport.`,
            timestamp: 'Just now',
            read: false,
            category: 'order',
          },
          ...prev,
        ]);
      } else if (params.action === 'counter') {
        setNotifications((prev) => [
          {
            id: `n_${Date.now()}`,
            title: `Counter Offer Sent (${updatedOffer.cropName})`,
            message: `${actorName} proposed ₹${updatedOffer.offerPricePerUnit}/${updatedOffer.unit}.`,
            timestamp: 'Just now',
            read: false,
            category: 'market',
          },
          ...prev,
        ]);
      }
    },
    [activeBuyerProfile, produceListings, produceOffers, profile.fullName]
  );

  const advanceDirectOrderStage = useCallback(async (orderId: string) => {
    setDirectOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const nextStage = getNextOrderStage(order.stage);
        if (!nextStage) return order;
        const nextPayment =
          nextStage === 'payment_status_updated' || nextStage === 'order_completed'
            ? 'Simulated Settlement Paid'
            : order.paymentStatus;
        return {
          ...order,
          stage: nextStage,
          paymentStatus: nextPayment,
          updatedAt: new Date().toISOString().slice(0, 10),
        };
      })
    );
  }, []);

  const updateOrderTransportArrangement = useCallback(
    async (params: {
      orderId: string;
      mode: BuyerTransportMode;
      buyerConfirmed?: boolean;
      farmerConfirmed?: boolean;
    }) => {
      setDirectOrders((prev) =>
        prev.map((order) => {
          if (order.id !== params.orderId) return order;
          const qtyTons = normalizeQuantityTons(order.quantity, order.unit);
          const rebuilt = buildTransportArrangement({
            mode: params.mode,
            distanceKm: order.transport.routeSummary.includes('~') ? 45 : 40,
            quantityTons: qtyTons,
            pickupLocation: order.pickupLocation,
            deliveryLocation: order.deliveryLocation,
            buyerConfirmed: params.buyerConfirmed ?? order.transport.buyerConfirmed,
            farmerConfirmed: params.farmerConfirmed ?? order.transport.farmerConfirmed,
          });
          return {
            ...order,
            transport: rebuilt,
            updatedAt: new Date().toISOString().slice(0, 10),
          };
        })
      );
    },
    []
  );

  const resetDemoData = useCallback(async (): Promise<{ ok: boolean; reason?: string }> => {
    if (!canManageDemoReset) {
      return { ok: false, reason: 'Only authorized FPO Admin / Demo Admin roles can reset demonstration data.' };
    }

    // Restore demo datasets cleanly while STRICTLY preserving real user-registered farmers, docs, soil, scans, and non-demo records
    setActiveFarmerId(INITIAL_DEMO_FARMER.uid);
    setFpoPools((prev) => [
      ...prev.filter((p) => !p.isDemo),
      ...INITIAL_FPO_POOLS,
    ]);
    setContributions(INITIAL_POOL_CONTRIBUTIONS);
    setTransportBookings((prev) => [
      ...prev.filter((tb) => !tb.isDemo),
      ...INITIAL_TRANSPORT_BOOKINGS,
    ]);
    setOrders((prev) => [
      ...prev.filter((o) => !o.isDemo),
      ...INITIAL_ORDERS,
    ]);
    setBuyerRequirements((prev) => [
      ...prev.filter((r) => !r.isDemo),
      ...INITIAL_BUYER_REQUIREMENTS,
    ]);
    setProduceListings((prev) => [
      ...prev.filter((l) => !l.isDemo),
      ...INITIAL_PRODUCE_LISTINGS,
    ]);
    setProduceOffers((prev) => [
      ...prev.filter((o) => !o.isDemo),
      ...INITIAL_PRODUCE_OFFERS,
    ]);
    setDirectOrders((prev) => [
      ...prev.filter((d) => !d.isDemo),
      ...INITIAL_DIRECT_ORDERS,
    ]);
    setNotifications(INITIAL_NOTIFICATIONS);

    const logEntry: DemoResetLogEntry = {
      id: `reset_${Date.now()}`,
      adminUid: session?.uid || 'demo_fpo_admin',
      adminName: session?.displayName || 'FPO Admin',
      resetAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      restoredModules: [
        'Rajesh Deshmukh Permanent Demo Profile',
        'Demo Buyers & Requirements',
        'FPO Pools & Contributions',
        'Produce Listings, Offers & Direct Orders',
        'Transport Bookings & Marketplace Orders',
      ],
      preservedCustomFarmersCount: registeredFarmers.length,
    };
    setDemoResetLogs((prev) => [logEntry, ...prev]);

    return { ok: true };
  }, [canManageDemoReset, registeredFarmers.length, session]);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t: TRANSLATIONS[language],
        theme,
        setTheme,
        toggleTheme,
        uiMode,
        setUiMode,
        session,
        authReady,
        firestoreConnected,
        activeTab,
        setActiveTab,
        buyerTab,
        setBuyerTab,
        activeSubModule,
        setActiveSubModule,
        isAuthModalOpen,
        setAuthModalOpen,
        isAiModalOpen,
        setAiModalOpen,
        aiInitialPrompt,
        openAiWithPrompt,
        loginDemoRole,
        loginOtpDemo,
        loginWithGoogle,
        registerBuyerAccountDemo,
        logout,
        profile,
        activeFarmerId,
        registeredFarmers,
        isPermanentDemoFarmerActive,
        switchActiveFarmer,
        registerNewFarmer,
        updateProfile,
        activeBuyerProfile,
        registeredBuyers,
        allIndiaBuyers,
        registerOrUpdateBuyer,
        produceListings,
        publishProduceListing,
        updateProduceListing,
        togglePauseProduceListing,
        deleteProduceListing,
        produceOffers,
        submitBuyerOffer,
        respondToOffer,
        directOrders,
        advanceDirectOrderStage,
        updateOrderTransportArrangement,
        canManageDemoReset,
        demoResetLogs,
        resetDemoData,
        locationIntelligence,
        gpsLocation,
        setGpsLocation,
        documents,
        addDocument,
        replaceDocument,
        deleteDocument,
        mandiPrices: DEMO_MANDI_PRICES,
        savedMarkets,
        toggleSavedMarket,
        sharedTrips: INITIAL_SHARED_TRIPS,
        transportBookings,
        bookTransport,
        flaggedTransportIds,
        reportTransportListing,
        fpoPools,
        contributions,
        contributeToPool,
        createFpoPool,
        updateFpoPoolStatus,
        orders,
        advanceOrderStatus,
        buyers: DEMO_BUYERS,
        buyerRequirements,
        postBuyerRequirement,
        requestBuyerQuote,
        savedSchemes,
        saveSchemeNote,
        notifications,
        markAllNotificationsRead,
        notificationPrefs,
        updateNotificationPrefs,
        soilReports,
        activeSoilReport,
        saveSoilReport,
        cropScans,
        saveCropScan,
        savedSeasonalPlans,
        toggleSaveSeasonalPlan,
        weather,
        refreshWeather,
        farmReport,
        setFarmReport,
        speechText,
        isSpeaking,
        stopSpeech,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
