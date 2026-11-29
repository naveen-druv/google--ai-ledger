import React from 'react';
import { LedgerProvider, useLedger } from './context/LedgerContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { TransactionDrawer } from './components/modals/TransactionDrawer';
import { SplitVoucherModal } from './components/modals/SplitVoucherModal';
import {
  EmiCalendarModal,
  PrepaymentCalculatorModal,
  ToastBanner,
} from './components/modals/UtilityModals';
import { OverviewView } from './views/OverviewView';
import { AccountsLoansView } from './views/AccountsLoansView';
import { DoubleEntryLedgerView } from './views/DoubleEntryLedgerView';
import { ImportStatementsView } from './views/ImportStatementsView';
import { CategoriesBudgetsView } from './views/CategoriesBudgetsView';
import { SecurityProfileView } from './views/SecurityProfileView';

const LedgerShell: React.FC = () => {
  const { activeView, sidebarCollapsed } = useLedger();

  const renderActiveView = () => {
    switch (activeView) {
      case 'overview':
        return <OverviewView />;
      case 'accounts-and-loans':
        return <AccountsLoansView />;
      case 'double-entry-ledger':
        return <DoubleEntryLedgerView />;
      case 'import-statements':
        return <ImportStatementsView />;
      case 'categories-and-budgets':
        return <CategoriesBudgetsView />;
      case 'security-and-profile':
        return <SecurityProfileView />;
      default:
        return <OverviewView />;
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-surface font-sans antialiased">
      <Sidebar />
      <div
        className={`transition-all duration-200 ${
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-72'
        }`}
      >
        <Header />
        <main className="relative pt-16 min-h-screen bg-background w-full px-4 sm:px-6 lg:px-8 pb-14">
          <div className="max-w-[1360px] mx-auto pt-6">{renderActiveView()}</div>
        </main>
      </div>

      {/* Global Overlays & Modals */}
      <TransactionDrawer />
      <SplitVoucherModal />
      <PrepaymentCalculatorModal />
      <EmiCalendarModal />
      <ToastBanner />
    </div>
  );
};

export default function App() {
  return (
    <LedgerProvider>
      <LedgerShell />
    </LedgerProvider>
  );
}
