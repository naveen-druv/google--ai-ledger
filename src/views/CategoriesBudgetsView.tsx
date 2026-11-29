import React, { useMemo, useState } from 'react';
import {
  Activity,
  Car,
  HeartPulse,
  Home,
  Landmark,
  Laptop,
  List,
  Lock,
  PiggyBank,
  Plane,
  Plus,
  ShoppingCart,
  Shield,
  TrendingUp,
  Utensils,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { useLedger } from '../context/LedgerContext';
import { BudgetCategory, CoaTab } from '../types/ledger';
import { formatINR, maskValue } from '../utils/formatters';

const GLYPH_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  shopping_cart: ShoppingCart,
  restaurant: Utensils,
  bolt: Zap,
  real_estate_agent: Home,
  directions_car: Car,
  flight_takeoff: Plane,
  devices: Laptop,
  trending_up: TrendingUp,
  savings: PiggyBank,
  work: Landmark,
  sync_alt: Activity,
  medical_services: HeartPulse,
  shield: Shield,
};

export const CategoriesBudgetsView: React.FC = () => {
  const { budgetCategories, coaRegistry, addBudgetCategory, isMasked, showToast } =
    useLedger();

  const [activeTab, setActiveTab] = useState<CoaTab>('expenses');
  const [modalOpen, setModalOpen] = useState(false);

  // Modal Form state
  const [catName, setCatName] = useState('Executive Health Checkups');
  const [parentGroup, setParentGroup] = useState<BudgetCategory['groupId']>('group-01');
  const [accountingSide, setAccountingSide] = useState<'debit' | 'credit'>('debit');
  const [monthlyCap, setMonthlyCap] = useState('15000');
  const [thresholdPct, setThresholdPct] = useState(80);
  const [taxTag, setTaxTag] = useState('Section 80D (Health Insurance)');
  const [selectedGlyph, setSelectedGlyph] = useState('medical_services');

  const { totalExpenseBudget, totalExpenseSpent, remainingCushion, dailyRunRate } =
    useMemo(() => {
      const expenseCats = budgetCategories.filter((c) => c.tab === 'expenses');
      const cap = expenseCats.reduce((s, c) => s + c.monthlyCap, 0);
      const spent = expenseCats.reduce((s, c) => s + c.spent, 0);
      const cushion = Math.max(0, cap - spent);
      return {
        totalExpenseBudget: cap,
        totalExpenseSpent: spent,
        remainingCushion: cushion,
        dailyRunRate: Math.round(spent / 21),
      };
    }, [budgetCategories]);

  const tabCounts = useMemo(() => {
    const counts: Record<CoaTab, number> = {
      expenses: 0,
      income: 0,
      assets: 0,
      liabilities: 0,
      transfers: 0,
    };
    budgetCategories.forEach((c) => {
      counts[c.tab] += 1;
    });
    return counts;
  }, [budgetCategories]);

  const visibleGroups = useMemo(() => {
    const filtered = budgetCategories.filter((c) => c.tab === activeTab);
    const map = new Map<string, { title: string; items: BudgetCategory[] }>();
    filtered.forEach((cat) => {
      const existing = map.get(cat.groupId);
      if (existing) {
        existing.items.push(cat);
      } else {
        map.set(cat.groupId, { title: cat.groupTitle, items: [cat] });
      }
    });
    return Array.from(map.entries());
  }, [activeTab, budgetCategories]);

  const visibleCoaRows = useMemo(() => {
    const rows = coaRegistry.filter((r) => r.tab === activeTab);
    return rows.length > 0 ? rows : coaRegistry;
  }, [activeTab, coaRegistry]);

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    addBudgetCategory({
      name: catName,
      groupId: parentGroup,
      accountingSide,
      monthlyCap: parseFloat(monthlyCap) || 15000,
      taxProvision: taxTag,
      glyph: selectedGlyph,
    });
    setModalOpen(false);
  };

  const spentPct =
    totalExpenseBudget > 0
      ? ((totalExpenseSpent / totalExpenseBudget) * 100).toFixed(1)
      : '0.0';
  const cushionPct =
    totalExpenseBudget > 0
      ? ((remainingCushion / totalExpenseBudget) * 100).toFixed(1)
      : '0.0';

  return (
    <div className="flex flex-col w-full pb-12">
      {/* Top Command & Aggregation Strip */}
      <section className="w-full flex flex-col gap-6 mb-8">
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant uppercase">
              <span>Double-Entry Financial Governance</span>
              <span>•</span>
              <span>FY 2024-25 / Q4</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-primary tracking-tight">
              Chart of Accounts &amp; Category Budgets
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                showToast('INDIAN COA SCHEMA SYNCHRONIZED (IND-AS COMPLIANT)')
              }
              className="px-4 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface rounded-sm border border-outline-variant/25 font-mono text-[11px] font-semibold tracking-[0.08em] transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Landmark className="w-4 h-4 text-on-surface-variant" />
              <span>IMPORT STANDARD INDIAN COA</span>
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="px-4 py-2 bg-primary hover:bg-secondary text-on-primary rounded-sm font-mono text-[11px] font-semibold tracking-[0.08em] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>NEW CATEGORY / SUB-ACCOUNT</span>
            </button>
          </div>
        </div>

        {/* 4 Key Metrics Bento */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface-container-low p-5 rounded-sm border border-outline-variant/25 flex flex-col justify-between">
            <div className="flex items-center justify-between text-on-surface-variant mb-3">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider">
                Total Monthly Budget
              </span>
              <Wallet className="w-4 h-4" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-2xl sm:text-3xl font-semibold text-primary tabular-nums tracking-tight">
                {maskValue(formatINR(totalExpenseBudget), isMasked)}
              </span>
              <span className="font-mono text-[10px] text-on-surface-variant">
                {budgetCategories.length} Active Heads
              </span>
            </div>
            <div className="w-full bg-surface-container-highest h-1 mt-4 rounded-sm overflow-hidden">
              <div className="bg-primary h-full w-full" />
            </div>
          </div>

          <div className="bg-surface-container-low p-5 rounded-sm border border-outline-variant/25 flex flex-col justify-between">
            <div className="flex items-center justify-between text-on-surface-variant mb-3">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider">
                Spent So Far
              </span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 bg-surface-container-high rounded-sm text-primary tabular-nums">
                {spentPct}% ELAPSED
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-2xl sm:text-3xl font-semibold text-primary tabular-nums tracking-tight">
                {maskValue(formatINR(totalExpenseSpent), isMasked)}
              </span>
              <span className="font-mono text-[10px] text-on-surface-variant tabular-nums">
                Day 21 of 31
              </span>
            </div>
            <div className="w-full bg-surface-container-highest h-1 mt-4 rounded-sm overflow-hidden">
              <div
                className="bg-primary h-full"
                style={{ width: `${Math.min(100, Number(spentPct))}%` }}
              />
            </div>
          </div>

          <div className="bg-surface-container-low p-5 rounded-sm border border-outline-variant/25 flex flex-col justify-between">
            <div className="flex items-center justify-between text-on-surface-variant mb-3">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider">
                Remaining Cushion
              </span>
              <Lock className="w-4 h-4" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-2xl sm:text-3xl font-semibold text-primary tabular-nums tracking-tight">
                {maskValue(formatINR(remainingCushion), isMasked)}
              </span>
              <span className="font-mono text-[10px] text-on-surface-variant tabular-nums">
                {cushionPct}% UNSPENT
              </span>
            </div>
            <div className="w-full bg-surface-container-highest h-1 mt-4 rounded-sm overflow-hidden">
              <div
                className="bg-on-surface-variant h-full"
                style={{ width: `${Math.min(100, Number(cushionPct))}%` }}
              />
            </div>
          </div>

          <div className="bg-surface-container-low p-5 rounded-sm border border-outline-variant/25 flex flex-col justify-between">
            <div className="flex items-center justify-between text-on-surface-variant mb-3">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider">
                Daily Run-Rate
              </span>
              <span className="font-mono text-[11px] text-primary tabular-nums">
                {maskValue(`${formatINR(dailyRunRate)}/d`, isMasked)}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <svg className="w-24 h-8 text-primary overflow-visible" fill="none" viewBox="0 0 100 30">
                <polyline
                  points="0,22 15,20 30,25 45,14 60,18 75,9 90,13 100,5"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
                <circle cx="100" cy="5" fill="currentColor" r="2.5" />
              </svg>
              <div className="flex flex-col">
                <span className="font-mono text-[10px] text-on-surface-variant uppercase">
                  Pace Index
                </span>
                <span className="font-mono text-[11px] font-semibold text-primary">
                  DISCIPLINED
                </span>
              </div>
            </div>
            <div className="w-full flex justify-between items-center text-on-surface-variant font-mono text-[10px] mt-4">
              <span>Target: &lt;₹7,100/d</span>
              <span className="text-primary">OPTIMAL</span>
            </div>
          </div>
        </div>
      </section>

      {/* Segmented Ledger Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6">
        {(
          [
            { id: 'expenses', label: `EXPENSES (${tabCounts.expenses})` },
            { id: 'income', label: `INCOME (${tabCounts.income})` },
            { id: 'assets', label: `ASSETS & INVESTMENTS (${tabCounts.assets})` },
            { id: 'liabilities', label: `LIABILITIES & LOANS (${tabCounts.liabilities})` },
            { id: 'transfers', label: `TRANSFERS / EQUITY (${tabCounts.transfers})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-sm font-mono text-[11px] font-semibold tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grouped Budget Cards */}
      <div className="flex flex-col gap-10">
        {visibleGroups.map(([groupId, group], idx) => {
          const groupAlloc = group.items.reduce((s, i) => s + i.monthlyCap, 0);
          const groupSpent = group.items.reduce((s, i) => s + i.spent, 0);
          const groupPct = groupAlloc > 0 ? ((groupSpent / groupAlloc) * 100).toFixed(1) : '0.0';

          return (
            <div key={groupId} className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1 border-b border-outline-variant/25">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[11px] font-semibold text-on-surface-variant">
                    0{idx + 1}.
                  </span>
                  <h2 className="font-display text-xl font-semibold text-primary uppercase tracking-tight">
                    {group.title}
                  </h2>
                </div>
                <div className="flex items-center gap-4 text-on-surface-variant font-mono text-[11px]">
                  <span>ALLOCATION: {maskValue(formatINR(groupAlloc), isMasked)}</span>
                  <span className="text-primary tabular-nums font-semibold">
                    UTILIZED: {maskValue(formatINR(groupSpent), isMasked)} ({groupPct}%)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {group.items.map((item) => {
                  const Icon = GLYPH_MAP[item.glyph] || ShoppingCart;
                  const pct =
                    item.monthlyCap > 0
                      ? Math.min(100, Math.round((item.spent / item.monthlyCap) * 100))
                      : 0;

                  return (
                    <div
                      key={item.id}
                      className="bg-surface-container-low rounded-sm border border-outline-variant/25 flex flex-col justify-between hover:bg-surface-container transition-all overflow-hidden"
                    >
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-sm bg-surface-container-high flex items-center justify-center text-primary shrink-0">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div>
                              <h3 className="font-display text-lg font-semibold text-primary tracking-tight">
                                {item.name}
                              </h3>
                              <span className="font-mono text-[10px] text-on-surface-variant uppercase">
                                COA: {item.coaCode}
                              </span>
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 font-mono text-[10px] rounded-sm shrink-0 ${
                              item.warningThreshold
                                ? 'bg-primary text-on-primary font-semibold'
                                : 'bg-surface-container-high text-primary'
                            }`}
                          >
                            [{item.statusBadge}]
                          </span>
                        </div>

                        <div className="mt-6 mb-2">
                          <div className="flex items-baseline justify-between">
                            <span className="font-mono text-2xl sm:text-3xl font-semibold text-primary tabular-nums">
                              {maskValue(formatINR(item.spent), isMasked)}
                            </span>
                            <span className="font-mono text-xs text-on-surface-variant tabular-nums">
                              / {maskValue(formatINR(item.monthlyCap), isMasked)}
                            </span>
                          </div>
                          <div className="w-full bg-surface-container-highest h-1.5 mt-2 rounded-sm overflow-hidden">
                            <div
                              className="bg-primary h-full transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="bg-surface-container/60 border-t border-outline-variant/20 px-5 py-3 flex flex-col gap-1 font-mono text-[10px] text-on-surface-variant">
                        <div className="flex justify-between items-center gap-2">
                          <span>{item.metaLeftLabel}</span>
                          <span className="text-primary truncate">{item.metaLeftValue}</span>
                        </div>
                        {item.metaRightLabel && item.metaRightValue && (
                          <div className="flex justify-between items-center gap-2">
                            <span>{item.metaRightLabel}</span>
                            <span className="text-primary tabular-nums">
                              {isMasked && item.metaRightValue.includes('₹')
                                ? '₹ ••••••'
                                : item.metaRightValue}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Chart of Accounts Registry Table */}
      <section className="mt-10 bg-surface-container-low rounded-sm border border-outline-variant/25 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 gap-2">
          <div className="flex items-center gap-2.5">
            <List className="w-5 h-5 text-primary" />
            <h3 className="font-display text-lg font-semibold text-primary tracking-tight">
              Indian Standard COA Registry &amp; Ledger Rules
            </h3>
          </div>
          <div className="flex items-center gap-4 text-on-surface-variant font-mono text-[10px]">
            <span>ACCOUNT COUNT: {coaRegistry.length} ACTIVE</span>
            <span className="text-primary">GAAP / IND-AS COMPLIANT</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px] min-w-[700px]">
            <thead>
              <tr className="bg-surface-container text-on-surface-variant font-mono text-[10px] font-semibold uppercase tracking-wider">
                <th className="py-2.5 px-4">Code</th>
                <th className="py-2.5 px-4">Account / Category Name</th>
                <th className="py-2.5 px-4">Type</th>
                <th className="py-2.5 px-4">Tax Regime</th>
                <th className="py-2.5 px-4 text-right">Monthly Cap</th>
                <th className="py-2.5 px-4 text-right">Actual Spent</th>
                <th className="py-2.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/15">
              {visibleCoaRows.map((row) => (
                <tr key={row.code} className="hover:bg-surface-container transition-colors">
                  <td className="py-3 px-4 font-mono text-xs text-on-surface-variant tabular-nums">
                    {row.code}
                  </td>
                  <td className="py-3 px-4 font-medium text-primary">{row.name}</td>
                  <td className="py-3 px-4 font-mono text-xs text-on-surface-variant">
                    {row.type}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-on-surface-variant">
                    {row.taxRegime}
                  </td>
                  <td className="py-3 px-4 font-mono text-sm text-right tabular-nums text-on-surface">
                    {maskValue(formatINR(row.monthlyCap), isMasked)}
                  </td>
                  <td className="py-3 px-4 font-mono text-sm text-right tabular-nums text-primary font-medium">
                    {maskValue(formatINR(row.actualSpent), isMasked)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`font-mono text-[10px] px-2 py-0.5 rounded-sm ${
                        row.status.includes('WARN')
                          ? 'bg-primary text-on-primary font-semibold'
                          : 'bg-surface-container-high text-primary'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Modal: Add Category & Sub-Account */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="bg-surface-container-low max-w-2xl w-full rounded-sm border border-outline-variant/40 shadow-2xl p-6 sm:p-8 flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="font-mono text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest">
                  Double-Entry Architecture
                </span>
                <h2 className="font-display text-2xl font-semibold text-primary tracking-tight">
                  Configure Account Head / Category
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-on-surface-variant hover:text-primary rounded-sm cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="font-mono text-[10px] font-semibold text-on-surface-variant uppercase">
                    Category / Account Name
                  </label>
                  <input
                    type="text"
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    className="w-full bg-surface-container px-3.5 py-2.5 rounded-sm text-primary text-sm border border-outline-variant/25 focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-mono text-[10px] font-semibold text-on-surface-variant uppercase">
                    Parent COA Group
                  </label>
                  <select
                    value={parentGroup}
                    onChange={(e) =>
                      setParentGroup(e.target.value as BudgetCategory['groupId'])
                    }
                    className="w-full bg-surface-container px-3.5 py-2.5 rounded-sm text-primary text-sm border border-outline-variant/25 focus:border-primary focus:outline-none"
                  >
                    <option value="group-01">Essential Living &amp; Consumption</option>
                    <option value="group-02">Debt &amp; Amortized Obligations</option>
                    <option value="group-03">Discretionary &amp; Lifestyle</option>
                    <option value="group-04">Investments &amp; Wealth Reserves</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-mono text-[10px] font-semibold text-on-surface-variant uppercase">
                    Accounting Side (Normal Balance)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAccountingSide('debit')}
                      className={`p-2 rounded-sm font-mono text-[10px] font-semibold cursor-pointer ${
                        accountingSide === 'debit'
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      DEBIT (EXP/ASSET)
                    </button>
                    <button
                      type="button"
                      onClick={() => setAccountingSide('credit')}
                      className={`p-2 rounded-sm font-mono text-[10px] font-semibold cursor-pointer ${
                        accountingSide === 'credit'
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      CREDIT (INC/LIAB)
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-mono text-[10px] font-semibold text-on-surface-variant uppercase">
                    Monthly Budget Cap
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 font-mono text-sm text-on-surface-variant">
                      ₹
                    </span>
                    <input
                      type="number"
                      required
                      value={monthlyCap}
                      onChange={(e) => setMonthlyCap(e.target.value)}
                      className="w-full bg-surface-container pl-8 pr-3 py-2.5 rounded-sm text-primary font-mono text-sm tabular-nums border border-outline-variant/25 focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex justify-between items-center">
                    <label className="font-mono text-[10px] font-semibold text-on-surface-variant uppercase">
                      Notification Threshold
                    </label>
                    <span className="font-mono text-xs text-primary tabular-nums">
                      {thresholdPct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={100}
                    value={thresholdPct}
                    onChange={(e) => setThresholdPct(Number(e.target.value))}
                    className="w-full accent-primary mt-2 cursor-pointer"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-mono text-[10px] font-semibold text-on-surface-variant uppercase">
                    Indian Tax Provision Tag
                  </label>
                  <select
                    value={taxTag}
                    onChange={(e) => setTaxTag(e.target.value)}
                    className="w-full bg-surface-container px-3.5 py-2.5 rounded-sm text-primary text-sm border border-outline-variant/25 focus:border-primary focus:outline-none"
                  >
                    <option value="Standard Non-Deductible">Standard Non-Deductible</option>
                    <option value="Section 80C">Section 80C (PPF, ELSS, Principal)</option>
                    <option value="Section 80D (Health Insurance)">
                      Section 80D (Health Insurance Premium)
                    </option>
                    <option value="Section 24(b)">
                      Section 24(b) (Home Loan Interest Max 2L)
                    </option>
                    <option value="Section 80CCD(1B)">Section 80CCD(1B) (NPS Tier 1)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono text-[10px] font-semibold text-on-surface-variant uppercase">
                  Category Symbolic Glyph
                </label>
                <div className="flex items-center gap-2 overflow-x-auto py-1">
                  {(
                    [
                      'medical_services',
                      'shopping_cart',
                      'restaurant',
                      'bolt',
                      'flight_takeoff',
                      'trending_up',
                    ] as const
                  ).map((key) => {
                    const Icon = GLYPH_MAP[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedGlyph(key)}
                        className={`w-10 h-10 rounded-sm flex items-center justify-center transition-colors cursor-pointer ${
                          selectedGlyph === key
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-container text-on-surface-variant hover:text-primary'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/25">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-on-surface-variant hover:text-primary font-mono text-[11px] font-semibold cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary hover:bg-secondary text-on-primary rounded-sm font-mono text-[11px] font-semibold cursor-pointer"
                >
                  CONFIRM &amp; RECORD HEAD
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
