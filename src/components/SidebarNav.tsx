import React from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  Truck,
  Users,
  ClipboardList,
  Sparkles,
  UserCircle2,
  FolderLock,
  Landmark,
  Sprout,
  Wrench,
  CloudSun,
  Building2,
  LogOut,
  Languages,
  Bell,
  MapPin,
  UserPlus,
  ShoppingBag,
  TestTube2,
  Camera,
  Sun,
  Moon,
  SlidersHorizontal,
  Store,
  Package,
  Send,
  RotateCcw,
} from 'lucide-react';
import { useApp, type BuyerPrimaryTab, type PrimaryTab, type SubModule } from '../context/AppContext';
import { getSelectableLanguages } from '../i18n/translations';
import type { Language } from '../types';

export const SidebarNav: React.FC = () => {
  const {
    language,
    t,
    theme,
    toggleTheme,
    uiMode,
    setUiMode,
    session,
    activeTab,
    setActiveTab,
    buyerTab,
    setBuyerTab,
    activeSubModule,
    setActiveSubModule,
    setAiModalOpen,
    notifications,
    canManageDemoReset,
    logout,
  } = useApp();

  const isBuyerSession = session?.role === 'buyer';
  const unreadCount = notifications.filter((n) => !n.read).length;

  const primaryTabs: Array<{ id: PrimaryTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { id: 'market', label: t.nav.marketProfit, icon: TrendingUp },
    { id: 'transport', label: t.nav.transport, icon: Truck },
    { id: 'fpo', label: t.nav.collective, icon: Users },
    { id: 'orders', label: t.nav.orders, icon: ClipboardList },
  ];

  const buyerPrimaryTabs: Array<{ id: BuyerPrimaryTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'dashboard', label: t.buyerPortal.dashboardTab, icon: LayoutDashboard },
    { id: 'browse', label: t.buyerPortal.browseTab, icon: ShoppingBag },
    { id: 'offers', label: t.buyerPortal.offersTab, icon: Send },
    { id: 'orders', label: t.buyerPortal.ordersTab, icon: Package },
    { id: 'profile', label: t.buyerPortal.profileTab, icon: Building2 },
  ];

  const subModules: Array<{ id: SubModule; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'produce_marketplace', label: t.buyerPortal.produceMarketplaceNav, icon: Store },
    { id: 'profile', label: t.nav.profile, icon: UserCircle2 },
    { id: 'register_farmer', label: t.nav.registerFarmer, icon: UserPlus },
    { id: 'location_intel', label: t.nav.locationIntel, icon: MapPin },
    { id: 'documents', label: t.nav.documents, icon: FolderLock },
    { id: 'soil_health', label: t.nav.soilHealth, icon: TestTube2 },
    { id: 'crop_scanner', label: t.nav.cropScanner, icon: Camera },
    { id: 'agri_store', label: t.nav.agriStore, icon: ShoppingBag },
    { id: 'schemes', label: 'Scheme Finder', icon: Landmark },
    { id: 'crop_intel', label: 'Crop Intelligence', icon: Sprout },
    { id: 'equipment', label: 'Equipment & Subsidy', icon: Wrench },
    { id: 'weather', label: 'Weather Insights', icon: CloudSun },
    { id: 'buyers', label: t.nav.buyers, icon: Building2 },
    ...(canManageDemoReset
      ? [{ id: 'demo_reset' as SubModule, label: t.buyerPortal.resetDemoData, icon: RotateCcw }]
      : []),
  ];

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 min-h-screen sticky top-0 max-h-screen overflow-y-auto no-print">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800">
          <div className="text-lg font-extrabold tracking-tight text-[#15803D] dark:text-emerald-400">
            {t.brand}
          </div>
          {isBuyerSession && (
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 mt-0.5">
              {t.buyerPortal.portalTitle}
            </div>
          )}
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{session?.displayName}</div>
        </div>

        {isBuyerSession ? (
          <>
            <nav className="p-3 space-y-1 flex-1" aria-label="Buyer Portal Navigation">
              {buyerPrimaryTabs.map((item) => {
                const Icon = item.icon;
                const isActive = buyerTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBuyerTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setBuyerTab('requirements')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  buyerTab === 'requirements'
                    ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <ClipboardList className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.buyerPortal.requirementsTab}</span>
              </button>
            </nav>

            <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
              <button
                type="button"
                onClick={toggleTheme}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                <span>{theme === 'dark' ? t.ecosystem.lightModeLabel : t.ecosystem.darkModeLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => logout()}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-700 dark:hover:text-red-300 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.nav.logout}</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <nav className="p-3 space-y-1" aria-label="Primary Navigation">
              {primaryTabs.map((item) => {
                const Icon = item.icon;
                const isActive = activeSubModule === null && activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSubModule(null);
                      setActiveTab(item.id);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#DCFCE7] dark:bg-emerald-950/70 text-[#166534] dark:text-emerald-300'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="px-4 pt-3 pb-1 text-xs font-semibold text-slate-400 dark:text-slate-500">
              {t.nav.intelligence}
            </div>
            <nav className="px-3 pb-3 space-y-1 flex-1" aria-label="Farmer Profile Modules">
              {subModules.map((item) => {
                const Icon = item.icon;
                const isActive = activeSubModule === item.id;
                return (
                  <button
                    key={String(item.id)}
                    type="button"
                    onClick={() => setActiveSubModule(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-slate-900 dark:bg-emerald-700 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setAiModalOpen(true)}
                className="w-full flex items-center gap-3 px-3 py-2.5 mt-2 rounded-xl text-xs font-bold bg-[#FEF3C7] dark:bg-amber-950/60 text-[#92400E] dark:text-amber-300 hover:bg-amber-200/70 dark:hover:bg-amber-900/60 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.ecosystem.aiPilotTitle} · AI Report</span>
              </button>
            </nav>

            <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  setActiveSubModule(null);
                  setActiveTab('dashboard');
                  setUiMode(uiMode === 'farmer' ? 'standard' : 'farmer');
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>{uiMode === 'farmer' ? t.ecosystem.standardModeLabel : t.ecosystem.farmerModeLabel}</span>
                </span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                <span>{theme === 'dark' ? t.ecosystem.lightModeLabel : t.ecosystem.darkModeLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSubModule('notifications')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Bell className="w-4 h-4" />
                  <span>{t.dashboard.notificationsTitle}</span>
                </span>
                {unreadCount > 0 && (
                  <span className="text-xs font-bold text-[#D97706] tabular-nums">{unreadCount}</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => logout()}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-700 dark:hover:text-red-300 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.nav.logout}</span>
              </button>
            </div>
          </>
        )}
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label={isBuyerSession ? 'Mobile Buyer Portal Tabs' : 'Mobile Primary Tabs'}
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 h-15 no-print"
      >
        {isBuyerSession
          ? buyerPrimaryTabs.map((item) => {
              const Icon = item.icon;
              const isActive = buyerTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setBuyerTab(item.id)}
                  className={`flex flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-semibold transition-colors ${
                    isActive ? 'text-sky-700 dark:text-sky-400' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate max-w-full">{item.label}</span>
                </button>
              );
            })
          : primaryTabs.map((item) => {
              const Icon = item.icon;
              const isActive = activeSubModule === null && activeTab === item.id;
              const shortMobileLabel =
                item.id === 'market'
                  ? language === 'mr'
                    ? 'बाजार'
                    : language === 'hi'
                    ? 'मंडी'
                    : 'Markets'
                  : item.id === 'fpo'
                  ? 'FPO'
                  : item.label;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveSubModule(null);
                    setActiveTab(item.id);
                  }}
                  className={`flex flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-semibold transition-colors ${
                    isActive ? 'text-[#15803D] dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate max-w-full">{shortMobileLabel}</span>
                </button>
              );
            })}
      </nav>
    </>
  );
};

export const WorkspaceTopBar: React.FC = () => {
  const {
    language,
    setLanguage,
    t,
    theme,
    toggleTheme,
    uiMode,
    setUiMode,
    session,
    activeTab,
    setActiveTab,
    buyerTab,
    setBuyerTab,
    activeSubModule,
    setActiveSubModule,
    setAiModalOpen,
    notifications,
    canManageDemoReset,
    logout,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const selectableLangs = getSelectableLanguages();
  const isBuyerSession = session?.role === 'buyer';

  const currentLabel = isBuyerSession
    ? t.buyerPortal.portalTitle
    : activeSubModule
    ? activeSubModule.replace('_', ' ')
    : activeTab === 'dashboard'
    ? t.nav.dashboard
    : activeTab === 'market'
    ? t.nav.marketProfit
    : activeTab === 'transport'
    ? t.nav.transport
    : activeTab === 'fpo'
    ? t.nav.collective
    : t.nav.orders;

  const mobileModules: Array<{ id: SubModule; label: string }> = [
    { id: 'produce_marketplace', label: t.buyerPortal.produceMarketplaceNav },
    { id: 'profile', label: t.nav.profile },
    { id: 'register_farmer', label: t.nav.registerFarmer },
    { id: 'location_intel', label: t.nav.locationIntel },
    { id: 'documents', label: t.nav.documents },
    { id: 'soil_health', label: t.nav.soilHealth },
    { id: 'crop_scanner', label: t.nav.cropScanner },
    { id: 'agri_store', label: t.nav.agriStore },
    { id: 'schemes', label: 'Scheme Finder' },
    { id: 'crop_intel', label: 'Crop Intelligence' },
    { id: 'equipment', label: 'Equipment & Subsidy' },
    { id: 'weather', label: 'Weather Insights' },
    { id: 'buyers', label: t.nav.buyers },
    ...(canManageDemoReset ? [{ id: 'demo_reset' as SubModule, label: t.buyerPortal.resetDemoData }] : []),
  ];

  return (
    <header className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-3 no-print">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <span className="lg:hidden font-extrabold text-xs sm:text-sm text-[#15803D] dark:text-emerald-400 truncate">
          {isBuyerSession ? `${t.brand} · ${t.buyerPortal.portalTitle}` : t.brand}
        </span>
        <span className="hidden lg:inline text-sm font-bold text-slate-900 dark:text-white capitalize truncate">
          {currentLabel}
        </span>
        <span className="text-xs text-slate-400 hidden sm:inline">·</span>
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400 hidden sm:inline truncate">
          {session?.role === 'fpo_admin'
            ? t.auth.roleFpo
            : session?.role === 'buyer'
            ? t.auth.roleBuyer
            : t.auth.roleFarmer}
          {session?.authMode !== 'firebase_google' ? ` (${t.common.demonstrationData})` : ''}
        </span>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 relative">
        {!isBuyerSession && (
          <button
            type="button"
            onClick={() => {
              setActiveSubModule(null);
              setActiveTab('dashboard');
              setUiMode(uiMode === 'farmer' ? 'standard' : 'farmer');
            }}
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
              uiMode === 'farmer'
                ? 'bg-[#DCFCE7] dark:bg-emerald-950/70 border-[#15803D]/30 text-[#166534] dark:text-emerald-300'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{uiMode === 'farmer' ? t.ecosystem.standardModeLabel : t.ecosystem.farmerModeLabel}</span>
          </button>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? t.ecosystem.lightModeLabel : t.ecosystem.darkModeLabel}
          className="p-1.5 sm:p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>

        <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <Languages className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 mx-1.5 hidden sm:inline" aria-hidden="true" />
          {selectableLangs.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => setLanguage(lang.code as Language)}
              className={`px-1.5 sm:px-2 py-1 rounded-md text-[11px] sm:text-xs font-semibold cursor-pointer ${
                language === lang.code
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <span className="sm:hidden">
                {lang.code === 'mr' ? 'मर' : lang.code === 'hi' ? 'हिं' : 'EN'}
              </span>
              <span className="hidden sm:inline">
                {lang.code === 'en' ? 'EN' : lang.nativeLabel}
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label={isBuyerSession ? 'Open buyer menu' : 'Open farm modules menu'}
          aria-expanded={mobileMenuOpen}
          className="lg:hidden px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          Menu
        </button>

        {!isBuyerSession && (
          <>
            <button
              type="button"
              onClick={() => setActiveSubModule('notifications')}
              aria-label={t.dashboard.notificationsTitle}
              className="relative p-1.5 sm:p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && <span className="sr-only">{unreadCount} unread</span>}
            </button>

            <button
              type="button"
              onClick={() => setAiModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.ecosystem.aiPilotTitle}</span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => logout()}
          aria-label={t.nav.logout}
          className="hidden sm:inline-flex lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:text-red-700"
        >
          <LogOut className="w-4 h-4" />
        </button>

        {mobileMenuOpen && (
          <div className="lg:hidden absolute right-0 top-12 w-64 max-h-[75vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-2 space-y-1 z-50">
            {isBuyerSession ? (
              <>
                {(
                  [
                    { id: 'dashboard', label: t.buyerPortal.dashboardTab },
                    { id: 'browse', label: t.buyerPortal.browseTab },
                    { id: 'offers', label: t.buyerPortal.offersTab },
                    { id: 'orders', label: t.buyerPortal.ordersTab },
                    { id: 'requirements', label: t.buyerPortal.requirementsTab },
                    { id: 'profile', label: t.buyerPortal.profileTab },
                  ] as Array<{ id: BuyerPrimaryTab; label: string }>
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setBuyerTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold ${
                      buyerTab === item.id
                        ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSubModule(null);
                    setActiveTab('dashboard');
                    setUiMode(uiMode === 'farmer' ? 'standard' : 'farmer');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold bg-[#DCFCE7]/60 dark:bg-emerald-950/60 text-[#166534] dark:text-emerald-300"
                >
                  {uiMode === 'farmer' ? t.ecosystem.standardModeLabel : t.ecosystem.farmerModeLabel}
                </button>
                {mobileModules.map((mod) => (
                  <button
                    key={String(mod.id)}
                    type="button"
                    onClick={() => {
                      setActiveSubModule(mod.id);
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {mod.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setAiModalOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold bg-[#FEF3C7] dark:bg-amber-950/60 text-[#92400E] dark:text-amber-300"
                >
                  {t.ecosystem.aiPilotTitle} · AI Report
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                logout();
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
            >
              {t.nav.logout}
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
