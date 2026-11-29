import React from 'react';
import {
  Eye,
  EyeOff,
  Menu,
  Moon,
  Plus,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { useLedger } from '../context/LedgerContext';
import { formatINR, maskValue } from '../utils/formatters';

export const Header: React.FC = () => {
  const {
    netWorth,
    isMasked,
    toggleMask,
    theme,
    toggleTheme,
    openTxDrawer,
    sidebarCollapsed,
    setMobileNavOpen,
    navigateTo,
  } = useLedger();

  const leftOffset = sidebarCollapsed ? 'lg:left-20' : 'lg:left-72';

  return (
    <header
      className={`fixed top-0 left-0 right-0 ${leftOffset} h-16 bg-surface-container-lowest/90 backdrop-blur-md border-b border-outline-variant/30 z-40 flex items-center justify-between px-4 sm:px-6 lg:px-10 transition-all duration-200`}
    >
      {/* Left Context Zone */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          className="lg:hidden p-2 -ml-2 text-on-surface-variant hover:text-primary transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-on-surface-variant font-mono text-[11px] font-semibold tracking-[0.12em] whitespace-nowrap truncate">
          <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
          <span className="text-primary sm:text-on-surface-variant">VAULT ACTIVE</span>
          <span className="hidden sm:inline text-outline-variant" aria-hidden="true">
            •
          </span>
          <span className="hidden md:inline truncate">
            DEVICE: MACBOOK PRO (BENGALURU)
          </span>
        </div>
      </div>

      {/* Right Action Zone */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        <div className="hidden xl:flex items-center gap-2 border border-outline-variant/40 px-3 py-1 rounded-sm bg-surface-container-low">
          <span className="font-mono text-[10px] tracking-[0.06em] text-on-surface-variant">
            NET WORTH:
          </span>
          <span className="font-mono text-sm font-medium text-primary tabular-nums">
            {maskValue(formatINR(netWorth), isMasked)}
          </span>
          <button
            type="button"
            onClick={toggleMask}
            className="ml-0.5 text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            title="Toggle Privacy Mask (P)"
            aria-label="Toggle privacy mask"
          >
            {isMasked ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <button
          type="button"
          onClick={openTxDrawer}
          className="flex items-center gap-1.5 bg-primary text-on-primary px-3 sm:px-4 py-1.5 rounded-sm font-mono text-[11px] font-semibold tracking-[0.1em] hover:bg-secondary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>NEW TRANSACTION</span>
        </button>

        <div className="h-5 w-px bg-outline-variant/30 hidden sm:block" />

        <button
          type="button"
          onClick={toggleTheme}
          title="Toggle Theme"
          aria-label="Toggle light or dark theme"
          className="p-2 text-on-surface-variant hover:text-primary transition-colors cursor-pointer rounded-sm"
        >
          {theme === 'dark' ? (
            <Moon className="w-4 h-4" />
          ) : (
            <Sun className="w-4 h-4" />
          )}
        </button>

        <button
          type="button"
          onClick={() => navigateTo('security-and-profile')}
          className="flex items-center gap-2.5 pl-1 text-left cursor-pointer group"
          title="Security & Profile"
        >
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
            <User className="w-4 h-4 text-on-primary" />
          </div>
          <div className="hidden md:flex flex-col">
            <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-primary leading-none group-hover:underline">
              ARJUN RAO
            </span>
            <span className="font-mono text-[10px] tracking-[0.06em] text-on-surface-variant mt-0.5">
              SOVEREIGN TIER
            </span>
          </div>
        </button>
      </div>
    </header>
  );
};
