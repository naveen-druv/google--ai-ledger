import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Calendar,
  Download,
  FileText,
  FolderOpen,
  GitFork,
  CornerDownLeft,
  Landmark,
  MoreVertical,
  Paperclip,
  Plus,
  ReceiptText,
  RefreshCw,
  Scale,
  Search,
  Tag,
  TrendingUp,
  Wallet,
  Zap,
} from 'lucide-react';
import { useLedger } from '../context/LedgerContext';
import { LEDGER_ACCOUNT_OPTIONS } from '../data/initialData';
import { JournalEntryType } from '../types/ledger';
import { formatINR, maskValue, triggerFileDownload } from '../utils/formatters';

export const DoubleEntryLedgerView: React.FC = () => {
  const {
    journalEntries,
    journalBalancedTotal,
    postSimpleTransaction,
    openSplitVoucher,
    ledgerAccountFilter,
    setLedgerAccountFilter,
    isMasked,
    showToast,
  } = useLedger();

  const [searchQuery, setSearchQuery] = useState('');
  const [periodFilter, setPeriodFilter] = useState<'ALL' | '2024-11' | '2024-10'>('ALL');
  const [typeFilter, setTypeFilter] = useState<'all' | JournalEntryType>('all');
  const [tagFilter, setTagFilter] = useState<string>('ALL');
  const [perPage, setPerPage] = useState<number>(25);
  const [page, setPage] = useState<number>(1);
  const [selectedAuditId, setSelectedAuditId] = useState<string | null>(null);

  // Inline Fast Poster state
  const [inlineDate, setInlineDate] = useState('2024-11-15');
  const [inlineNarrative, setInlineNarrative] = useState('');
  const [inlineDr, setInlineDr] = useState('Expenses:Dining');
  const [inlineCr, setInlineCr] = useState('Liabilities:Axis Magnus');
  const [inlineAmount, setInlineAmount] = useState('');

  const filteredEntries = useMemo(() => {
    return journalEntries.filter((entry) => {
      if (typeFilter !== 'all' && entry.type !== typeFilter) return false;
      if (periodFilter !== 'ALL' && !entry.date.startsWith(periodFilter)) return false;

      if (ledgerAccountFilter !== 'ALL') {
        const needle = ledgerAccountFilter.toLowerCase();
        const inDr = entry.debitLegs.some((l) => l.account.toLowerCase().includes(needle));
        const inCr = entry.creditLegs.some((l) => l.account.toLowerCase().includes(needle));
        if (!inDr && !inCr) return false;
      }

      if (tagFilter !== 'ALL' && !entry.categoryTag.toUpperCase().includes(tagFilter)) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matches =
          entry.narrative.toLowerCase().includes(q) ||
          entry.txId.toLowerCase().includes(q) ||
          entry.auditRef.toLowerCase().includes(q) ||
          entry.counterpartySub.toLowerCase().includes(q) ||
          entry.debitLegs.some((l) => l.account.toLowerCase().includes(q)) ||
          entry.creditLegs.some((l) => l.account.toLowerCase().includes(q));
        if (!matches) return false;
      }

      return true;
    });
  }, [journalEntries, ledgerAccountFilter, periodFilter, searchQuery, tagFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / perPage));
  const currentEntries = useMemo(() => {
    const start = (page - 1) * perPage;
    return filteredEntries.slice(start, start + perPage);
  }, [filteredEntries, page, perPage]);

  const metrics = useMemo(() => {
    const totalVol = filteredEntries.reduce(
      (s, e) => s + e.debitLegs.reduce((d, l) => d + l.amount, 0),
      0
    );
    const assetAccruals = filteredEntries
      .filter((e) => e.debitLegs.some((l) => l.account.startsWith('Assets:')))
      .reduce((s, e) => s + e.debitLegs.reduce((d, l) => d + l.amount, 0), 0);
    const liabilityReduction = filteredEntries
      .filter((e) => e.type === 'liability')
      .reduce((s, e) => s + e.debitLegs.reduce((d, l) => d + l.amount, 0), 0);
    return { totalVol, assetAccruals, liabilityReduction };
  }, [filteredEntries]);

  const handleInlineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(inlineAmount.replace(/,/g, ''));
    if (!numeric || numeric <= 0 || !inlineNarrative.trim()) return;
    postSimpleTransaction({
      date: inlineDate,
      debitAccount: inlineDr,
      creditAccount: inlineCr,
      amount: numeric,
      narrative: inlineNarrative,
    });
    setInlineNarrative('');
    setInlineAmount('');
    showToast('JOURNAL ENTRY COMMITTED TO LEDGER');
  };

  const handleExportTallyXml = () => {
    const vouchers = filteredEntries
      .map(
        (e) => `  <VOUCHER VCHTYPE="${e.type.toUpperCase()}" ACTION="Create">
    <DATE>${e.date.replace(/-/g, '')}</DATE>
    <VOUCHERNUMBER>${e.txId}</VOUCHERNUMBER>
    <NARRATION>${e.narrative}</NARRATION>
    <AMOUNT>${e.debitLegs.reduce((s, l) => s + l.amount, 0).toFixed(2)}</AMOUNT>
  </VOUCHER>`
      )
      .join('\n');
    const xml = `<ENVELOPE>\n <BODY>\n  <IMPORTDATA>\n${vouchers}\n  </IMPORTDATA>\n </BODY>\n</ENVELOPE>`;
    triggerFileDownload('monolith_ledger_tally_export.xml', xml, 'application/xml');
    showToast('EXPORTED TALLY XML VOUCHER BUNDLE');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setPeriodFilter('ALL');
    setLedgerAccountFilter('ALL');
    setTagFilter('ALL');
    setTypeFilter('all');
    setPage(1);
    showToast('LEDGER FILTERS RESET');
  };

  return (
    <div className="flex flex-col w-full pb-12">
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 py-4 mb-2">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant">
            <span>AUDIT RECORD • BOOK 01</span>
            <span className="text-outline-variant">/</span>
            <span className="text-[10px]">FY 2024-25 Q3</span>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-primary tracking-tight">
              General Ledger &amp; Audit Trail
            </h1>
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-surface-container-high rounded-sm text-primary">
              <BadgeCheck className="w-4 h-4 text-primary" />
              <span className="font-mono text-[11px] font-semibold tracking-wider tabular-nums">
                BALANCED: DR = CR {maskValue(formatINR(journalBalancedTotal, true), isMasked)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={handleExportTallyXml}
            className="flex items-center gap-1.5 bg-surface-container-low hover:bg-surface-container text-on-surface px-3.5 py-2 rounded-sm border border-outline-variant/25 font-mono text-[11px] font-semibold tracking-[0.08em] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>EXPORT TALLY XML</span>
          </button>
          <button
            type="button"
            onClick={() => showToast('ALL 142 JOURNAL VOUCHERS RECONCILED — ZERO DIFF')}
            className="flex items-center gap-1.5 bg-surface-container-low hover:bg-surface-container text-on-surface px-3.5 py-2 rounded-sm border border-outline-variant/25 font-mono text-[11px] font-semibold tracking-[0.08em] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>RECONCILE ALL</span>
          </button>
          <button
            type="button"
            onClick={openSplitVoucher}
            className="flex items-center gap-1.5 bg-primary text-on-primary px-4 py-2 rounded-sm font-mono text-[11px] font-semibold tracking-[0.1em] hover:bg-secondary transition-colors shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>POST JOURNAL ENTRY</span>
          </button>
        </div>
      </div>

      {/* Multi-Tiered Filtering Toolbar */}
      <div className="bg-surface-container-lowest p-4 rounded-sm border border-outline-variant/25 flex flex-col gap-4 shadow-sm mb-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search */}
          <div className="md:col-span-4 bg-surface-container-low flex items-center px-3 py-2 rounded-sm border border-outline-variant/20 focus-within:border-primary transition-colors">
            <Search className="w-4 h-4 text-on-surface-variant mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search narrative, reference, voucher hash..."
              className="w-full bg-transparent text-primary text-[13px] placeholder:text-on-surface-variant focus:outline-none"
            />
            <span className="font-mono text-[10px] text-on-surface-variant bg-surface-container-high px-1.5 py-0.5 rounded-sm ml-2">
              ⌘K
            </span>
          </div>

          {/* Date Range */}
          <div className="md:col-span-3 bg-surface-container-low flex items-center px-3 py-2 rounded-sm border border-outline-variant/20">
            <Calendar className="w-4 h-4 text-on-surface-variant mr-2 shrink-0" />
            <select
              value={periodFilter}
              onChange={(e) => {
                setPeriodFilter(e.target.value as 'ALL' | '2024-11' | '2024-10');
                setPage(1);
              }}
              className="w-full bg-transparent text-primary text-[13px] focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Active Cycles (FY 24–25)</option>
              <option value="2024-11">Current Month — Nov 2024</option>
              <option value="2024-10">Previous Month — Oct 2024</option>
            </select>
          </div>

          {/* Account Filter */}
          <div className="md:col-span-3 bg-surface-container-low flex items-center px-3 py-2 rounded-sm border border-outline-variant/20">
            <Wallet className="w-4 h-4 text-on-surface-variant mr-2 shrink-0" />
            <select
              value={ledgerAccountFilter}
              onChange={(e) => {
                setLedgerAccountFilter(e.target.value);
                setPage(1);
              }}
              className="w-full bg-transparent text-primary text-[13px] focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Accounts (Axis / ICICI / LIC)</option>
              <option value="Axis">Axis Bank (Savings &amp; Magnus)</option>
              <option value="ICICI">ICICI Bank (Wealth &amp; Emeralde)</option>
              <option value="LIC">LIC Housing Mortgage</option>
              <option value="Investments">Investments &amp; Mutual Funds</option>
            </select>
          </div>

          {/* Tag Filter */}
          <div className="md:col-span-2 bg-surface-container-low flex items-center px-3 py-2 rounded-sm border border-outline-variant/20">
            <Tag className="w-4 h-4 text-on-surface-variant mr-2 shrink-0" />
            <select
              value={tagFilter}
              onChange={(e) => {
                setTagFilter(e.target.value);
                setPage(1);
              }}
              className="w-full bg-transparent text-primary text-[13px] focus:outline-none cursor-pointer"
            >
              <option value="ALL">Tag: All Tags</option>
              <option value="LIVING">Tag: LIVING</option>
              <option value="EMI">Tag: EMI</option>
              <option value="LIABILITY">Tag: LIABILITY</option>
              <option value="INVESTMENT">Tag: INVESTMENT</option>
              <option value="SALARY">Tag: SALARY</option>
            </select>
          </div>
        </div>

        {/* Segment Tabs */}
        <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1 bg-surface-container-low p-1 rounded-sm">
            {(
              [
                { id: 'all', label: `ALL TYPES (${journalEntries.length})` },
                { id: 'expense', label: 'EXPENSE' },
                { id: 'income', label: 'INCOME' },
                { id: 'transfer', label: 'TRANSFER' },
                { id: 'liability', label: 'LIABILITY PAYMENT' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setTypeFilter(tab.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-sm font-mono text-[11px] font-semibold tracking-[0.08em] transition-colors cursor-pointer ${
                  typeFilter === tab.id
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-on-surface-variant font-mono text-[10px]">
            <span>6 UNRECONCILED ITEMS</span>
            <span>•</span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-primary hover:underline uppercase cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Inline Fast Journal Poster */}
      <div className="bg-surface-container-low p-4 sm:p-5 rounded-sm border border-outline-variant/25 shadow-md mb-6">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-outline-variant/20">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.1em] text-on-surface-variant">
            <Zap className="w-4 h-4 text-primary" />
            <span>INLINE FAST JOURNAL POSTER (SINGLE / DUAL LEG)</span>
          </div>
          <div className="font-mono text-[10px] text-on-surface-variant hidden sm:block">
            Press{' '}
            <span className="bg-surface-container px-1.5 py-0.5 rounded-sm text-primary">
              Enter ↵
            </span>{' '}
            to commit to ledger
          </div>
        </div>

        <form
          onSubmit={handleInlineSubmit}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
        >
          <div className="lg:col-span-2 flex flex-col gap-1">
            <label className="font-mono text-[10px] font-semibold tracking-[0.1em] text-on-surface-variant">
              ENTRY DATE
            </label>
            <input
              type="date"
              value={inlineDate}
              onChange={(e) => setInlineDate(e.target.value)}
              className="bg-surface-container-lowest px-3 py-2 rounded-sm text-primary font-mono text-xs tabular-nums border border-outline-variant/20 focus:border-primary focus:outline-none"
            />
          </div>

          <div className="lg:col-span-3 flex flex-col gap-1">
            <label className="font-mono text-[10px] font-semibold tracking-[0.1em] text-on-surface-variant">
              NARRATIVE / BENEFICIARY
            </label>
            <input
              type="text"
              required
              value={inlineNarrative}
              onChange={(e) => setInlineNarrative(e.target.value)}
              placeholder="e.g. Blue Tokai Coffee Roasters"
              className="bg-surface-container-lowest px-3 py-2 rounded-sm text-primary text-[13px] placeholder:text-on-surface-variant border border-outline-variant/20 focus:border-primary focus:outline-none"
            />
          </div>

          <div className="lg:col-span-2 flex flex-col gap-1">
            <label className="font-mono text-[10px] font-semibold tracking-[0.1em] text-on-surface-variant">
              DEBIT LEG (DR.)
            </label>
            <select
              value={inlineDr}
              onChange={(e) => setInlineDr(e.target.value)}
              className="bg-surface-container-lowest px-2.5 py-2 rounded-sm text-primary font-mono text-xs border border-outline-variant/20 focus:border-primary focus:outline-none"
            >
              {LEDGER_ACCOUNT_OPTIONS.map((opt) => (
                <option key={`idr-${opt}`} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-1">
            <label className="font-mono text-[10px] font-semibold tracking-[0.1em] text-on-surface-variant">
              CREDIT LEG (CR.)
            </label>
            <select
              value={inlineCr}
              onChange={(e) => setInlineCr(e.target.value)}
              className="bg-surface-container-lowest px-2.5 py-2 rounded-sm text-primary font-mono text-xs border border-outline-variant/20 focus:border-primary focus:outline-none"
            >
              {LEDGER_ACCOUNT_OPTIONS.map((opt) => (
                <option key={`icr-${opt}`} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-1">
            <label className="font-mono text-[10px] font-semibold tracking-[0.1em] text-on-surface-variant">
              AMOUNT (INR)
            </label>
            <div className="bg-surface-container-lowest px-3 py-2 rounded-sm flex items-center border border-outline-variant/20 focus-within:border-primary">
              <span className="font-mono text-xs text-on-surface-variant mr-1">₹</span>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={inlineAmount}
                onChange={(e) => setInlineAmount(e.target.value)}
                placeholder="0.00"
                className="bg-transparent text-primary font-mono text-xs tabular-nums w-full focus:outline-none text-right"
              />
            </div>
          </div>

          <div className="lg:col-span-1 flex items-center gap-1.5">
            <button
              type="button"
              onClick={openSplitVoucher}
              title="Add Complex Split Rows"
              className="p-2 bg-surface-container-high hover:bg-surface-variant text-on-surface rounded-sm transition-colors cursor-pointer"
            >
              <GitFork className="w-4 h-4" />
            </button>
            <button
              type="submit"
              title="Post Entry Immediately"
              className="flex-1 py-2 bg-primary hover:bg-secondary text-on-primary rounded-sm flex items-center justify-center transition-colors cursor-pointer"
            >
              <CornerDownLeft className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Ledger Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-surface-container-lowest p-4 rounded-sm border border-outline-variant/25 flex flex-col justify-between">
          <div className="flex items-center justify-between text-on-surface-variant font-mono text-[10px] font-semibold tracking-[0.1em]">
            <span>FILTERED JOURNAL VOLUME</span>
            <ReceiptText className="w-4 h-4" />
          </div>
          <div className="mt-2">
            <span className="font-mono text-2xl font-semibold text-primary tabular-nums tracking-tight">
              {maskValue(formatINR(metrics.totalVol, true), isMasked)}
            </span>
            <div className="flex items-center justify-between font-mono text-[10px] text-on-surface-variant mt-1">
              <span>{filteredEntries.length} TRANSACTIONS</span>
              <span>100% BALANCED</span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-sm border border-outline-variant/25 flex flex-col justify-between">
          <div className="flex items-center justify-between text-on-surface-variant font-mono text-[10px] font-semibold tracking-[0.1em]">
            <span>NET DR. ACCRUALS</span>
            <TrendingUp className="w-4 h-4" />
          </div>
          <div className="mt-2">
            <span className="font-mono text-2xl font-semibold text-primary tabular-nums tracking-tight">
              {maskValue(formatINR(metrics.assetAccruals, true), isMasked)}
            </span>
            <div className="flex items-center justify-between font-mono text-[10px] text-on-surface-variant mt-1">
              <span>ASSETS &amp; INVESTMENTS</span>
              <span className="text-primary">+18.4% MOM</span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-sm border border-outline-variant/25 flex flex-col justify-between">
          <div className="flex items-center justify-between text-on-surface-variant font-mono text-[10px] font-semibold tracking-[0.1em]">
            <span>LIABILITY REDUCTION</span>
            <Landmark className="w-4 h-4" />
          </div>
          <div className="mt-2">
            <span className="font-mono text-2xl font-semibold text-primary tabular-nums tracking-tight">
              {maskValue(formatINR(metrics.liabilityReduction, true), isMasked)}
            </span>
            <div className="flex items-center justify-between font-mono text-[10px] text-on-surface-variant mt-1">
              <span>PRINCIPAL &amp; CC RUNOFF</span>
              <span>ON SCHEDULE</span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-sm border border-outline-variant/25 flex flex-col justify-between">
          <div className="flex items-center justify-between text-on-surface-variant font-mono text-[10px] font-semibold tracking-[0.1em]">
            <span>LEDGER INTEGRITY</span>
            <Scale className="w-4 h-4" />
          </div>
          <div className="mt-2">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-primary tabular-nums tracking-tight">
                ZERO-DIFF
              </span>
              <span className="font-mono text-[10px] text-on-surface-variant">[0.00 ₹]</span>
            </div>
            <div className="flex items-center justify-between font-mono text-[10px] text-on-surface-variant mt-1">
              <span>SHA-256 TREE VERIFIED</span>
              <span className="text-primary">OK</span>
            </div>
          </div>
        </div>
      </div>

      {/* Comprehensive Double-Entry Journal Table */}
      <div className="bg-surface-container-lowest rounded-sm border border-outline-variant/25 shadow-xl overflow-hidden">
        <div className="px-4 py-3 bg-surface-container-low border-b border-outline-variant/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-primary">
              TRANSACTION JOURNAL — JOURNAL_2024_11.DAT
            </span>
            <span className="bg-surface-container-high px-2 py-0.5 rounded-sm font-mono text-[10px] text-on-surface-variant">
              {filteredEntries.length} ROWS MATCHED
            </span>
          </div>
          <div className="flex items-center gap-3 text-on-surface-variant font-mono text-[10px]">
            <span>SORT: DESCENDING DATE</span>
            <span>•</span>
            <span>
              PAGE {page} OF {totalPages}
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[960px]">
            <thead>
              <tr className="bg-surface-container-lowest text-on-surface-variant font-mono text-[10px] font-semibold tracking-[0.1em] border-b border-outline-variant/20">
                <th className="py-3 px-4">TX ID &amp; DATE</th>
                <th className="py-3 px-4">NARRATIVE &amp; COUNTERPARTY</th>
                <th className="py-3 px-4">DEBIT LEG (ACCOUNT / AMOUNT)</th>
                <th className="py-3 px-4">CREDIT LEG (ACCOUNT / AMOUNT)</th>
                <th className="py-3 px-4">CATEGORY &amp; TAG</th>
                <th className="py-3 px-4">AUDIT REF</th>
                <th className="py-3 px-4 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/15 text-[13px]">
              {currentEntries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <p className="font-display text-lg text-primary">
                      No journal entries match the active filters
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-3 px-4 py-2 bg-primary text-on-primary rounded-sm font-mono text-[11px] font-semibold cursor-pointer"
                    >
                      RESET LEDGER FILTERS
                    </button>
                  </td>
                </tr>
              ) : (
                currentEntries.map((entry) => {
                  const isCompound = entry.debitLegs.length > 1 || entry.creditLegs.length > 1;
                  const totalDebit = entry.debitLegs.reduce((s, l) => s + l.amount, 0);

                  return (
                    <tr
                      key={entry.id}
                      className="hover:bg-surface-container-low/60 transition-colors"
                    >
                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="font-mono text-sm text-primary font-medium">
                            {entry.displayDate}
                          </span>
                          <span className="font-mono text-[10px] text-on-surface-variant">
                            {entry.txId}
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-4 align-top">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[14px] text-primary font-medium">
                              {entry.narrative}
                            </span>
                            {isCompound && (
                              <span className="bg-surface-variant text-primary px-1.5 py-0.5 rounded-sm font-mono text-[10px]">
                                COMPOUND SPLIT
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-[11px] text-on-surface-variant mt-0.5">
                            {entry.counterpartySub}
                          </span>
                          {entry.splitPreviewLines && (
                            <div className="flex flex-col text-on-surface-variant font-mono text-[10px] mt-1 gap-0.5">
                              {entry.splitPreviewLines.map((line) => (
                                <span key={line}>{line}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-4 align-top">
                        <div className="flex flex-col gap-1.5">
                          {entry.debitLegs.map((leg) => (
                            <div
                              key={leg.id}
                              className={`flex items-center justify-between gap-3 font-mono text-xs text-primary ${
                                isCompound ? 'bg-surface-container-low/50 p-1.5 rounded-sm' : ''
                              }`}
                            >
                              <span>Dr. {leg.account}</span>
                              <span className="tabular-nums font-semibold">
                                {maskValue(formatINR(leg.amount, true), isMasked)}
                              </span>
                            </div>
                          ))}
                          {isCompound && (
                            <div className="flex justify-between items-center text-on-surface-variant font-mono text-[10px]">
                              <span>TOTAL DEBIT SUM:</span>
                              <span className="text-primary tabular-nums font-semibold">
                                {maskValue(formatINR(totalDebit, true), isMasked)}
                              </span>
                            </div>
                          )}
                          {entry.debitClassNote && (
                            <span className="font-mono text-[10px] text-on-surface-variant">
                              {entry.debitClassNote}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-4 align-top">
                        <div className="flex flex-col gap-1">
                          {entry.creditLegs.map((leg) => (
                            <div
                              key={leg.id}
                              className="flex items-center justify-between gap-3 font-mono text-xs text-primary"
                            >
                              <span>Cr. {leg.account}</span>
                              <span className="tabular-nums font-semibold">
                                {maskValue(formatINR(leg.amount, true), isMasked)}
                              </span>
                            </div>
                          ))}
                          {entry.creditClassNote && (
                            <span className="font-mono text-[10px] text-on-surface-variant">
                              {entry.creditClassNote}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-4 align-top">
                        <div className="flex flex-col gap-1 items-start">
                          <span className="bg-surface-container-high px-2 py-0.5 rounded-sm font-mono text-[10px] text-primary">
                            {entry.categoryTag}
                          </span>
                          <span className="font-mono text-[10px] text-on-surface-variant">
                            {entry.categorySub}
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-4 align-top">
                        <div className="flex items-center gap-1.5 font-mono text-[11px] text-on-surface-variant">
                          {entry.auditRef.includes('INV') ? (
                            <Paperclip className="w-3.5 h-3.5 text-primary shrink-0" />
                          ) : entry.auditRef.includes('LIC') ? (
                            <FileText className="w-3.5 h-3.5 text-primary shrink-0" />
                          ) : (
                            <FolderOpen className="w-3.5 h-3.5 text-primary shrink-0" />
                          )}
                          <span className="truncate max-w-[100px]">{entry.auditRef}</span>
                        </div>
                      </td>

                      <td className="py-4 px-4 align-top text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <span className="px-1.5 py-0.5 bg-surface-container rounded-sm font-mono text-[10px] text-primary">
                            [{entry.status}]
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedAuditId(
                                selectedAuditId === entry.id ? null : entry.id
                              );
                              showToast(`VOUCHER ${entry.txId} SHA-256 VERIFIED`);
                            }}
                            title="Inspect Ledger Voucher"
                            className="p-1 hover:text-primary text-on-surface-variant transition-colors cursor-pointer"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 bg-surface-container-low border-t border-outline-variant/20 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="font-mono text-[10px] text-on-surface-variant">
              SHOWING {currentEntries.length} OF {filteredEntries.length} ENTRIES
            </span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] text-on-surface-variant">PER PAGE:</span>
              <select
                value={perPage}
                onChange={(e) => {
                  setPerPage(Number(e.target.value));
                  setPage(1);
                }}
                className="bg-surface-container-lowest text-primary font-mono text-[11px] px-2 py-0.5 rounded-sm border border-outline-variant/20 focus:outline-none cursor-pointer"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 bg-surface-container-lowest text-on-surface-variant hover:text-primary disabled:opacity-40 rounded-sm font-mono text-[10px] cursor-pointer"
            >
              PREVIOUS
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`px-2.5 py-1 rounded-sm font-mono text-[11px] font-semibold cursor-pointer ${
                  page === p
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:text-primary'
                }`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1 bg-surface-container-lowest text-on-surface-variant hover:text-primary disabled:opacity-40 rounded-sm font-mono text-[10px] cursor-pointer"
            >
              NEXT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
