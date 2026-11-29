import React from 'react';
import {
  ChevronsLeft,
  ChevronsRight,
  Download,
  Eye,
  EyeOff,
  Landmark,
  LayoutGrid,
  Lock,
  PieChart,
  ReceiptText,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useLedger } from '../context/LedgerContext';
import { ViewPath } from '../types/ledger';
import { formatINR, maskValue } from '../utils/formatters';

interface NavItem {
  path: ViewPath;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { path: 'overview', label: 'Overview', icon: LayoutGrid },
  { path: 'accounts-and-loans', label: 'Accounts & Loans', icon: Landmark },
  { path: 'double-entry-ledger', label: 'Double-Entry Ledger', icon: ReceiptText },
  { path: 'import-statements', label: 'Import Statements', icon: Download },
  { path: 'categories-and-budgets', label: 'Categories & Budgets', icon: PieChart },
  { path: 'security-and-profile', label: 'Security & Profile', icon: ShieldCheck },
];

export const Sidebar: React.FC = () => {
  const {
    activeView,
    navigateTo,
    netWorth,
    isMasked,
    toggleMask,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileNavOpen,
    setMobileNavOpen,
  } = useLedger();

  const widthClass = sidebarCollapsed ? 'lg:w-20' : 'lg:w-72';

  const sidebarContent = (isMobile: boolean) => {
    const compact = !isMobile && sidebarCollapsed;

    return (
      <div className="flex flex-col h-full justify-between bg-surface-container-lowest border-r border-outline-variant/30 select-none">
        <div className="flex flex-col">
          {/* Brand Header */}
          <div className="h-16 px-4 lg:px-6 flex items-center justify-between border-b border-outline-variant/30">
            <button
              type="button"
              onClick={() => navigateTo('overview')}
              className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded-sm"
            >
              {/* Crisp Geometric Monolith SVG Brandmark */}
              <svg
                viewBox="0 0 32 32"
                className="w-8 h-8 shrink-0 text-primary"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="2"
                  y="2"
                  width="28"
                  height="28"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <rect x="8" y="7" width="4" height="18" fill="currentColor" />
                <rect x="14" y="11" width="4" height="14" fill="currentColor" fillOpacity="0.65" />
                <rect x="20" y="7" width="4" height="18" fill="currentColor" />
              </svg>
              {!compact && (
                <div className="flex flex-col">
                  <span className="font-display text-base font-bold uppercase tracking-[0.18em] text-primary leading-tight">
                    MONOLITH
                  </span>
                  <span className="font-mono text-[10px] text-on-surface-variant tracking-[0.14em]">
                    LEDGER / IN
                  </span>
                </div>
              )}
            </button>

            {!compact && !isMobile && (
              <span className="px-1.5 py-0.5 border border-outline-variant/50 font-mono text-[10px] font-medium text-on-surface-variant rounded-sm">
                PRO
              </span>
            )}
            {isMobile && (
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-2 text-on-surface-variant hover:text-primary"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Portfolio Valuation Readout */}
          {!compact && (
            <div className="p-4 border-b border-outline-variant/20 bg-surface-container-low/40">
              <div className="flex items-center justify-between text-on-surface-variant font-mono text-[11px] font-semibold tracking-[0.12em] mb-1">
                <span>PORTFOLIO VALUATION</span>
                <button
                  type="button"
                  onClick={toggleMask}
                  className="hover:text-primary transition-colors p-1 -m-1 cursor-pointer"
                  aria-label="Toggle valuation visibility"
                  title="Toggle Privacy Mask (P)"
                >
                  {isMasked ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="font-mono text-sm font-semibold text-primary tracking-tight tabular-nums flex items-baseline justify-between">
                <span>{maskValue(formatINR(netWorth), isMasked)}</span>
                <span className="font-mono text-[10px] text-on-surface-variant font-normal">
                  +14.2% YTD
                </span>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="flex flex-col py-4 gap-0.5" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.path;
              return (
                <a
                  key={item.path}
                  href={`#${item.path}`}
                  data-path={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(item.path);
                  }}
                  title={compact ? item.label : undefined}
                  className={`flex items-center ${
                    compact ? 'justify-center px-3' : 'gap-4 px-6'
                  } py-2.5 text-[13px] transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-surface-container-high text-primary border-l-2 border-primary font-medium'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface border-l-2 border-transparent'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  {!compact && <span className="truncate">{item.label}</span>}
                </a>
              );
            })}
          </nav>
        </div>

        {/* Bottom Vault Footer */}
        <div className="p-4 border-t border-outline-variant/30 flex flex-col gap-3 bg-surface-container-lowest">
          {!compact && (
            <div className="flex items-center justify-between text-on-surface-variant font-mono text-[10px] tracking-[0.06em] border border-outline-variant/30 px-2.5 py-1.5 rounded-sm bg-surface-container-low">
              <div className="flex items-center gap-1.5">
                <Lock className="w-3 h-3 text-primary" />
                <span>SQLITE ENCRYPTED</span>
              </div>
              <span className="text-primary tabular-nums">1.4 GB</span>
            </div>
          )}
          <div
            className={`flex items-center ${
              compact ? 'justify-center' : 'justify-between'
            } pt-0.5`}
          >
            {!compact && (
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-on-surface-variant" />
                <span className="font-mono text-[10px] tracking-[0.06em] text-on-surface-variant">
                  RESERVE: 100% IN
                </span>
              </div>
            )}
            {!isMobile && (
              <button
                type="button"
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="text-on-surface-variant hover:text-primary transition-colors p-1 cursor-pointer"
                title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                aria-label={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              >
                {sidebarCollapsed ? (
                  <ChevronsRight className="w-5 h-5" />
                ) : (
                  <ChevronsLeft className="w-5 h-5" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:block fixed left-0 top-0 h-screen ${widthClass} z-50 transition-all duration-200`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
