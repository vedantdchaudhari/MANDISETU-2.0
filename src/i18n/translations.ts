import type { Language, LanguageMeta } from '../types';

export const LANGUAGE_REGISTRY: LanguageMeta[] = [
  { code: 'mr', nativeLabel: 'मराठी', englishLabel: 'Marathi', isComplete: true },
  { code: 'hi', nativeLabel: 'हिंदी', englishLabel: 'Hindi', isComplete: true },
  { code: 'en', nativeLabel: 'English', englishLabel: 'English', isComplete: true },
  { code: 'gu', nativeLabel: 'ગુજરાતી', englishLabel: 'Gujarati', isComplete: false },
  { code: 'kn', nativeLabel: 'ಕನ್ನಡ', englishLabel: 'Kannada', isComplete: false },
  { code: 'te', nativeLabel: 'తెలుగు', englishLabel: 'Telugu', isComplete: false },
  { code: 'ta', nativeLabel: 'தமிழ்', englishLabel: 'Tamil', isComplete: false },
  { code: 'bn', nativeLabel: 'বাংলা', englishLabel: 'Bengali', isComplete: false },
  { code: 'pa', nativeLabel: 'ਪੰਜਾਬੀ', englishLabel: 'Punjabi', isComplete: false },
];

export function getSelectableLanguages(): LanguageMeta[] {
  return LANGUAGE_REGISTRY.filter((lang) => lang.isComplete);
}

