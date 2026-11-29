import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Calculator,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Eye,
  EyeOff,
  GitBranch,
  PlusCircle,
  ReceiptText,
  TrendingUp,
  Upload,
  Wallet,
} from 'lucide-react';
import { useLedger } from '../context/LedgerContext';
import { NET_WORTH_SERIES } from '../data/initialData';
import { formatINR, maskValue } from '../utils/formatters';

export const OverviewView: React.FC = () => {
  const {
    navigateTo,
    isMasked,
    toggleMask,
    netWorth,
    grossAssets,
    totalLiabilities,
    accounts,
    journalEntries,
    payCreditCard,
    openPrepaymentModal,
    openEmiCalendar,
  } = useLedger();

  const [timeframe, setTimeframe] = useState<'1Y' | '3Y' | 'MAX'>('1Y');
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);
  const [page, setPage] = useState(1);

  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(journalEntries.length / pageSize));
  const paginatedRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return journalEntries.slice(start, start + pageSize);
  }, [journalEntries, page]);

  const series = NET_WORTH_SERIES[timeframe];
  const activePoint =
    hoveredPointIdx !== null
      ? series.points[hoveredPointIdx]
      : series.points[series.points.length - 1];

  const axisMagnus = accounts.find((a) => a.id === 'AXIS-1092');
  const iciciEmeralde = accounts.find((a) => a.id === 'ICICI-9014');
  const licMortgage = accounts.find((a) => a.id === 'LICHF-0038');

  const magnusBal = axisMagnus?.balance ?? 142800;
  const magnusLimit = axisMagnus?.limitOrSanction ?? 1500000;
  const magnusUtil = ((magnusBal / magnusLimit) * 100).toFixed(1);

  const emeraldeBal = iciciEmeralde?.balance ?? 41800;
  const emeraldeLimit = iciciEmeralde?.limitOrSanction ?? 800000;
  const emeraldeUtil = ((emeraldeBal / emeraldeLimit) * 100).toFixed(1);

  const licPrincipal = licMortgage?.balance ?? 5240000;
  const licEmi = licMortgage?.emiAmount ?? 54200;

  // Compute SVG polyline points & area path from series
  const svgPoints = series.points.map((p) => `${p.x},${p.y}`).join(' ');
  const svgArea = `M ${series.points.map((p) => `${p.x} ${p.y}`).join(' L ')} L 760 210 L 0 210 Z`;

  return (
    <div className="flex flex-col w-full pb-10">
      {/* Top Command Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 py-2 mb-4">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-surface-container-high text-on-surface font-mono text-[11px] font-semibold tracking-[0.12em]">
            SYSTEM RECONCILED (FY 2024-25)
          </span>
          <span className="text-on-surface-variant font-mono text-[10px] tracking-wider">
            LEDGER REV: 0x9AF8
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-on-surface-variant">
            <kbd className="px-1.5 py-0.5 bg-surface-container rounded-sm text-primary font-semibold">
              ⌘
            </kbd>
            <kbd className="px-1.5 py-0.5 bg-surface-container rounded-sm text-primary font-semibold">
              K
            </kbd>
            <span>QUICK ENTRY</span>
          </div>
          <span className="text-outline-variant">•</span>
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-on-surface-variant">
            <kbd className="px-1.5 py-0.5 bg-surface-container rounded-sm text-primary font-semibold">
              P
            </kbd>
            <span>MASK PRIVACY</span>
          </div>
        </div>
      </div>

      {/* Hero Wealth & Net Worth Monolith Card */}
      <section className="relative bg-surface-container-lowest rounded-sm border border-outline-variant/25 p-6 md:p-10 mb-6 shadow-xl overflow-hidden">
        <div className="relative flex flex-col gap-6">
          {/* Header Meta & Privacy Switch */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="px-2 py-0.5 rounded-sm bg-surface-container-highest text-primary font-mono text-[11px] font-semibold tracking-[0.12em]">
                VALUATION ENGINE
              </span>
              <span className="font-mono text-[10px] tracking-[0.06em] text-on-surface-variant">
                SYNCHRONIZED: TODAY 08:30 IST
              </span>
            </div>

            <button
              type="button"
              onClick={toggleMask}
              className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-primary transition-colors font-mono text-[11px] font-semibold tracking-[0.1em] cursor-pointer"
            >
              {isMasked ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{isMasked ? 'UNMASK VALUES' : 'PRIVACY MASK'}</span>
            </button>
          </div>

          {/* Main Net Worth Balance Display */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7 flex flex-col gap-1">
              <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant">
                CONSOLIDATED NET WORTH
              </span>
              <div className="flex items-baseline gap-4 flex-wrap">
                <h1 className="font-mono text-4xl sm:text-5xl xl:text-[56px] leading-tight text-primary tracking-tight tabular-nums font-bold">
                  {maskValue(formatINR(netWorth), isMasked)}
                </h1>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-surface-container-high text-primary font-mono text-sm">
                  <TrendingUp className="w-4 h-4" />
                  <span className="tabular-nums font-semibold">
                    {isMasked ? '₹ ••••••' : '+₹ 2,45,000'}
                  </span>
                  <span className="text-on-surface-variant text-[10px]">(+1.68% MTD)</span>
                </div>
              </div>
              <p className="text-[13px] text-on-surface-variant mt-1">
                Solvency Ratio:{' '}
                <span className="text-primary font-mono text-sm font-medium">
                  {(grossAssets / Math.max(1, totalLiabilities)).toFixed(2)}x
                </span>{' '}
                • Sovereign Liquidity Buffer:{' '}
                <span className="text-primary font-mono text-sm font-medium">9.5 Months</span>
              </p>
            </div>

            {/* Macro Breakdown Summary Metric Boxes */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-surface-container-low p-4 rounded-sm border border-outline-variant/20 flex flex-col gap-1">
                <div className="flex items-center justify-between text-on-surface-variant font-mono text-[11px] font-semibold tracking-[0.1em]">
                  <span>TOTAL ASSETS</span>
                  <Wallet className="w-4 h-4" />
                </div>
                <div className="font-mono text-2xl xl:text-[28px] text-primary tabular-nums font-semibold mt-1">
                  {maskValue(formatINR(grossAssets), isMasked)}
                </div>
                <div className="text-on-surface-variant font-mono text-[10px] pt-1">
                  Allocated across 3 classes
                </div>
              </div>

              <div className="bg-surface-container-low p-4 rounded-sm border border-outline-variant/20 flex flex-col gap-1">
                <div className="flex items-center justify-between text-on-surface-variant font-mono text-[11px] font-semibold tracking-[0.1em]">
                  <span>TOTAL LIABILITIES</span>
                  <GitBranch className="w-4 h-4" />
                </div>
                <div className="font-mono text-2xl xl:text-[28px] text-primary tabular-nums font-semibold mt-1">
                  {maskValue(formatINR(totalLiabilities), isMasked)}
                </div>
                <div className="text-on-surface-variant font-mono text-[10px] pt-1">
                  Weighted DBR: 17.8%
                </div>
              </div>
            </div>
          </div>

          {/* Granular Sub-Ledger Asset / Liability Segregation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
            <div className="bg-surface-container p-4 rounded-sm flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-primary">
                  ASSET STRATIFICATION
                </span>
                <span className="font-mono text-[10px] text-on-surface-variant">100% IN</span>
              </div>
              <div className="w-full h-1.5 bg-surface-container-highest rounded-sm overflow-hidden flex">
                <div className="h-full bg-primary" style={{ width: '8.6%' }} />
                <div className="h-full bg-on-surface-variant" style={{ width: '44.8%' }} />
                <div className="h-full bg-surface-bright" style={{ width: '46.6%' }} />
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div>
                  <p className="font-mono text-[10px] text-on-surface-variant">LIQUID SAVINGS</p>
                  <p className="font-mono text-sm text-primary tabular-nums font-medium">
                    {maskValue('₹ 18,40,000', isMasked)}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] text-on-surface-variant">
                    MUTUAL FUNDS &amp; EQ
                  </p>
                  <p className="font-mono text-sm text-primary tabular-nums font-medium">
                    {maskValue('₹ 96,10,000', isMasked)}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] text-on-surface-variant">REAL ESTATE</p>
                  <p className="font-mono text-sm text-primary tabular-nums font-medium">
                    {maskValue('₹ 1,00,00,000', isMasked)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-surface-container p-4 rounded-sm flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-primary">
                  DEBT STRUCTURE
                </span>
                <span className="font-mono text-[10px] text-on-surface-variant">LOW RISK</span>
              </div>
              <div className="w-full h-1.5 bg-surface-container-highest rounded-sm overflow-hidden flex">
                <div className="h-full bg-primary" style={{ width: '2.8%' }} />
                <div className="h-full bg-on-surface-variant" style={{ width: '79.1%' }} />
                <div className="h-full bg-surface-bright" style={{ width: '18.1%' }} />
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div>
                  <p className="font-mono text-[10px] text-on-surface-variant">CREDIT CARDS</p>
                  <p className="font-mono text-sm text-primary tabular-nums font-medium">
                    {maskValue(formatINR(magnusBal + emeraldeBal), isMasked)}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] text-on-surface-variant">HOME LOAN (LIC)</p>
                  <p className="font-mono text-sm text-primary tabular-nums font-medium">
                    {maskValue(formatINR(licPrincipal), isMasked)}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] text-on-surface-variant">AUTO + PERSONAL</p>
                  <p className="font-mono text-sm text-primary tabular-nums font-medium">
                    {maskValue('₹ 12,00,000', isMasked)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Operational Action Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <button
          type="button"
          onClick={() => navigateTo('double-entry-ledger')}
          className="group flex items-center justify-between p-4 bg-primary text-on-primary rounded-sm hover:bg-secondary transition-all shadow-md cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <PlusCircle className="w-5 h-5 shrink-0" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.12em]">
              POST JOURNAL
            </span>
          </div>
          <span className="font-mono text-[10px] opacity-70 group-hover:translate-x-0.5 transition-transform">
            ⌘J
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('import-statements')}
          className="flex items-center justify-between p-4 bg-surface-container hover:bg-surface-container-high text-on-surface rounded-sm border border-outline-variant/20 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Upload className="w-5 h-5 text-primary shrink-0" />
            <div className="flex flex-col text-left">
              <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-primary">
                IMPORT STATEMENTS
              </span>
              <span className="font-mono text-[10px] text-on-surface-variant">
                HDFC, Axis, ICICI CSV
              </span>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-on-surface-variant shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => {
            if (magnusBal > 0) {
              payCreditCard('AXIS-1092', 'AXIS-4829');
            } else {
              navigateTo('accounts-and-loans');
            }
          }}
          className="flex items-center justify-between p-4 bg-surface-container hover:bg-surface-container-high text-on-surface rounded-sm border border-outline-variant/20 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <CreditCard className="w-5 h-5 text-primary shrink-0" />
            <div className="flex flex-col text-left">
              <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-primary">
                PAY CC DUE
              </span>
              <span className="font-mono text-[10px] text-on-surface-variant tabular-nums">
                {magnusBal > 0
                  ? `${maskValue(formatINR(magnusBal), isMasked)} • DUE IN 6D`
                  : 'ALL CARDS SETTLED'}
              </span>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-on-surface-variant shrink-0" />
        </button>

        <button
          type="button"
          onClick={openEmiCalendar}
          className="flex items-center justify-between p-4 bg-surface-container hover:bg-surface-container-high text-on-surface rounded-sm border border-outline-variant/20 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <CalendarDays className="w-5 h-5 text-primary shrink-0" />
            <div className="flex flex-col text-left">
              <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-primary">
                EMI CALENDAR
              </span>
              <span className="font-mono text-[10px] text-on-surface-variant tabular-nums">
                {maskValue(formatINR(licEmi), isMasked)} due 10th Nov
              </span>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-on-surface-variant shrink-0" />
        </button>
      </div>

      {/* Bento Section: Trajectory Chart + Monthly Cash Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        {/* Net Worth Trajectory Chart */}
        <div className="lg:col-span-8 bg-surface-container-lowest p-6 rounded-sm border border-outline-variant/25 flex flex-col justify-between shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-primary">
                  NET WORTH ARCHITECTURE
                </span>
                <span className="font-mono text-[10px] text-on-surface-variant">
                  ({series.label})
                </span>
              </div>
              <p className="text-[13px] text-on-surface-variant mt-0.5">{series.subtitle}</p>
            </div>

            <div className="flex items-center gap-1 bg-surface-container p-1 rounded-sm font-mono text-[11px] font-semibold self-start">
              {(['1Y', '3Y', 'MAX'] as const).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => {
                    setTimeframe(tf);
                    setHoveredPointIdx(null);
                  }}
                  className={`px-2.5 py-1 rounded-sm transition-colors cursor-pointer ${
                    timeframe === tf
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive SVG Chart */}
          <div className="relative w-full h-64 my-2 flex items-end">
            <svg
              className="w-full h-full overflow-visible text-primary"
              viewBox="0 0 760 220"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="monochromeFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0.20" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
              </defs>

              <line
                stroke="var(--ml-outline-variant)"
                strokeOpacity="0.45"
                strokeDasharray="2 4"
                strokeWidth="1"
                x1="0"
                x2="760"
                y1="30"
                y2="30"
              />
              <line
                stroke="var(--ml-outline-variant)"
                strokeOpacity="0.45"
                strokeDasharray="2 4"
                strokeWidth="1"
                x1="0"
                x2="760"
                y1="90"
                y2="90"
              />
              <line
                stroke="var(--ml-outline-variant)"
                strokeOpacity="0.45"
                strokeDasharray="2 4"
                strokeWidth="1"
                x1="0"
                x2="760"
                y1="150"
                y2="150"
              />
              <line
                stroke="var(--ml-outline-variant)"
                strokeOpacity="0.6"
                strokeWidth="1"
                x1="0"
                x2="760"
                y1="210"
                y2="210"
              />

              <path d={svgArea} fill="url(#monochromeFill)" />
              <polyline
                fill="none"
                points={svgPoints}
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.2"
              />

              {series.points.map((pt, idx) => {
                const isSelected =
                  hoveredPointIdx === idx ||
                  (hoveredPointIdx === null && idx === series.points.length - 1);
                return (
                  <g
                    key={pt.label}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredPointIdx(idx)}
                    onMouseLeave={() => setHoveredPointIdx(null)}
                    onClick={() => setHoveredPointIdx(idx)}
                  >
                    <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? '5' : '3.5'}
                      fill={isSelected ? 'currentColor' : 'var(--ml-background)'}
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Current / Hovered Point Readout */}
            <div className="absolute right-0 top-2 flex flex-col items-end pointer-events-none">
              <span className="font-mono text-sm text-primary font-semibold tabular-nums">
                {maskValue(
                  formatINR(
                    activePoint.label.includes('NOW') || activePoint.label === 'NOV 24'
                      ? netWorth
                      : activePoint.val
                  ),
                  isMasked
                )}
              </span>
              <span className="font-mono text-[10px] text-on-surface-variant">
                {hoveredPointIdx !== null
                  ? `${activePoint.label} VALUATION`
                  : series.peakLabel}
              </span>
            </div>
          </div>

          <div className="flex justify-between items-center text-on-surface-variant font-mono text-[10px] pt-2 border-t border-outline-variant/30">
            {series.months.map((m, idx) => (
              <span
                key={m}
                className={
                  idx === series.months.length - 1 ? 'text-primary font-semibold' : ''
                }
              >
                {m}
              </span>
            ))}
          </div>
        </div>

        {/* Monthly Cash Flow Ratio Module */}
        <div className="lg:col-span-4 bg-surface-container-lowest p-6 rounded-sm border border-outline-variant/25 flex flex-col justify-between shadow-xl">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-primary">
              MONTHLY CASH FLOW
            </span>
            <span className="font-mono text-[10px] text-on-surface-variant">
              RUNNING CYCLE: 01–30 NOV
            </span>
          </div>

          <div className="flex flex-col gap-4 my-5">
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-baseline text-[13px]">
                <span className="text-primary font-medium flex items-center gap-1">
                  <ArrowDown className="w-3.5 h-3.5" />
                  <span>INFLOW</span>
                </span>
                <span className="font-mono text-sm text-primary tabular-nums font-semibold">
                  {maskValue('₹ 3,85,000', isMasked)}
                </span>
              </div>
              <div className="w-full h-3 bg-surface-container rounded-sm overflow-hidden">
                <div className="h-full bg-primary rounded-sm w-full" />
              </div>
              <span className="font-mono text-[10px] text-on-surface-variant">
                Salary + Consulting Retainer Credits
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-baseline text-[13px]">
                <span className="text-on-surface-variant font-medium flex items-center gap-1">
                  <ArrowUp className="w-3.5 h-3.5" />
                  <span>OUTFLOW</span>
                </span>
                <span className="font-mono text-sm text-on-surface tabular-nums font-semibold">
                  {maskValue('₹ 1,92,400', isMasked)}
                </span>
              </div>
              <div className="w-full h-3 bg-surface-container rounded-sm overflow-hidden">
                <div className="h-full bg-on-surface-variant rounded-sm w-[49.97%]" />
              </div>
              <span className="font-mono text-[10px] text-on-surface-variant">
                EMIs + CC Settled + Living Expenses
              </span>
            </div>
          </div>

          <div className="p-4 bg-surface-container rounded-sm flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-mono text-[10px] tracking-[0.1em] text-on-surface-variant">
                NET FREE CASH FLOW
              </span>
              <span className="font-mono text-2xl text-primary tabular-nums font-semibold mt-0.5">
                {isMasked ? '₹ ••••••' : '+₹ 1,92,600'}
              </span>
            </div>
            <span className="px-2 py-1 rounded-sm bg-surface-container-high text-primary font-mono text-[10px] font-semibold tracking-[0.06em]">
              50.0% SAVINGS RATE
            </span>
          </div>
        </div>
      </div>

      {/* Sovereign Obligations (CRED-Inspired Cards) */}
      <div className="flex flex-col gap-3 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-primary">
              SOVEREIGN OBLIGATIONS
            </span>
            <span className="font-mono text-[10px] text-on-surface-variant">
              • ACTIVE LINES OF CREDIT
            </span>
          </div>
          <a
            href="#accounts-and-loans"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('accounts-and-loans');
            }}
            className="font-mono text-[11px] font-semibold tracking-[0.1em] text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1"
          >
            <span>VIEW ALL ACCOUNTS</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Axis Magnus */}
          <div className="bg-surface-container-lowest hover:bg-surface-container-low transition-all p-5 rounded-sm border border-outline-variant/25 flex flex-col justify-between shadow-xl min-h-[210px]">
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between">
                <div className="flex flex-col">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-primary">
                    AXIS MAGNUS BURGUNDY
                  </span>
                  <span className="font-mono text-[10px] text-on-surface-variant">
                    **** 1092
                  </span>
                </div>
                <span className="px-1.5 py-0.5 rounded-sm bg-surface-container-high text-primary font-mono text-[10px]">
                  {magnusBal > 0 ? 'DUE IN 6D' : 'SETTLED'}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-[10px] text-on-surface-variant">
                  TOTAL OUTSTANDING DUE
                </span>
                <div className="font-mono text-3xl text-primary tabular-nums font-semibold">
                  {maskValue(formatINR(magnusBal), isMasked)}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-4">
              <div className="flex flex-col gap-1">
                <div className="flex justify-between font-mono text-[10px] text-on-surface-variant">
                  <span>{magnusUtil}% UTILIZED</span>
                  <span className="tabular-nums">
                    {maskValue(`${formatINR(magnusLimit)} LIMIT`, isMasked)}
                  </span>
                </div>
                <div className="w-full h-1 bg-surface-container rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${Math.min(100, Number(magnusUtil))}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={magnusBal <= 0}
                onClick={() => payCreditCard('AXIS-1092', 'AXIS-4829')}
                className="w-full py-2 px-3 bg-primary text-on-primary hover:bg-secondary disabled:opacity-50 rounded-sm font-mono text-[10px] font-semibold tracking-[0.1em] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>
                  {magnusBal > 0
                    ? `PAY ${maskValue(formatINR(magnusBal), isMasked)} VIA AXIS SAVINGS`
                    : 'STATEMENT SETTLED'}
                </span>
                {magnusBal > 0 && <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* ICICI Emeralde */}
          <div className="bg-surface-container-lowest hover:bg-surface-container-low transition-all p-5 rounded-sm border border-outline-variant/25 flex flex-col justify-between shadow-xl min-h-[210px]">
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between">
                <div className="flex flex-col">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-primary">
                    ICICI EMERALDE PRIVATE
                  </span>
                  <span className="font-mono text-[10px] text-on-surface-variant">
                    **** 9014
                  </span>
                </div>
                <span className="px-1.5 py-0.5 rounded-sm bg-surface-container text-on-surface-variant font-mono text-[10px]">
                  DUE IN 14D
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-[10px] text-on-surface-variant">
                  CURRENT CYCLE SPENT
                </span>
                <div className="font-mono text-3xl text-primary tabular-nums font-semibold">
                  {maskValue(formatINR(emeraldeBal), isMasked)}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-4">
              <div className="flex flex-col gap-1">
                <div className="flex justify-between font-mono text-[10px] text-on-surface-variant">
                  <span>{emeraldeUtil}% UTILIZED</span>
                  <span className="tabular-nums">
                    {maskValue(`${formatINR(emeraldeLimit)} LIMIT`, isMasked)}
                  </span>
                </div>
                <div className="w-full h-1 bg-surface-container rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${Math.min(100, Number(emeraldeUtil))}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigateTo('accounts-and-loans')}
                className="w-full py-2 px-3 bg-surface-container hover:bg-surface-container-high text-primary rounded-sm font-mono text-[10px] font-semibold tracking-[0.1em] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>AUTOPAY ACTIVE (05 DEC)</span>
                <CheckCircle2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* LIC Housing Home Loan */}
          <div className="bg-surface-container-lowest hover:bg-surface-container-low transition-all p-5 rounded-sm border border-outline-variant/25 flex flex-col justify-between shadow-xl min-h-[210px]">
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between">
                <div className="flex flex-col">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-primary">
                    LIC HOUSING MORTGAGE
                  </span>
                  <span className="font-mono text-[10px] text-on-surface-variant">
                    LOAN #9910482
                  </span>
                </div>
                <span className="px-1.5 py-0.5 rounded-sm bg-surface-container text-on-surface-variant font-mono text-[10px]">
                  EMI 10TH MONTHLY
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-[10px] text-on-surface-variant">
                  PRINCIPAL OUTSTANDING
                </span>
                <div className="font-mono text-3xl text-primary tabular-nums font-semibold">
                  {maskValue(formatINR(licPrincipal), isMasked)}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-4">
              <div className="p-2.5 bg-surface-container rounded-sm flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="font-mono text-[10px] text-on-surface-variant">
                    NEXT EMI AMOUNT
                  </span>
                  <span className="font-mono text-sm text-primary tabular-nums font-medium">
                    {maskValue(formatINR(licEmi), isMasked)}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-on-surface-variant">
                  8.45% ROI (REPO)
                </span>
              </div>

              <button
                type="button"
                onClick={openPrepaymentModal}
                className="w-full py-2 px-3 bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-primary rounded-sm font-mono text-[10px] font-semibold tracking-[0.1em] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>PREPAYMENT CALCULATOR</span>
                <Calculator className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Double-Entry Ledger Journal Table */}
      <div className="bg-surface-container-lowest rounded-sm border border-outline-variant/25 shadow-xl overflow-hidden">
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-container-low border-b border-outline-variant/20">
          <div className="flex items-center gap-3">
            <ReceiptText className="w-5 h-5 text-primary shrink-0" />
            <div className="flex flex-col">
              <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-primary">
                RECENT GENERAL JOURNAL POSTINGS
              </span>
              <span className="font-mono text-[10px] text-on-surface-variant">
                Strict double-entry balancing verified
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-[10px] text-on-surface-variant hidden md:inline">
              FILTER: ALL ACCOUNTS
            </span>
            <a
              href="#double-entry-ledger"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('double-entry-ledger');
              }}
              className="px-3 py-1.5 rounded-sm bg-surface-container hover:bg-surface-container-high text-primary font-mono text-[11px] font-semibold tracking-[0.1em] transition-colors"
            >
              EXPORT AUDIT LEDGER
            </a>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low/70 text-on-surface-variant font-mono text-[11px] font-semibold tracking-[0.1em]">
                <th className="py-3 px-4">DATE / REF</th>
                <th className="py-3 px-4">DESCRIPTION</th>
                <th className="py-3 px-4">DEBIT (DR.) ACCOUNT</th>
                <th className="py-3 px-4">CREDIT (CR.) ACCOUNT</th>
                <th className="py-3 px-4 text-right">AMOUNT</th>
                <th className="py-3 px-4 text-center">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/15 text-[13px]">
              {paginatedRows.map((entry) => {
                const totalAmount = entry.debitLegs.reduce((s, l) => s + l.amount, 0);
                const drLabel =
                  entry.debitLegs.length > 1
                    ? `${entry.debitLegs[0].account} +${entry.debitLegs.length - 1}`
                    : entry.debitLegs[0]?.account;
                const crLabel = entry.creditLegs[0]?.account;

                return (
                  <tr
                    key={entry.id}
                    onClick={() => navigateTo('double-entry-ledger')}
                    className="hover:bg-surface-container-high/40 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4 font-mono text-on-surface-variant text-[11px] whitespace-nowrap">
                      <span className="text-primary font-medium block">
                        {entry.displayDate.toUpperCase()}
                      </span>
                      <span>#{entry.auditRef}</span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-primary">
                      {entry.narrative}
                      <span className="block text-on-surface-variant font-mono text-[10px] font-normal mt-0.5">
                        {entry.counterpartySub}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono text-xs text-primary bg-surface-container px-2 py-0.5 rounded-sm whitespace-nowrap">
                        {drLabel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono text-xs text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-sm whitespace-nowrap">
                        {crLabel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-sm text-primary tabular-nums font-semibold whitespace-nowrap">
                      {maskValue(formatINR(totalAmount, true), isMasked)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-2 py-0.5 rounded-sm bg-surface-container text-primary font-mono text-[10px]">
                        [{entry.status}]
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="p-4 bg-surface-container-low border-t border-outline-variant/20 flex flex-col sm:flex-row items-center justify-between text-on-surface-variant font-mono text-[10px] gap-3">
          <div className="flex items-center gap-3">
            <span>
              SHOWING {paginatedRows.length} OF {journalEntries.length} VOUCHERS
            </span>
            <span className="text-outline-variant">•</span>
            <span>ZERO DISCREPANCY DETECTED</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 bg-surface-container rounded-sm text-on-surface hover:text-primary disabled:opacity-40 transition-colors cursor-pointer"
            >
              PREV
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`px-2.5 py-1 rounded-sm font-semibold cursor-pointer ${
                  page === p
                    ? 'bg-surface-container-high text-primary'
                    : 'bg-surface-container text-on-surface hover:text-primary'
                }`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 bg-surface-container rounded-sm text-on-surface hover:text-primary disabled:opacity-40 transition-colors cursor-pointer"
            >
              NEXT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
