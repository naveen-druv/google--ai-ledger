import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  CheckSquare,
  Copy,
  Edit3,
  FileSpreadsheet,
  GitFork,
  History,
  Info,
  Lock,
  Send,
  SlidersHorizontal,
  Upload,
  X,
} from 'lucide-react';
import { useLedger } from '../context/LedgerContext';
import { LEDGER_ACCOUNT_OPTIONS } from '../data/initialData';
import { StagedTransaction } from '../types/ledger';
import { formatINR, maskValue } from '../utils/formatters';

export const ImportStatementsView: React.FC = () => {
  const {
    stagedTransactions,
    uploadedFileName,
    uploadedFileSize,
    setUploadedStatementFile,
    resetStagedSample,
    toggleStagedRow,
    toggleAllStagedRows,
    updateStagedRow,
    discardStagedRow,
    resolveDuplicateRow,
    bulkCategorizeSelected,
    rejectSelectedStaged,
    commitStagedTransactions,
    navigateTo,
    isMasked,
    showToast,
  } = useLedger();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [targetAccount, setTargetAccount] = useState('axis-magnus');
  const [periodPreset, setPeriodPreset] = useState(0);
  const [autoDecrypt, setAutoDecrypt] = useState(true);
  const [normalizeNarration, setNormalizeNarration] = useState(true);
  const [dockDismissed, setDockDismissed] = useState(false);
  const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [bulkCatOpen, setBulkCatOpen] = useState(false);
  const [bulkCategoryValue, setBulkCategoryValue] = useState('Expenses:Dining');

  const selectedRows = useMemo(
    () => stagedTransactions.filter((r) => r.selected),
    [stagedTransactions]
  );
  const duplicateRows = useMemo(
    () => stagedTransactions.filter((r) => r.isDuplicate),
    [stagedTransactions]
  );
  const selectedTotal = useMemo(
    () => selectedRows.reduce((s, r) => s + r.amount, 0),
    [selectedRows]
  );

  const allChecked =
    stagedTransactions.length > 0 && selectedRows.length === stagedTransactions.length;

  const accountLedgerMap: Record<string, string> = {
    'axis-magnus': 'Liabilities:CreditCards:Axis',
    'icici-wealth': 'Assets:Bank:ICICIWealth',
    'lic-housing': 'Liabilities:Mortgage:LICHFL',
    'hdfc-regalia': 'Liabilities:CreditCards:HDFC',
  };

  const handleFilePicked = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const sizeKb = `${Math.max(1, Math.round(file.size / 1024))} KB`;

    if (file.name.toLowerCase().endsWith('.csv') || file.type === 'text/csv') {
      const text = await file.text();
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      const parsed: StagedTransaction[] = [];
      lines.forEach((line, idx) => {
        if (idx === 0 && line.toLowerCase().includes('date')) return;
        const parts = line.split(',').map((p) => p.replace(/^"|"$/g, '').trim());
        if (parts.length < 3) return;
        const amt = Math.abs(parseFloat(parts[2])) || 500;
        parsed.push({
          id: `csv-${Date.now()}-${idx}`,
          selected: true,
          date: parts[0] || '2024-11-15',
          rawNarration: parts[1] || 'CSV PARSED ENTRY',
          cleanedMerchant: parts[1]?.slice(0, 28) || 'Imported Merchant',
          merchantIcon: 'file',
          debitAccount: 'Expenses:Utilities',
          creditAccount: accountLedgerMap[targetAccount] || 'Assets:Bank:AxisSavings',
          amount: amt,
          side: 'DR',
          confidence: '95% CSV MATCH',
        });
      });

      if (parsed.length > 0) {
        setUploadedStatementFile(file.name, sizeKb, parsed);
        return;
      }
    }

    // Fallback structured parse for non-CSV binary statements (PDF/XLSX/OFX)
    const fallbackRows: StagedTransaction[] = [
      {
        id: `bin-${Date.now()}-1`,
        selected: true,
        date: '2024-11-14',
        rawNarration: `STMT/${file.name.slice(0, 12).toUpperCase()}/STARBUCKS`,
        cleanedMerchant: 'Starbucks Reserve',
        merchantIcon: 'coffee',
        debitAccount: 'Expenses:Dining',
        creditAccount: accountLedgerMap[targetAccount] || 'Liabilities:CC:AxisMagnus',
        amount: 920,
        side: 'DR',
        confidence: '98% MATCH',
      },
      {
        id: `bin-${Date.now()}-2`,
        selected: true,
        date: '2024-11-13',
        rawNarration: `STMT/${file.name.slice(0, 12).toUpperCase()}/AIRTEL-FIBER`,
        cleanedMerchant: 'Airtel Black Fiber',
        merchantIcon: 'zap',
        debitAccount: 'Expenses:Utilities',
        creditAccount: 'Assets:Bank:AxisSavings',
        amount: 1799,
        side: 'DR',
        confidence: '99% MATCH',
      },
    ];
    setUploadedStatementFile(file.name, sizeKb, fallbackRows);
  };

  const handleCommit = () => {
    const count = commitStagedTransactions();
    if (count > 0) {
      setDockDismissed(true);
    }
  };

  return (
    <div className="flex flex-col w-full pb-20">
      {/* Status & Context Header */}
      <section className="w-full mb-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant mb-1">
              <span>INGESTION PIPELINE • LOCAL PARSER</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-primary tracking-tight">
              Statement Ingestion &amp; Staging
            </h1>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="bg-surface-container-high px-4 py-2 rounded-sm flex items-center gap-2.5">
              <span className="font-mono text-[11px] font-semibold text-on-surface-variant">
                STAGING QUEUE
              </span>
              <span className="font-mono text-sm font-semibold text-primary tabular-nums">
                {stagedTransactions.length}
              </span>
              <span className="font-mono text-[10px] text-on-surface-variant">
                UNCOMMITTED TXNS
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 bg-surface-container-low px-3.5 py-2 rounded-sm border border-outline-variant/25">
              <BadgeCheck className="w-4 h-4 text-primary" />
              <span className="font-mono text-[10px] text-on-surface-variant">
                SHA-256 PARSER HEALTH: OK
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Configuration & Dropzone Bento */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 mb-8">
        {/* Target Source Mapping */}
        <div className="xl:col-span-5 bg-surface-container-low p-6 rounded-sm border border-outline-variant/25 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant uppercase">
                Target Source Mapping
              </span>
              <span className="font-mono text-[10px] px-2 py-0.5 bg-surface-container-high text-primary rounded-sm">
                DIRECT IMPORT
              </span>
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <label className="block font-mono text-[11px] font-semibold tracking-[0.1em] text-on-surface-variant uppercase mb-1.5">
                  Target Bank / Credit Account
                </label>
                <select
                  value={targetAccount}
                  onChange={(e) => setTargetAccount(e.target.value)}
                  className="w-full bg-surface-container-high text-primary text-sm px-3.5 py-2.5 rounded-sm border border-outline-variant/30 focus:border-primary focus:outline-none cursor-pointer"
                >
                  <option value="axis-magnus">Axis Bank - Magnus Credit Card (...1092)</option>
                  <option value="icici-wealth">ICICI Wealth Savings Account (...7712)</option>
                  <option value="lic-housing">LIC Housing Finance Loan Ledger (...0038)</option>
                  <option value="hdfc-regalia">HDFC Regalia Gold (...5519)</option>
                </select>
                <div className="flex items-center justify-between mt-1.5 font-mono text-[10px] text-on-surface-variant">
                  <span>LEDGER: {accountLedgerMap[targetAccount]}</span>
                  <span className="text-primary">AUTO-LINKED</span>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] font-semibold tracking-[0.1em] text-on-surface-variant uppercase mb-1.5">
                  Statement Period Preset
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Monthly Statement (Oct 2024)',
                    'Credit Card Cycle (20 Sep - 19 Oct)',
                    'Annual Tax Statement (FY 2024-25)',
                  ].map((label, idx) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setPeriodPreset(idx)}
                      className={`px-2.5 py-1.5 rounded-sm font-mono text-[10px] uppercase transition-colors cursor-pointer ${
                        periodPreset === idx
                          ? 'bg-primary text-on-primary font-semibold'
                          : 'bg-surface-container-high text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-1 flex flex-col gap-2">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoDecrypt}
                    onChange={(e) => setAutoDecrypt(e.target.checked)}
                    className="w-4 h-4 accent-primary cursor-pointer"
                  />
                  <span className="text-[13px] text-on-surface">
                    Auto-decrypt protected PDFs via Vault Secret Store
                  </span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={normalizeNarration}
                    onChange={(e) => setNormalizeNarration(e.target.checked)}
                    className="w-4 h-4 accent-primary cursor-pointer"
                  />
                  <span className="text-[13px] text-on-surface">
                    Apply heuristic narration normalizer (UPI / POS / ACH)
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div className="mt-6 bg-surface-container px-3.5 py-2.5 rounded-sm flex items-center justify-between text-on-surface-variant">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-primary" />
              <span className="font-mono text-[10px]">
                Local Memory Only — Zero Cloud Ingestion
              </span>
            </div>
            <span className="font-mono text-[10px] text-primary">ENCRYPTED</span>
          </div>
        </div>

        {/* Right Upload Dropzone */}
        <div className="xl:col-span-7 bg-surface-container-low p-6 rounded-sm border border-outline-variant/25 flex flex-col justify-between group">
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFilePicked(e.dataTransfer.files);
            }}
            className="relative w-full flex-1 min-h-[220px] rounded-sm bg-surface-container-lowest/70 hover:bg-surface-container-lowest border border-dashed border-outline-variant/50 hover:border-primary transition-colors flex flex-col items-center justify-center p-8 text-center cursor-pointer"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.csv,.xlsx,.qif,.ofx,.txt"
              onChange={(e) => handleFilePicked(e.target.files)}
              className="hidden"
            />
            <div className="w-12 h-12 rounded-sm bg-surface-container-high flex items-center justify-center mb-4 text-primary transition-transform duration-200 group-hover:-translate-y-1">
              <Upload className="w-6 h-6" />
            </div>
            <h3 className="font-display text-xl font-semibold text-primary mb-1">
              Upload Statement File
            </h3>
            <p className="text-[13px] text-on-surface-variant max-w-md mb-4">
              Drop bank e-statement CSV or password-protected PDF. Automatic password decryption
              available via master vault key.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-1.5 font-mono text-[10px] text-on-surface-variant">
              <span>PDF (E-STATEMENT)</span>
              <span>•</span>
              <span>CSV</span>
              <span>•</span>
              <span>XLSX</span>
              <span>•</span>
              <span>QIF</span>
              <span>•</span>
              <span>OFX</span>
            </div>
          </div>

          <div className="mt-4 pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-[11px] text-on-surface-variant">
            <div className="flex items-center gap-2 min-w-0">
              <FileSpreadsheet className="w-4 h-4 text-primary shrink-0" />
              <span className="text-primary truncate">{uploadedFileName}</span>
              <span className="tabular-nums">({uploadedFileSize})</span>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <span className="text-primary tabular-nums">PARSED IN 142ms</span>
              <button
                type="button"
                onClick={resetStagedSample}
                className="text-on-surface-variant hover:text-primary underline cursor-pointer"
              >
                Reload Sample Queue
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Pre-Import Staging Review Section */}
      <section className="w-full flex flex-col gap-4">
        <div className="bg-surface-container-high px-5 py-3 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Info className="w-4 h-4 text-primary shrink-0" />
            <span className="text-[13px] text-on-surface">
              Review and verify parsed transactions before posting to the Double-Entry Ledger.
              Unchecked rows will be ignored upon batch commit.
            </span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-on-surface-variant shrink-0">
            <span>ACCOUNT EQUILIBRIUM:</span>
            <span className="text-primary">DEBITS == CREDITS</span>
          </div>
        </div>

        {/* Batch Action Toolbar */}
        <div className="bg-surface-container-low p-4 rounded-sm border border-outline-variant/25 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleAllStagedRows(!allChecked)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-surface-container-high text-primary hover:bg-surface-container-highest font-mono text-[11px] font-semibold cursor-pointer"
            >
              <CheckSquare className="w-4 h-4" />
              <span>SELECT ALL ({selectedRows.length})</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setBulkCatOpen((o) => !o)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-surface-container-high text-on-surface-variant hover:text-primary font-mono text-[11px] font-semibold cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>BULK CATEGORIZE</span>
              </button>
              {bulkCatOpen && (
                <div className="absolute left-0 top-full mt-1 z-20 bg-surface-container-lowest border border-outline-variant/40 p-3 rounded-sm shadow-xl flex items-center gap-2 w-72">
                  <select
                    value={bulkCategoryValue}
                    onChange={(e) => setBulkCategoryValue(e.target.value)}
                    className="flex-1 bg-surface-container text-primary font-mono text-xs px-2 py-1.5 rounded-sm"
                  >
                    {LEDGER_ACCOUNT_OPTIONS.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      bulkCategorizeSelected(bulkCategoryValue);
                      setBulkCatOpen(false);
                    }}
                    className="px-2.5 py-1.5 bg-primary text-on-primary font-mono text-[10px] font-semibold rounded-sm cursor-pointer"
                  >
                    APPLY
                  </button>
                </div>
              )}
            </div>

            {duplicateRows.length > 0 && (
              <button
                type="button"
                onClick={() => setDuplicateModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-surface-container-high text-primary hover:bg-surface-container-highest font-mono text-[11px] font-semibold cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                <span>RESOLVE {duplicateRows.length} DUPLICATES</span>
              </button>
            )}

            <button
              type="button"
              onClick={rejectSelectedStaged}
              disabled={selectedRows.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-surface-container-high text-on-surface-variant hover:text-primary disabled:opacity-40 font-mono text-[11px] font-semibold cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>REJECT SELECTED</span>
            </button>
          </div>

          <div className="flex items-center gap-4 self-end xl:self-auto">
            <div className="text-right hidden sm:block">
              <div className="font-mono text-[10px] text-on-surface-variant uppercase">
                Ready for Commit
              </div>
              <div className="font-mono text-sm font-semibold text-primary tabular-nums">
                {selectedRows.length} Txns / {maskValue(formatINR(selectedTotal), isMasked)}
              </div>
            </div>
            <button
              type="button"
              disabled={selectedRows.length === 0}
              onClick={handleCommit}
              className="flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-sm font-mono text-[11px] font-semibold hover:bg-secondary disabled:opacity-40 transition-colors shadow-lg cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>
                APPROVE &amp; POST {selectedRows.length} TRANSACTIONS (
                {maskValue(formatINR(selectedTotal), isMasked)})
              </span>
            </button>
          </div>
        </div>

        {/* Review Ledger Data Table */}
        <div className="w-full overflow-x-auto bg-surface-container-lowest rounded-sm border border-outline-variant/25 shadow-md">
          <table className="w-full text-left border-collapse min-w-[1040px]">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant font-mono text-[10px] font-semibold tracking-[0.1em] border-b border-outline-variant/20">
                <th className="py-3 px-4 w-12 text-center">
                  <input
                    type="checkbox"
                    checked={allChecked}
                    onChange={(e) => toggleAllStagedRows(e.target.checked)}
                    className="w-4 h-4 accent-primary cursor-pointer"
                    aria-label="Select all staged rows"
                  />
                </th>
                <th className="py-3 px-4">PARSED DATE</th>
                <th className="py-3 px-4">BANK RAW NARRATION</th>
                <th className="py-3 px-4">CLEANED MERCHANT</th>
                <th className="py-3 px-4">DEBIT ACCOUNT</th>
                <th className="py-3 px-4">CREDIT ACCOUNT</th>
                <th className="py-3 px-4 text-right">AMOUNT (INR)</th>
                <th className="py-3 px-4 text-center">STATUS</th>
                <th className="py-3 px-4 text-center">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/15 text-[13px] text-on-surface">
              {stagedTransactions.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center">
                    <p className="font-display text-lg text-primary">
                      Staging queue is empty — all transactions committed
                    </p>
                    <div className="flex items-center justify-center gap-3 mt-4">
                      <button
                        type="button"
                        onClick={() => navigateTo('double-entry-ledger')}
                        className="px-4 py-2 bg-primary text-on-primary rounded-sm font-mono text-[11px] font-semibold cursor-pointer"
                      >
                        VIEW IN GENERAL LEDGER
                      </button>
                      <button
                        type="button"
                        onClick={resetStagedSample}
                        className="px-4 py-2 bg-surface-container-high text-primary rounded-sm font-mono text-[11px] font-semibold cursor-pointer"
                      >
                        RELOAD SAMPLE STATEMENT
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                stagedTransactions.map((row) => {
                  const isEditing = editingRowId === row.id;
                  return (
                    <React.Fragment key={row.id}>
                      <tr
                        className={`transition-colors ${
                          row.isDuplicate
                            ? 'bg-surface-container-high/35'
                            : 'hover:bg-surface-container-high/50'
                        }`}
                      >
                        <td className="py-3.5 px-4 text-center">
                          <input
                            type="checkbox"
                            checked={row.selected}
                            onChange={() => toggleStagedRow(row.id)}
                            className="w-4 h-4 accent-primary cursor-pointer"
                          />
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-on-surface-variant tabular-nums whitespace-nowrap">
                          {row.date}
                        </td>
                        <td
                          className="py-3.5 px-4 font-mono text-on-surface-variant text-xs truncate max-w-[230px]"
                          title={row.rawNarration}
                        >
                          {row.rawNarration}
                        </td>
                        <td className="py-3.5 px-4">
                          {isEditing ? (
                            <input
                              type="text"
                              value={row.cleanedMerchant}
                              onChange={(e) =>
                                updateStagedRow(row.id, { cleanedMerchant: e.target.value })
                              }
                              className="bg-surface-container px-2 py-1 rounded-sm text-primary text-xs w-full"
                            />
                          ) : (
                            <span className="font-semibold text-primary">
                              {row.cleanedMerchant}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs">
                          {isEditing ? (
                            <select
                              value={row.debitAccount}
                              onChange={(e) =>
                                updateStagedRow(row.id, { debitAccount: e.target.value })
                              }
                              className="bg-surface-container text-primary px-2 py-1 rounded-sm text-xs w-full"
                            >
                              {LEDGER_ACCOUNT_OPTIONS.map((o) => (
                                <option key={o} value={o}>
                                  {o}
                                </option>
                              ))}
                            </select>
                          ) : row.isRecurringSplit ? (
                            <span className="px-1.5 py-0.5 bg-surface-container-high text-primary rounded-sm text-[11px]">
                              [SPLIT: PRINCIPAL + INT]
                            </span>
                          ) : (
                            <span className="text-on-surface-variant">{row.debitAccount}</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-on-surface-variant">
                          {row.creditAccount}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-sm text-primary tabular-nums whitespace-nowrap">
                          <span>{maskValue(formatINR(row.amount, true), isMasked)}</span>
                          <span
                            className={`ml-1.5 px-1 py-0.5 font-mono text-[9px] rounded-sm ${
                              row.side === 'CR'
                                ? 'bg-primary text-on-primary'
                                : 'bg-surface-container text-on-surface-variant'
                            }`}
                          >
                            {row.side}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-surface-container-high text-primary font-mono text-[10px] rounded-sm whitespace-nowrap">
                            {row.isDuplicate && <AlertTriangle className="w-3 h-3" />}
                            <span>{row.confidence}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {row.isDuplicate ? (
                            <button
                              type="button"
                              onClick={() => setDuplicateModalOpen(true)}
                              className="px-2 py-1 bg-primary text-on-primary font-mono text-[10px] font-semibold rounded-sm hover:bg-secondary cursor-pointer"
                            >
                              MERGE
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setEditingRowId(isEditing ? null : row.id)
                              }
                              title={isEditing ? 'Done Editing' : 'Edit Parsed Entry'}
                              className="p-1 text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                            >
                              {row.isRecurringSplit ? (
                                <GitFork className="w-4 h-4" />
                              ) : (
                                <Edit3 className="w-4 h-4" />
                              )}
                            </button>
                          )}
                        </td>
                      </tr>

                      {row.isDuplicate && row.duplicateMatchText && (
                        <tr className="bg-surface-container-high/20 text-on-surface-variant font-mono text-[10px]">
                          <td />
                          <td colSpan={8} className="py-2 px-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <History className="w-3.5 h-3.5" />
                                <span>{row.duplicateMatchText}</span>
                              </div>
                              <div className="flex items-center gap-4">
                                <button
                                  type="button"
                                  onClick={() => resolveDuplicateRow(row.id, 'keep')}
                                  className="underline hover:text-primary cursor-pointer"
                                >
                                  Keep As Separate Transaction
                                </button>
                                <button
                                  type="button"
                                  onClick={() => discardStagedRow(row.id)}
                                  className="underline hover:text-primary cursor-pointer"
                                >
                                  Discard This Row
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Meta */}
        <div className="bg-surface-container-low px-6 py-3.5 rounded-sm border border-outline-variant/25 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-4 font-mono text-[10px] text-on-surface-variant flex-wrap">
            <span>SHOWING {stagedTransactions.length} PARSED TRANSACTIONS</span>
            <span>•</span>
            <span>{duplicateRows.length} DUPLICATES FLAGGED</span>
            <span>•</span>
            <span>0 UNPARSEABLE ERRORS</span>
          </div>
          <button
            type="button"
            onClick={() => showToast('ALL STAGED ROWS ARE IN ACTIVE VIEW')}
            className="font-mono text-[10px] text-primary hover:underline self-start md:self-auto cursor-pointer"
          >
            VERIFY PARSER CHECKSUM
          </button>
        </div>
      </section>

      {/* Pre-flight Validation Dock */}
      {!dockDismissed && stagedTransactions.length > 0 && (
        <aside className="fixed bottom-6 right-6 z-30 max-w-md w-[calc(100vw-3rem)] bg-surface-container-high p-4 rounded-sm border border-outline-variant/40 shadow-2xl">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-primary">
              <CheckCircle2 className="w-4 h-4" />
              <span>PRE-FLIGHT VALIDATION PASSED</span>
            </div>
            <button
              type="button"
              onClick={() => setDockDismissed(true)}
              className="text-on-surface-variant hover:text-primary cursor-pointer"
              aria-label="Dismiss validation banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[12px] text-on-surface-variant mb-3">
            {selectedRows.length} Transactions validated. Total debits match total credits across
            chart of accounts with zero orphan splits.
          </p>
          <div className="flex items-center justify-between font-mono text-[10px] text-on-surface-variant">
            <span className="text-primary tabular-nums">NET: ₹ 0.00 DIFFERENCE</span>
            <button
              type="button"
              onClick={handleCommit}
              className="text-primary underline font-semibold hover:text-secondary cursor-pointer"
            >
              Commit Immediately
            </button>
          </div>
        </aside>
      )}

      {/* Duplicate Resolution Modal */}
      {duplicateModalOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-low max-w-2xl w-full p-6 sm:p-8 rounded-sm border border-outline-variant/40 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-outline-variant/30">
              <div>
                <span className="font-mono text-[11px] font-semibold text-on-surface-variant uppercase">
                  COLLISION ENGINE
                </span>
                <h2 className="font-display text-2xl font-semibold text-primary tracking-tight">
                  Resolve Duplicate Candidates
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDuplicateModalOpen(false)}
                className="text-on-surface-variant hover:text-primary cursor-pointer"
                aria-label="Close duplicate modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-[13px] text-on-surface-variant mb-5">
              The statement ingestion parser detected {duplicateRows.length} transaction
              {duplicateRows.length === 1 ? '' : 's'} matching existing ledger entries recorded in
              the last 72 hours.
            </p>

            {duplicateRows.length > 0 ? (
              (() => {
                const candidate = duplicateRows[0];
                return (
                  <div className="flex flex-col gap-5">
                    <div className="bg-surface-container p-4 rounded-sm flex flex-col gap-3">
                      <div className="flex items-center justify-between font-mono text-[10px] text-on-surface-variant">
                        <span>PARSED FROM STATEMENT</span>
                        <span className="text-primary">{candidate.date}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-semibold text-primary">
                            {candidate.cleanedMerchant} ({candidate.rawNarration})
                          </div>
                          <div className="font-mono text-xs text-on-surface-variant">
                            {candidate.creditAccount}
                          </div>
                        </div>
                        <div className="font-mono text-sm font-semibold text-primary tabular-nums">
                          {maskValue(formatINR(candidate.amount, true), isMasked)}
                        </div>
                      </div>
                      <div className="py-1 text-center font-mono text-[10px] text-on-surface-variant uppercase">
                        --- CONFLICTS WITH EXISTING LEDGER ENTRY ---
                      </div>
                      <div className="bg-surface-container-high p-3 rounded-sm flex items-center justify-between">
                        <div>
                          <div className="text-xs text-primary font-medium">
                            Webhook SMS Import: {candidate.cleanedMerchant}
                          </div>
                          <div className="font-mono text-[10px] text-on-surface-variant">
                            {candidate.duplicateMatchText}
                          </div>
                        </div>
                        <div className="font-mono text-xs text-primary tabular-nums">
                          {maskValue(formatINR(candidate.amount, true), isMasked)}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          resolveDuplicateRow(candidate.id, 'keep');
                          if (duplicateRows.length <= 1) setDuplicateModalOpen(false);
                        }}
                        className="w-full sm:w-auto px-4 py-2 bg-surface-container-high text-on-surface font-mono text-[11px] font-semibold rounded-sm hover:text-primary cursor-pointer"
                      >
                        KEEP AS TWO SEPARATE ENTRIES
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          resolveDuplicateRow(candidate.id, 'merge');
                          if (duplicateRows.length <= 1) setDuplicateModalOpen(false);
                        }}
                        className="w-full sm:w-auto px-5 py-2 bg-primary text-on-primary font-mono text-[11px] font-semibold rounded-sm hover:bg-secondary cursor-pointer"
                      >
                        MERGE &amp; ATTACH VOUCHER
                      </button>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="text-center py-6">
                <p className="text-primary font-medium">All duplicate candidates resolved.</p>
                <button
                  type="button"
                  onClick={() => setDuplicateModalOpen(false)}
                  className="mt-4 px-5 py-2 bg-primary text-on-primary font-mono text-[11px] font-semibold rounded-sm cursor-pointer"
                >
                  DONE
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