export interface TranslationPack {
  brand: string;
  tagline: string;
  nav: {
    features: string;
    markets: string;
    fpoPools: string;
    schemes: string;
    farmerLogin: string;
    dashboard: string;
    marketProfit: string;
    transport: string;
    collective: string;
    orders: string;
    intelligence: string;
    profile: string;
    documents: string;
    buyers: string;
    logout: string;
    agriStore: string;
    soilHealth: string;
    cropScanner: string;
    locationIntel: string;
    registerFarmer: string;
  };
  landing: {
    heroTitle: string;
    heroDesc: string;
    getStarted: string;
    farmerLogin: string;
    explorePlatform: string;
    demoTag: string;
    featuresTitle: string;
    howItWorksTitle: string;
    aiSectionTitle: string;
    marketSectionTitle: string;
    transportSectionTitle: string;
    collectiveSectionTitle: string;
    schemesSectionTitle: string;
    testimonialsTitle: string;
    testimonialsNotice: string;
  };
  auth: {
    title: string;
    subtitle: string;
    oneClickDemo: string;
    demoNotice: string;
    roleFarmer: string;
    roleFpo: string;
    roleBuyer: string;
    enterFarmerDemo: string;
    enterFpoDemo: string;
    enterBuyerDemo: string;
    googleSignIn: string;
    mobileOtpTab: string;
    emailPasswordTab: string;
    otpDisclaimer: string;
    sendOtpDemo: string;
    verifyLogin: string;
    mobilePlaceholder: string;
    otpPlaceholder: string;
  };
  dashboard: {
    welcome: string;
    profileCompletion: string;
    totalLand: string;
    currentCrops: string;
    activePools: string;
    pendingOrders: string;
    bestNetMandi: string;
    liveTicker: string;
    aiAdvisoryTitle: string;
    aiInsightBadge: string;
    readAloud: string;
    refreshAi: string;
    quickActions: string;
    weatherTitle: string;
    notificationsTitle: string;
    recentActivity: string;
  };
  market: {
    title: string;
    subtitle: string;
    commodity: string;
    grade: string;
    quantity: string;
    unitQuintal: string;
    unitTon: string;
    villageLocation: string;
    vehicleChoice: string;
    sharedToggle: string;
    grossValue: string;
    transportCost: string;
    hamaliCost: string;
    marketCess: string;
    otherExpenses: string;
    netCashInHand: string;
    verifiedLabel: string;
    demoRateLabel: string;
    aiEstimateLabel: string;
    bestNetBadge: string;
    distanceKm: string;
  };
  transport: {
    title: string;
    subtitle: string;
    originLabel: string;
    targetMandiLabel: string;
    vehicleOptions: string;
    sharedTitle: string;
    bookSpace: string;
    estimateAndBook: string;
    myBookings: string;
    demoRateNotice: string;
  };
  fpo: {
    title: string;
    subtitle: string;
    targetQty: string;
    pooledQty: string;
    bulkBonus: string;
    contributeBtn: string;
    createPoolBtn: string;
    adminControls: string;
    submitContribution: string;
  };
  orders: {
    title: string;
    subtitle: string;
    steps: [string, string, string, string, string];
    advanceStatus: string;
    demoTxNotice: string;
  };
  common: {
    disclaimer: string;
    save: string;
    cancel: string;
    close: string;
    loading: string;
    demonstrationData: string;
    aiEstimate: string;
    verifiedBuyer: string;
    unverifiedBuyer: string;
    askAi: string;
    generateReport: string;
    downloadPdf: string;
    uploadDocument: string;
    acres: string;
    quintals: string;
    tons: string;
  };
  ecosystem: {
    farmerModeLabel: string;
    standardModeLabel: string;
    darkModeLabel: string;
    lightModeLabel: string;
    recentFarmerReg: string;
    profileSwitcher: string;
    demoProfilePermanent: string;
    locationTitle: string;
    detectGps: string;
    confirmFarmDetails: string;
    seasonalTitle: string;
    viewCompletePlan: string;
    saveRecommendation: string;
    dailySchemesTitle: string;
    agriStoreTitle: string;
    findNearbyStore: string;
    compareStorePrices: string;
    soilHealthTitle: string;
    uploadSoilReport: string;
    loadSampleSoil: string;
    generateSoilReport: string;
    cropScanTitle: string;
    scanCropPhoto: string;
    scanHistory: string;
    transportCompareTitle: string;
    nearbyVehicles: string;
    reportListing: string;
    aiPilotTitle: string;
    emailAlertsTitle: string;
    farmerModeActions: {
      seasonal: string;
      soil: string;
      cropScan: string;
      agriStore: string;
      mandi: string;
      transport: string;
      schemes: string;
      aiPilot: string;
    };
  };
  buyerPortal: {
    portalTitle: string;
    portalSubtitle: string;
    dashboardTab: string;
    browseTab: string;
    offersTab: string;
    ordersTab: string;
    requirementsTab: string;
    profileTab: string;
    produceMarketplaceNav: string;
    resetFilters: string;
    resetDemoData: string;
    resetConfirmQuestion: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationPack> = {
  mr: {
    brand: 'MANDISETU 2.0',
    tagline: 'तुमचे शेत. तुमचा डेटा. तुमची बाजारपेठ. तुमचा AI.',
    nav: {
      features: 'वैशिष्ट्ये',
      markets: 'बाजारभाव',
      fpoPools: 'FPO गटविक्री',
      schemes: 'योजना',
      farmerLogin: 'शेतकरी लॉगिन',
      dashboard: 'होम',
      marketProfit: 'बाजारभाव व नफा',
      transport: 'वाहतूक व्यवस्था',
      collective: 'सामूहिक विक्री',
      orders: 'माझे व्यवहार',
      intelligence: 'शेती बुद्धिमत्ता',
      profile: 'माझी शेतकरी ओळख',
      documents: 'कागदपत्र तिजोरी',
      buyers: 'खरेदीदार निर्देशिका',
      logout: 'बाहेर पडा',
      agriStore: 'स्मार्ट कृषी स्टोअर',
      soilHealth: 'माती आरोग्य तपासणी',
      cropScanner: 'पीक फोटो तपासणी',
      locationIntel: 'माझे ठिकाण व शेत माहिती',
      registerFarmer: 'नवीन शेतकरी नोंदणी',
    },
    landing: {
      heroTitle: 'तुमचे संपूर्ण कृषी विश्व, आता AI च्या माध्यमातून जोडलेले.',
      heroDesc:
        'योग्य बाजारपेठ निवडा, वाहतुकीचा खर्च वजा करून खरा निव्वळ नफा मोजा, FPO व सत्यापित खरेदीदारांशी जोडून घ्या आणि एकाच व्यासपीठावरून शेतीचे सर्व निर्णय घ्या.',
      getStarted: 'सुरुवात करा',
      farmerLogin: 'शेतकरी लॉगिन',
      explorePlatform: 'प्लॅटफॉर्म पहा',
      demoTag: 'महाराष्ट्र कृषी-तंत्रज्ञान प्लॅटफॉर्म',
      featuresTitle: 'शेतकऱ्यांच्या खऱ्या समस्यांसाठी एकात्मिक डिजिटल उपाय',
      howItWorksTitle: 'MANDISETU कसे कार्य करते',
      aiSectionTitle: 'Gemini AI शेतकरी सल्लागार',
      marketSectionTitle: 'पारदर्शक बाजारभाव व निव्वळ नफा तुलना',
      transportSectionTitle: 'स्मार्ट आणि शेअर्ड वाहतूक व्यवस्था',
      collectiveSectionTitle: 'FPO सामूहिक विक्री पूल',
      schemesSectionTitle: 'सरकारी योजना व कागदपत्र सहाय्य',
      testimonialsTitle: 'शेतकरी व FPO अनुभव (नमुना प्रदर्शन माहिती)',
      testimonialsNotice: 'टीप: खालील अभिप्राय हे हॅकाथॉन व प्लॅटफॉर्म प्रात्यक्षिकासाठी नमुना उदाहरण म्हणून दिले आहेत.',
    },
    auth: {
      title: 'MANDISETU 2.0 प्रवेश द्वार',
      subtitle: 'तुमच्या भूमिकेनुसार खात्यात प्रवेश करा',
      oneClickDemo: 'एक-क्लिक डेमो लॉगिन (परीक्षकांसाठी)',
      demoNotice: 'नमुना प्रात्यक्षिक खाते आणि वास्तविक Firebase / OTP प्रमाणीकरण स्वतंत्रपणे दर्शविले आहे.',
      roleFarmer: 'शेतकरी (Farmer)',
      roleFpo: 'FPO प्रशासक (शेतकरी उत्पादक कंपनी)',
      roleBuyer: 'खरेदीदार (Buyer)',
      enterFarmerDemo: 'शेतकरी डेमो सुरू करा',
      enterFpoDemo: 'FPO प्रशासक डेमो सुरू करा',
      enterBuyerDemo: 'खरेदीदार डेमो सुरू करा',
      googleSignIn: 'Google खात्याने साइन इन करा',
      mobileOtpTab: 'मोबाईल OTP (डेमो)',
      emailPasswordTab: 'ईमेल व पासवर्ड',
      otpDisclaimer: 'लाइव्ह SMS OTP प्रदाता जोडलेला नसल्यामुळे येथे केवळ नमुना OTP तपासणी (कोड: 123456) दिली आहे. वास्तविक लॉगिनसाठी Google Sign-In वापरा.',
      sendOtpDemo: 'डेमो OTP तयार करा',
      verifyLogin: 'पडताळणी करून प्रवेश करा',
      mobilePlaceholder: '१० अंकी मोबाईल क्रमांक',
      otpPlaceholder: 'OTP प्रविष्ट करा (उदा. 123456)',
    },
    dashboard: {
      welcome: 'नमस्कार',
      profileCompletion: 'प्रोफाइल पूर्णता',
      totalLand: 'एकूण जमीन',
      currentCrops: 'सध्याची पिके',
      activePools: 'सक्रिय FPO पूल',
      pendingOrders: 'प्रलंबित व्यवहार',
      bestNetMandi: 'अंदाजित सर्वोत्तम निव्वळ बाजारपेठ',
      liveTicker: 'महाराष्ट्र बाजारभाव फलक',
      aiAdvisoryTitle: 'Gemini AI दैनिक बाजार सल्ला',
      aiInsightBadge: 'AI सल्ला (अंदाजित)',
      readAloud: 'ऐका',
      refreshAi: 'नवीन सल्ला घ्या',
      quickActions: 'जलद कृती',
      weatherTitle: 'हवामान व शेत सतर्कता',
      notificationsTitle: 'सूचना केंद्र',
      recentActivity: 'अलीकडील घडामोडी',
    },
    market: {
      title: 'बाजारभाव व निव्वळ नफा गणक',
      subtitle: 'केवळ कमाल दर नव्हे, तर वाहतूक, हमाली आणि बाजार शुल्क वजा करून हातात येणारा खरा नफा पहा.',
      commodity: 'शेतीमाल',
      grade: 'प्रत (Grade)',
      quantity: 'प्रमाण',
      unitQuintal: 'क्विंटल',
      unitTon: 'टन',
      villageLocation: 'तुमचे गाव / ठिकाण',
      vehicleChoice: 'वाहन प्रकार',
      sharedToggle: 'शेअर्ड वाहतूक (४०% अंदाजित बचत)',
      grossValue: 'एकूण बाजार मूल्य',
      transportCost: 'वाहतूक खर्च (अंदाजित)',
      hamaliCost: 'हमाली / तोलाई',
      marketCess: 'बाजार शुल्क व कमिशन',
      otherExpenses: 'इतर खर्च',
      netCashInHand: 'हातात येणारा अंदाजित निव्वळ नफा',
      verifiedLabel: 'नमुना / संदर्भ बाजार दर',
      demoRateLabel: 'प्रात्यक्षिक दर (Configured Demo)',
      aiEstimateLabel: 'अंदाजित मूल्य – खात्रीशीर नाही',
      bestNetBadge: 'सर्वोत्तम निव्वळ परतावा',
      distanceKm: 'अंदाजित अंतर',
    },
    transport: {
      title: 'वाहतूक व लॉजिस्टिक्स व्यवस्था',
      subtitle: 'शेतापासून बाजारपेठेपर्यंत वाहन खर्च मोजा किंवा शेअर्ड ट्रकमध्ये जागा आरक्षित करा.',
      originLabel: 'सुरुवातीचे गाव',
      targetMandiLabel: 'लक्ष्य बाजार समिती (Mandi)',
      vehicleOptions: 'वाहन पर्याय (नमुना दर)',
      sharedTitle: 'स्मार्ट शेअर्ड वाहतूक संधी (नमुना)',
      bookSpace: 'जागा आरक्षित करा',
      estimateAndBook: 'वाहतूक विनंती नोंदवा',
      myBookings: 'माझ्या वाहतूक नोंदी',
      demoRateNotice: 'टीप: खालील प्रति कि.मी. दर आणि ट्रक वेळापत्रक हे प्लॅटफॉर्म प्रात्यक्षिकासाठी नमुना दर आहेत.',
    },
    fpo: {
      title: 'सामूहिक विक्री व FPO पूल',
      subtitle: 'इतर शेतकऱ्यांसोबत माल एकत्र करून मोठ्या खरेदीदारांकडून अधिक दर मिळवा.',
      targetQty: 'लक्ष्य प्रमाण',
      pooledQty: 'सध्या एकत्रित माल',
      bulkBonus: 'अतिरिक्त बोनस',
      contributeBtn: 'माल समाविष्ट करा',
      createPoolBtn: 'नवीन FPO पूल तयार करा',
      adminControls: 'FPO प्रशासक नियंत्रण',
      submitContribution: 'योगदान नोंदवा',
    },
    orders: {
      title: 'माझे व्यवहार व ऑर्डर ट्रॅकिंग',
      subtitle: 'नोंदणीपासून थेट पेमेंट जमा होईपर्यंत प्रत्येक टप्प्याची पारदर्शक स्थिती पहा.',
      steps: ['विनंती सादर', 'FPO पडताळणी', 'वाहन नेमले', 'बाजारपेठेत सुपूर्द', 'पेमेंट जमा'],
      advanceStatus: 'पुढील टप्पा अद्यतनित करा',
      demoTxNotice: 'नमुना व्यवहार नोंदी प्रात्यक्षिकासाठी दर्शविल्या आहेत.',
    },
    common: {
      disclaimer:
        'अधिकृत बाजारभाव नोंदी संदर्भावर आधारित आहेत. निव्वळ नफा अंदाज, वाहतूक खर्च आणि Gemini AI शिफारसी या सल्लागार स्वरूपाच्या आहेत; त्यांची खात्री दिली जात नाही.',
      save: 'जतन करा',
      cancel: 'रद्द करा',
      close: 'बंद करा',
      loading: 'लोड होत आहे...',
      demonstrationData: 'प्रात्यक्षिक डेटा',
      aiEstimate: 'AI अंदाज – खात्रीशीर नाही',
      verifiedBuyer: 'सत्यापित खरेदीदार (डेमो)',
      unverifiedBuyer: 'असत्यापित / पडताळणी प्रलंबित',
      askAi: 'AI ला विचारा',
      generateReport: 'माझा शेत अहवाल तयार करा',
      downloadPdf: 'PDF प्रिंट / डाउनलोड',
      uploadDocument: 'कागदपत्र अपलोड करा',
      acres: 'एकर',
      quintals: 'क्विंटल',
      tons: 'टन',
    },
    ecosystem: {
      farmerModeLabel: 'शेतकरी सोपा मोड',
      standardModeLabel: 'पूर्ण मोड',
      darkModeLabel: 'डार्क मोड',
      lightModeLabel: 'लाइट मोड',
      recentFarmerReg: 'नवीन शेतकरी नोंदणी',
      profileSwitcher: 'शेतकरी प्रोफाइल बदला',
      demoProfilePermanent: 'कायमस्वरूपी डेमो प्रोफाइल (जतन)',
      locationTitle: 'माझे ठिकाण – माझी शेत माहिती',
      detectGps: 'GPS द्वारे ठिकाण शोधा',
      confirmFarmDetails: 'जमीन व पाण्याची माहिती निश्चित करा',
      seasonalTitle: 'हंगामानुसार शेती सल्ला',
      viewCompletePlan: 'संपूर्ण हंगामी आराखडा पहा',
      saveRecommendation: 'सल्ला जतन करा',
      dailySchemesTitle: 'आजच्या सरकारी योजना व शेतकरी सूचना',
      agriStoreTitle: 'शेतकरी स्मार्ट कृषी स्टोअर',
      findNearbyStore: 'जवळचे दुकान शोधा',
      compareStorePrices: 'दुकान व दर तुलना',
      soilHealthTitle: 'माती आरोग्य तपासणी',
      uploadSoilReport: 'माती तपासणी अहवाल अपलोड करा',
      loadSampleSoil: 'नमुना माती अहवाल पहा',
      generateSoilReport: 'माती आरोग्य अहवाल तयार करा',
      cropScanTitle: 'माझ्या पिकाचा फोटो तपासा',
      scanCropPhoto: 'पिकाचा फोटो अपलोड / स्कॅन करा',
      scanHistory: 'माझी पीक तपासणी नोंद',
      transportCompareTitle: 'वाहतूक प्रदाता तुलना',
      nearbyVehicles: 'जवळपास उपलब्ध वाहने',
      reportListing: 'चुकीची नोंद कळवा',
      aiPilotTitle: 'AI पायलट (शेतकरी सहाय्यक)',
      emailAlertsTitle: 'ईमेल व शेतकरी सूचना पसंती',
      farmerModeActions: {
        seasonal: 'हंगामी शेती सल्ला पहा',
        soil: 'माती तपासणी पहा',
        cropScan: 'पिकाचा फोटो तपासा',
        agriStore: 'स्वस्त खते व औषधे पहा',
        mandi: 'आजचे बाजारभाव पहा',
        transport: 'जवळची गाडी / ट्रक पहा',
        schemes: 'आजच्या सरकारी योजना पहा',
        aiPilot: 'AI पायलटला प्रश्न विचारा',
      },
    },
    buyerPortal: {
      portalTitle: 'खरेदीदार पोर्टल (Buyer Portal)',
      portalSubtitle: 'शेतकऱ्यांकडून थेट माल पहा, पारदर्शक दर ऑफर पाठवा आणि वाहतूक व्यवस्था करा.',
      dashboardTab: 'खरेदीदार होम',
      browseTab: 'शेतमाल बाजारपेठ',
      offersTab: 'माझ्या ऑफर व चर्चा',
      ordersTab: 'ऑर्डर व वाहतूक',
      requirementsTab: 'माझ्या खरेदी गरजा',
      profileTab: 'खरेदीदार प्रोफाइल',
      produceMarketplaceNav: 'थेट माल विक्री व ऑफर',
      resetFilters: 'फिल्टर रीसेट करा',
      resetDemoData: 'डेमो डेटा रीसेट करा',
      resetConfirmQuestion: 'तुम्हाला खात्री आहे का की मूळ प्रात्यक्षिक (Demo) डेटा पुन्हा सेट करायचा आहे?',
    },
  },
  hi: {
    brand: 'MANDISETU 2.0',
    tagline: 'आपका खेत. आपका डेटा. आपका बाजार. आपका AI.',
    nav: {
      features: 'विशेषताएं',
      markets: 'मंडी भाव',
      fpoPools: 'FPO समूह बिक्री',
      schemes: 'सरकारी योजनाएं',
      farmerLogin: 'किसान लॉगिन',
      dashboard: 'होम',
      marketProfit: 'मंडी भाव व शुद्ध लाभ',
      transport: 'परिवहन व्यवस्था',
      collective: 'सामूहिक बिक्री',
      orders: 'मेरे सौदे व ऑर्डर',
      intelligence: 'कृषि बुद्धिमत्ता',
      profile: 'मेरा डिजिटल प्रोफाइल',
      documents: 'दस्तावेज़ तिजोरी',
      buyers: 'खरीदार निर्देशिका',
      logout: 'लॉगआउट',
      agriStore: 'स्मार्ट कृषि स्टोर',
      soilHealth: 'मिट्टी स्वास्थ्य जांच',
      cropScanner: 'फसल फोटो जांच',
      locationIntel: 'मेरा स्थान व खेत जानकारी',
      registerFarmer: 'नया किसान पंजीकरण',
    },
    landing: {
      heroTitle: 'आपकी पूरी खेती की दुनिया, अब AI से जुड़ी हुई।',
      heroDesc:
        'सही मंडी चुनें, परिवहन खर्च घटाकर असली शुद्ध कमाई की गणना करें, FPO और सत्यापित खरीदारों से जुड़ें, और एक ही प्लेटफॉर्म से खेती के सभी निर्णय लें।',
      getStarted: 'शुरू करें',
      farmerLogin: 'किसान लॉगिन',
      explorePlatform: 'प्लेटफॉर्म देखें',
      demoTag: 'महाराष्ट्र एग्रीटेक प्लेटफॉर्म',
      featuresTitle: 'किसानों की वास्तविक चुनौतियों का एकीकृत डिजिटल समाधान',
      howItWorksTitle: 'MANDISETU कैसे काम करता है',
      aiSectionTitle: 'Gemini AI किसान सलाहकार',
      marketSectionTitle: 'पारदर्शी मंडी तुलना और शुद्ध लाभ',
      transportSectionTitle: 'स्मार्ट और शेयर्ड परिवहन',
      collectiveSectionTitle: 'FPO सामूहिक बिक्री पूल',
      schemesSectionTitle: 'सरकारी योजनाएं और दस्तावेज़ सहायता',
      testimonialsTitle: 'किसान और FPO अनुभव (प्रदर्शन उदाहरण)',
      testimonialsNotice: 'नोट: नीचे दिए गए अनुभव केवल प्लेटफॉर्म और हैकाथॉन प्रदर्शन के लिए नमूना उदाहरण हैं।',
    },
    auth: {
      title: 'MANDISETU 2.0 लॉगिन पोर्टल',
      subtitle: 'अपनी भूमिका चुनकर प्रवेश करें',
      oneClickDemo: 'वन-क्लिक डेमो लॉगिन (जजों के लिए)',
      demoNotice: 'प्रदर्शन (Demo) लॉगिन और वास्तविक Firebase प्रमाणीकरण स्पष्ट रूप से अलग दिखाए गए हैं।',
      roleFarmer: 'किसान (Farmer)',
      roleFpo: 'FPO व्यवस्थापक',
      roleBuyer: 'खरीदार (Buyer)',
      enterFarmerDemo: 'किसान डेमो खोलें',
      enterFpoDemo: 'FPO एडमिन डेमो खोलें',
      enterBuyerDemo: 'खरीदार डेमो खोलें',
      googleSignIn: 'Google से साइन इन करें',
      mobileOtpTab: 'मोबाइल OTP (डेमो)',
      emailPasswordTab: 'ईमेल व पासवर्ड',
      otpDisclaimer: 'लाइव SMS OTP प्रदाता कॉन्फ़िगर न होने के कारण यहां केवल डेमो सत्यापन (कोड: 123456) उपलब्ध है। वास्तविक लॉगिन के लिए Google Sign-In चुनें।',
      sendOtpDemo: 'डेमो OTP दिखाएं',
      verifyLogin: 'सत्यापित कर प्रवेश करें',
      mobilePlaceholder: '10 अंकों का मोबाइल नंबर',
      otpPlaceholder: 'OTP दर्ज करें (जैसे 123456)',
    },
    dashboard: {
      welcome: 'नमस्ते',
      profileCompletion: 'प्रोफाइल पूर्णता',
      totalLand: 'कुल भूमि',
      currentCrops: 'वर्तमान फसलें',
      activePools: 'सक्रिय FPO पूल',
      pendingOrders: 'लंबित ऑर्डर',
      bestNetMandi: 'अनुमानित सर्वश्रेष्ठ शुद्ध मंडी',
      liveTicker: 'महाराष्ट्र मंडी भाव पट्टी',
      aiAdvisoryTitle: 'Gemini AI दैनिक बाजार सलाह',
      aiInsightBadge: 'AI सलाह (अनुमान)',
      readAloud: 'सुनें',
      refreshAi: 'नई सलाह लें',
      quickActions: 'त्वरित कार्य',
      weatherTitle: 'मौसम व फसल अलर्ट',
      notificationsTitle: 'सूचना केंद्र',
      recentActivity: 'हाल की गतिविधियां',
    },
    market: {
      title: 'मंडी तुलना व शुद्ध लाभ कैलकुलेटर',
      subtitle: 'सिर्फ अधिकतम भाव नहीं, बल्कि परिवहन, हमाली और मंडी शुल्क घटाकर हाथ में आने वाली असली नकदी देखें।',
      commodity: 'फसल',
      grade: 'ग्रेड',
      quantity: 'मात्रा',
      unitQuintal: 'क्विंटल',
      unitTon: 'टन',
      villageLocation: 'आपका गांव / स्थान',
      vehicleChoice: 'वाहन विकल्प',
      sharedToggle: 'शेयर्ड ट्रक (40% अनुमानित बचत)',
      grossValue: 'कुल मंडी मूल्य',
      transportCost: 'परिवहन खर्च (अनुमानित)',
      hamaliCost: 'हमाली / लोडिंग',
      marketCess: 'मंडी शुल्क व कमीशन',
      otherExpenses: 'अन्य खर्च',
      netCashInHand: 'हाथ में आने वाली अनुमानित शुद्ध राशि',
      verifiedLabel: 'संदर्भ मंडी भाव',
      demoRateLabel: 'प्रदर्शन दर (Demo)',
      aiEstimateLabel: 'अनुमानित मूल्य – गारंटी नहीं',
      bestNetBadge: 'सर्वश्रेष्ठ शुद्ध लाभ',
      distanceKm: 'अनुमानित दूरी',
    },
    transport: {
      title: 'परिवहन और लॉजिस्टिक्स',
      subtitle: 'मंडी दूरी, वाहन खर्च की गणना करें या शेयर्ड ट्रक में जगह बुक करें।',
      originLabel: 'प्रस्थान गांव',
      targetMandiLabel: 'लक्ष्य मंडी',
      vehicleOptions: 'वाहन विकल्प (प्रदर्शन दरें)',
      sharedTitle: 'स्मार्ट शेयर्ड परिवहन अवसर (प्रदर्शन)',
      bookSpace: 'जगह बुक करें',
      estimateAndBook: 'परिवहन अनुरोध भेजें',
      myBookings: 'मेरी परिवहन बुकिंग',
      demoRateNotice: 'नोट: प्रति किमी दरें और शेयर्ड ट्रक समय सारिणी केवल प्रदर्शन के लिए हैं।',
    },
    fpo: {
      title: 'सामूहिक बिक्री / FPO पूल',
      subtitle: 'साथी किसानों के साथ उपज जोड़कर थोक खरीदारों से बेहतर भाव पाएं।',
      targetQty: 'लक्ष्य मात्रा',
      pooledQty: 'कुल एकत्रित मात्रा',
      bulkBonus: 'थोक बोनस',
      contributeBtn: 'उपज जोड़ें',
      createPoolBtn: 'नया FPO पूल बनाएं',
      adminControls: 'FPO एडमिन नियंत्रण',
      submitContribution: 'योगदान सबमिट करें',
    },
    orders: {
      title: 'ऑर्डर व लेनदेन ट्रैकिंग',
      subtitle: 'अनुरोध से लेकर भुगतान जमा होने तक हर चरण को लाइव ट्रैक करें।',
      steps: ['अनुरोध प्रस्तुत', 'FPO सत्यापित', 'वाहन आवंटित', 'मंडी / खरीदार को डिलीवर', 'भुगतान जमा'],
      advanceStatus: 'अगला चरण अपडेट करें',
      demoTxNotice: 'प्रदर्शन के लिए नमूना लेनदेन दिखाए गए हैं।',
    },
    common: {
      disclaimer:
        'आधिकारिक मंडी भाव सत्यापित रिकॉर्ड संदर्भ पर आधारित हैं। शुद्ध लाभ अनुमान, परिवहन लागत और Gemini AI सुझाव केवल सलाह के लिए हैं और गारंटीशुदा परिणाम नहीं हैं।',
      save: 'सहेजें',
      cancel: 'रद्द करें',
      close: 'बंद करें',
      loading: 'लोड हो रहा है...',
      demonstrationData: 'प्रदर्शन डेटा',
      aiEstimate: 'AI अनुमान – गारंटी नहीं',
      verifiedBuyer: 'सत्यापित खरीदार (डेमो)',
      unverifiedBuyer: 'असत्यापित खरीदार',
      askAi: 'AI से पूछें',
      generateReport: 'मेरी फार्म AI रिपोर्ट बनाएं',
      downloadPdf: 'PDF प्रिंट / डाउनलोड',
      uploadDocument: 'दस्तावेज़ अपलोड करें',
      acres: 'एकड़',
      quintals: 'क्विंटल',
      tons: 'टन',
    },
    ecosystem: {
      farmerModeLabel: 'आसान किसान मोड',
      standardModeLabel: 'स्टैंडर्ड मोड',
      darkModeLabel: 'डार्क मोड',
      lightModeLabel: 'लाइट मोड',
      recentFarmerReg: 'नया किसान पंजीकरण',
      profileSwitcher: 'किसान प्रोफाइल बदलें',
      demoProfilePermanent: 'स्थायी डेमो प्रोफाइल (सुरक्षित)',
      locationTitle: 'मेरा स्थान – मेरे खेत की जानकारी',
      detectGps: 'GPS से स्थान पहचानें',
      confirmFarmDetails: 'भूमि और सिंचाई विवरण की पुष्टि करें',
      seasonalTitle: 'मौसम अनुसार AI कृषि सलाह',
      viewCompletePlan: 'पूरा मौसमी प्लान देखें',
      saveRecommendation: 'सलाह सहेजें',
      dailySchemesTitle: 'आज की सरकारी योजनाएं व किसान सूचनाएं',
      agriStoreTitle: 'स्मार्ट कृषि स्टोर',
      findNearbyStore: 'नजदीकी दुकान खोजें',
      compareStorePrices: 'दुकान व कुल कीमत तुलना',
      soilHealthTitle: 'मिट्टी स्वास्थ्य जांच',
      uploadSoilReport: 'मिट्टी रिपोर्ट अपलोड करें',
      loadSampleSoil: 'नमूना मिट्टी रिपोर्ट देखें',
      generateSoilReport: 'मिट्टी स्वास्थ्य रिपोर्ट बनाएं',
      cropScanTitle: 'मेरी फसल की फोटो जांचें',
      scanCropPhoto: 'फसल की फोटो अपलोड / स्कैन करें',
      scanHistory: 'मेरी फसल जांच हिस्ट्री',
      transportCompareTitle: 'परिवहन प्रदाता तुलना',
      nearbyVehicles: 'नजदीकी उपलब्ध वाहन',
      reportListing: 'संदिग्ध सूची की रिपोर्ट करें',
      aiPilotTitle: 'AI पायलट (किसान सहायक)',
      emailAlertsTitle: 'ईमेल और अलर्ट प्राथमिकताएं',
      farmerModeActions: {
        seasonal: 'मौसमी खेती सलाह देखें',
        soil: 'मिट्टी रिपोर्ट देखें',
        cropScan: 'फसल फोटो जांचें',
        agriStore: 'सस्ती खाद व इनपुट देखें',
        mandi: 'आज के मंडी भाव देखें',
        transport: 'नजदीकी वाहन व किराया देखें',
        schemes: 'आज की सरकारी योजनाएं देखें',
        aiPilot: 'AI पायलट से पूछें',
      },
    },
    buyerPortal: {
      portalTitle: 'खरेदीदार पोर्टल (Buyer Portal)',
      portalSubtitle: 'किसानों से सीधे उपज देखें, पारदर्शी भाव ऑफर भेजें और परिवहन व्यवस्था चुनें।',
      dashboardTab: 'खरीदार होम',
      browseTab: 'किसान उपज बाजार',
      offersTab: 'मेरे ऑफर व मोलभाव',
      ordersTab: 'ऑर्डर व शिपमेंट',
      requirementsTab: 'खरीद आवश्यकताएं',
      profileTab: 'खरीदार प्रोफाइल',
      produceMarketplaceNav: 'सीधी उपज बिक्री व ऑफर',
      resetFilters: 'फिल्टर रीसेट करें',
      resetDemoData: 'डेमो डेटा रीसेट करें',
      resetConfirmQuestion: 'क्या आप वाकई मूल डेमो डेटा को पुनर्स्थापित करना चाहते हैं?',
    },
  },
  en: {
    brand: 'MANDISETU 2.0',
    tagline: 'Your Farm. Your Data. Your Market. Your AI.',
    nav: {
      features: 'Features',
      markets: 'Markets',
      fpoPools: 'FPO Pools',
      schemes: 'Schemes',
      farmerLogin: 'Farmer Login',
      dashboard: 'Dashboard',
      marketProfit: 'Market & Profit',
      transport: 'Transport',
      collective: 'FPO Pools',
      orders: 'Orders',
      intelligence: 'Farm Intelligence',
      profile: 'Farm Profile',
      documents: 'Document Vault',
      buyers: 'Buyer Directory',
      logout: 'Sign Out',
      agriStore: 'Smart Agri Store',
      soilHealth: 'Soil Health',
      cropScanner: 'Scan My Crop',
      locationIntel: 'Location & Farm Intel',
      registerFarmer: 'Recent Farmer Registration',
    },
    landing: {
      heroTitle: 'Your Entire Farming World, Connected by AI.',
      heroDesc:
        'Discover better markets, calculate your true earnings after transport expenses, connect with verified buyers, and manage your entire farming journey through one intelligent platform.',
      getStarted: 'Get Started',
      farmerLogin: 'Farmer Login',
      explorePlatform: 'Explore Platform',
      demoTag: 'Maharashtra Agritech Platform',
      featuresTitle: 'Unified Digital Infrastructure for Every Indian Farmer',
      howItWorksTitle: 'How MANDISETU Works',
      aiSectionTitle: 'AI Farmer Intelligence Powered by Gemini',
      marketSectionTitle: 'Transparent Market Comparison & Net Realization',
      transportSectionTitle: 'Smart Transport & Shared Logistics',
      collectiveSectionTitle: 'FPO Collective Selling Pools',
      schemesSectionTitle: 'Government Scheme Discovery & Document Readiness',
      testimonialsTitle: 'Farmer & FPO Voices (Demonstration Stories)',
      testimonialsNotice: 'Note: Testimonials below are clearly labeled demonstration profiles illustrating platform workflows.',
    },
    auth: {
      title: 'MANDISETU 2.0 Access Portal',
      subtitle: 'Choose your role to continue',
      oneClickDemo: 'One-Click Demo Login (For Judges)',
      demoNotice: 'Demonstration accounts are clearly separated from live Firebase authentication.',
      roleFarmer: 'Farmer (शेतकरी)',
      roleFpo: 'FPO Admin (शेतकरी उत्पादक कंपनी)',
      roleBuyer: 'Agricultural Buyer (खरेदीदार)',
      enterFarmerDemo: 'Enter Farmer Demo',
      enterFpoDemo: 'Enter FPO Admin Demo',
      enterBuyerDemo: 'Enter Buyer Demo',
      googleSignIn: 'Sign in with Google',
      mobileOtpTab: 'Mobile OTP (Demo)',
      emailPasswordTab: 'Email & Password',
      otpDisclaimer: 'No live SMS OTP gateway is configured; this tab uses demonstration OTP verification (code: 123456). Use Google Sign-In for live Firebase auth.',
      sendOtpDemo: 'Generate Demo OTP',
      verifyLogin: 'Verify & Sign In',
      mobilePlaceholder: '10-digit mobile number',
      otpPlaceholder: 'Enter demo OTP (123456)',
    },
    dashboard: {
      welcome: 'Welcome',
      profileCompletion: 'Profile Completion',
      totalLand: 'Total Land',
      currentCrops: 'Current Crops',
      activePools: 'Active FPO Pools',
      pendingOrders: 'Pending Orders',
      bestNetMandi: 'Best Estimated Net Mandi',
      liveTicker: 'Maharashtra Mandi Price Ticker',
      aiAdvisoryTitle: 'Gemini AI Daily Market Advisory',
      aiInsightBadge: 'AI Insight (Estimate)',
      readAloud: 'Read Aloud',
      refreshAi: 'Refresh AI Advice',
      quickActions: 'Quick Actions',
      weatherTitle: 'Weather & Farm Alerts',
      notificationsTitle: 'Notifications',
      recentActivity: 'Recent Activity',
    },
    market: {
      title: 'Market Comparison & Net Profit Calculator',
      subtitle: 'Compare true cash in hand after subtracting transport, hamali, and mandi fees—never judge by headline price alone.',
      commodity: 'Commodity',
      grade: 'Grade',
      quantity: 'Quantity',
      unitQuintal: 'Quintals',
      unitTon: 'Tons',
      villageLocation: 'Your Village / Location',
      vehicleChoice: 'Vehicle Option',
      sharedToggle: 'Shared Transport (Est. 40% savings)',
      grossValue: 'Gross Mandi Value',
      transportCost: 'Estimated Transport Cost',
      hamaliCost: 'Hamali / Loading / Unloading',
      marketCess: 'Market Cess & Commission',
      otherExpenses: 'Other Expenses',
      netCashInHand: 'True Estimated Net Cash in Hand',
      verifiedLabel: 'Reference Mandi Rate',
      demoRateLabel: 'Configured Demo Rate',
      aiEstimateLabel: 'AI Estimate – Not Guaranteed',
      bestNetBadge: 'Best Estimated Net Return',
      distanceKm: 'Estimated Distance',
    },
    transport: {
      title: 'Transport & Shared Logistics',
      subtitle: 'Estimate farm-to-mandi logistics costs or reserve shared truck capacity with nearby farmers.',
      originLabel: 'Origin Village',
      targetMandiLabel: 'Target Mandi',
      vehicleOptions: 'Vehicle Options (Demonstration Rates)',
      sharedTitle: 'Smart Shared Transport Opportunities (Demo)',
      bookSpace: 'Book Space',
      estimateAndBook: 'Request Transport Booking',
      myBookings: 'My Transport Bookings',
      demoRateNotice: 'Note: Per-km vehicle tariffs and shared truck slots are configurable demonstration rates, not confirmed carrier quotes.',
    },
    fpo: {
      title: 'Collective Selling & FPO Pools',
      subtitle: 'Aggregate produce with fellow farmers through your FPO to unlock bulk buyer bonuses.',
      targetQty: 'Target Quantity',
      pooledQty: 'Currently Pooled',
      bulkBonus: 'Bulk Bonus',
      contributeBtn: 'Contribute Produce',
      createPoolBtn: 'Create New FPO Pool',
      adminControls: 'FPO Admin Controls',
      submitContribution: 'Submit Contribution Request',
    },
    orders: {
      title: 'Orders & Transaction Tracking',
      subtitle: 'Follow every lot from submission through FPO verification, dispatch, delivery, and payment credit.',
      steps: ['Request Submitted', 'FPO Verified', 'Vehicle Assigned', 'Delivered to Mandi / Buyer', 'Payment Credited'],
      advanceStatus: 'Advance Next Stage',
      demoTxNotice: 'Simulated demonstration transactions are labeled clearly.',
    },
    common: {
      disclaimer:
        'Official Mandi prices are sourced from verified market records. Net profit estimates, transport costs, and Gemini AI recommendations are advisory projections and not guaranteed outcomes.',
      save: 'Save',
      cancel: 'Cancel',
      close: 'Close',
      loading: 'Loading...',
      demonstrationData: 'Demonstration Data',
      aiEstimate: 'AI Estimate – Not Guaranteed',
      verifiedBuyer: 'Verified Buyer (Demo)',
      unverifiedBuyer: 'Unverified Buyer',
      askAi: 'Ask AI',
      generateReport: 'Generate My Farm Report',
      downloadPdf: 'Download / Print PDF',
      uploadDocument: 'Upload Document',
      acres: 'Acres',
      quintals: 'Quintals',
      tons: 'Tons',
    },
    ecosystem: {
      farmerModeLabel: 'Farmer Mode',
      standardModeLabel: 'Standard Mode',
      darkModeLabel: 'Dark Mode',
      lightModeLabel: 'Light Mode',
      recentFarmerReg: 'Recent Farmer Registration',
      profileSwitcher: 'Switch Farmer Profile',
      demoProfilePermanent: 'Permanent Demo Profile (Preserved)',
      locationTitle: 'MY LOCATION – MY FARM INTELLIGENCE',
      detectGps: 'Detect My GPS Location',
      confirmFarmDetails: 'Confirm Land & Water Details',
      seasonalTitle: 'SEASONAL FARMING ADVISORY',
      viewCompletePlan: 'VIEW COMPLETE SEASONAL PLAN',
      saveRecommendation: 'Save Recommendation',
      dailySchemesTitle: 'DAILY GOVERNMENT SCHEMES & FARMER UPDATES',
      agriStoreTitle: 'SMART AGRI STORE',
      findNearbyStore: 'FIND NEARBY STORE',
      compareStorePrices: 'Compare Total Store Costs',
      soilHealthTitle: 'SOIL HEALTH INTELLIGENCE',
      uploadSoilReport: 'Upload Soil Report (PDF / Photo)',
      loadSampleSoil: 'Load Sample Demo Soil Report',
      generateSoilReport: 'GENERATE SOIL HEALTH REPORT',
      cropScanTitle: 'SCAN MY CROP',
      scanCropPhoto: 'Upload / Capture Plant Photo',
      scanHistory: 'MY CROP SCAN HISTORY',
      transportCompareTitle: 'COMPARE TRANSPORT PROVIDERS',
      nearbyVehicles: 'NEARBY AVAILABLE VEHICLES',
      reportListing: 'Report Suspicious Listing',
      aiPilotTitle: 'AI PILOT (Farmer Copilot)',
      emailAlertsTitle: 'Email Notifications & Farmer Alerts',
      farmerModeActions: {
        seasonal: 'Seasonal Farming Advice',
        soil: 'Soil Health Report',
        cropScan: 'Scan Crop Photo',
        agriStore: 'Affordable Inputs Store',
        mandi: 'Today Mandi Prices',
        transport: 'Nearby Vehicles & Cost',
        schemes: 'Today Govt Schemes',
        aiPilot: 'Ask AI PILOT',
      },
    },
    buyerPortal: {
      portalTitle: 'खरेदीदार पोर्टल · Buyer Portal',
      portalSubtitle: 'Browse verified farmer produce across India, submit price offers, negotiate transparently, and coordinate transport.',
      dashboardTab: 'Buyer Dashboard',
      browseTab: 'Browse Produce',
      offersTab: 'Offers & Negotiation',
      ordersTab: 'Orders & Shipment',
      requirementsTab: 'My Requirements',
      profileTab: 'Buyer Profile & KYC',
      produceMarketplaceNav: 'Direct Produce & Offers',
      resetFilters: 'RESET FILTERS',
      resetDemoData: 'RESET DEMO DATA',
      resetConfirmQuestion: 'Are you sure you want to restore the original demonstration data?',
    },
  },
};
