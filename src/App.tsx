import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { SidebarNav, WorkspaceTopBar } from './components/SidebarNav';
import { DashboardTab } from './components/tabs/DashboardTab';
import { MarketProfitTab } from './components/tabs/MarketProfitTab';
import { TransportTab } from './components/tabs/TransportTab';
import { FpoPoolTab } from './components/tabs/FpoPoolTab';
import { OrdersTab } from './components/tabs/OrdersTab';
import { FarmerProfileOnboarding } from './components/modules/FarmerProfileOnboarding';
import { DocumentVault } from './components/modules/DocumentVault';
import { AiAssistantModal } from './components/modules/AiAssistantModal';
import {
  BuyerDirectoryView,
  CropIntelligenceView,
  EquipmentFinderView,
  NotificationsView,
  SchemeFinderView,
  WeatherInsightsView,
} from './components/modules/IntelligenceHub';
import { LocationIntelligenceView } from './components/modules/LocationIntelligenceView';
import { SmartAgriStoreView } from './components/modules/SmartAgriStoreView';
import { SoilHealthView } from './components/modules/SoilHealthView';
import { CropScannerView } from './components/modules/CropScannerView';
import { FarmerModeView } from './components/modules/FarmerModeView';
import { BuyerPortalView } from './components/modules/BuyerPortalView';
import { FarmerProduceMarketplaceView } from './components/modules/FarmerProduceMarketplaceView';
import { DemoResetPanel } from './components/modules/DemoResetPanel';
import { VoiceAssistant } from './components/VoiceAssistant';

const WorkspaceShell: React.FC = () => {
  const { session, activeTab, activeSubModule, uiMode, t } = useApp();

  if (!session) {
    return (
      <>
        <LandingPage />
        <AuthModal />
      </>
    );
  }

  const renderContent = () => {
    if (session.role === 'buyer') {
      return <BuyerPortalView />;
    }
    if (activeSubModule === 'produce_marketplace') return <FarmerProduceMarketplaceView />;
    if (activeSubModule === 'demo_reset') return <DemoResetPanel />;
    if (activeSubModule === 'profile') return <FarmerProfileOnboarding />;
    if (activeSubModule === 'register_farmer') return <FarmerProfileOnboarding startInRegisterMode />;
    if (activeSubModule === 'location_intel') return <LocationIntelligenceView />;
    if (activeSubModule === 'agri_store') return <SmartAgriStoreView />;
    if (activeSubModule === 'soil_health') return <SoilHealthView />;
    if (activeSubModule === 'crop_scanner') return <CropScannerView />;
    if (activeSubModule === 'documents') return <DocumentVault />;
    if (activeSubModule === 'schemes') return <SchemeFinderView />;
    if (activeSubModule === 'crop_intel') return <CropIntelligenceView />;
    if (activeSubModule === 'equipment') return <EquipmentFinderView />;
    if (activeSubModule === 'weather') return <WeatherInsightsView />;
    if (activeSubModule === 'buyers') return <BuyerDirectoryView />;
    if (activeSubModule === 'notifications' || activeSubModule === 'saved_markets') return <NotificationsView />;

    if (activeTab === 'market') return <MarketProfitTab />;
    if (activeTab === 'transport') return <TransportTab />;
    if (activeTab === 'fpo') return <FpoPoolTab />;
    if (activeTab === 'orders') return <OrdersTab />;
    if (uiMode === 'farmer') return <FarmerModeView />;
    return <DashboardTab />;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors">
      <SidebarNav />
      <div className="flex-1 min-w-0 flex flex-col pb-28 lg:pb-16">
        <WorkspaceTopBar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
          {renderContent()}
        </main>
        <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 pb-8 pt-2 no-print space-y-2">
          <div className="flex items-start gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 text-xs text-slate-600 dark:text-slate-400">
            <ShieldAlert className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <p>{t.common.disclaimer}</p>
          </div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 px-1">
            This website was created by Vedant Chaudhari.
          </p>
        </footer>
      </div>
      <VoiceAssistant />
      <AiAssistantModal />
      <AuthModal />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <WorkspaceShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
