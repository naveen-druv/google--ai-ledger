import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  INITIAL_ACCOUNTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BUDGET_CATEGORIES,
  INITIAL_COA_REGISTRY,
  INITIAL_CREDENTIALS,
  INITIAL_JOURNAL_ENTRIES,
  INITIAL_SESSIONS,
  INITIAL_STAGED_TRANSACTIONS,
} from '../data/initialData';
import {
  ActiveSession,
  AuthCredential,
  BudgetCategory,
  CoaRegistryRow,
  FinancialAccount,
  JournalEntry,
  JournalEntryType,
  JournalLeg,
  SecurityAuditLog,
  StagedTransaction,
  ViewPath,
} from '../types/ledger';
import { formatINR, formatShortDate } from '../utils/formatters';

interface NewTransactionInput {
  date?: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  narrative: string;
  type?: JournalEntryType;
}

interface NewSplitVoucherInput {
  date: string;
  voucherNo: string;
  narrative: string;
  debitLegs: JournalLeg[];
  creditLegs: JournalLeg[];
}

interface NewAccountInput {
  institutionName: string;
  kind: FinancialAccount['kind'];
  name: string;
  numberLabel: string;
  balance: number;
  limitOrSanction?: number;
  ratePercent?: number;
  dueLabel?: string;
}

interface NewCategoryInput {
  name: string;
  groupId: BudgetCategory['groupId'];
  accountingSide: 'debit' | 'credit';
  monthlyCap: number;
  taxProvision: string;
  glyph: string;
}

interface LedgerContextValue {
  activeView: ViewPath;
  navigateTo: (view: ViewPath, opts?: { accountFilter?: string }) => void;
  ledgerAccountFilter: string;
  setLedgerAccountFilter: (val: string) => void;

  theme: 'dark' | 'light';
  toggleTheme: () => void;

  isMasked: boolean;
  toggleMask: () => void;
  defaultMaskedOnLaunch: boolean;
  setDefaultMaskedOnLaunch: (val: boolean) => void;
  autoLockMinutes: string;
  setAutoLockMinutes: (val: string) => void;

  sidebarCollapsed: boolean;
  setSidebarCollapsed: (val: boolean) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (val: boolean) => void;

  txDrawerOpen: boolean;
  openTxDrawer: () => void;
  closeTxDrawer: () => void;

  splitVoucherOpen: boolean;
  openSplitVoucher: () => void;
  closeSplitVoucher: () => void;

  prepaymentModalOpen: boolean;
  openPrepaymentModal: () => void;
  closePrepaymentModal: () => void;

  emiCalendarOpen: boolean;
  openEmiCalendar: () => void;
  closeEmiCalendar: () => void;

  accounts: FinancialAccount[];
  addAccount: (input: NewAccountInput) => void;
  payCreditCard: (accountId: string, sourceSavingsId: string) => void;
  reconcileInstitution: (institutionName: string) => void;

  journalEntries: JournalEntry[];
  postSimpleTransaction: (input: NewTransactionInput) => void;
  postSplitVoucher: (input: NewSplitVoucherInput) => void;

  stagedTransactions: StagedTransaction[];
  uploadedFileName: string;
  uploadedFileSize: string;
  setUploadedStatementFile: (name: string, size: string, rows: StagedTransaction[]) => void;
  resetStagedSample: () => void;
  toggleStagedRow: (id: string) => void;
  toggleAllStagedRows: (checked: boolean) => void;
  updateStagedRow: (id: string, patch: Partial<StagedTransaction>) => void;
  discardStagedRow: (id: string) => void;
  resolveDuplicateRow: (id: string, action: 'merge' | 'keep' | 'discard') => void;
  bulkCategorizeSelected: (debitAccount: string) => void;
  rejectSelectedStaged: () => void;
  commitStagedTransactions: () => number;

  budgetCategories: BudgetCategory[];
  coaRegistry: CoaRegistryRow[];
  addBudgetCategory: (input: NewCategoryInput) => void;

  credentials: AuthCredential[];
  addCredential: (name: string, subtitle: string) => void;
  rotateMasterKey: () => void;

  sessions: ActiveSession[];
  revokeSession: (id: string) => void;
  revokeAllOtherSessions: () => void;

  auditLogs: SecurityAuditLog[];
  addAuditLog: (entry: Omit<SecurityAuditLog, 'id'>) => void;

  netWorth: number;
  grossAssets: number;
  totalLiabilities: number;
  journalBalancedTotal: number;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const LedgerContext = createContext<LedgerContextValue | null>(null);

function inferEntryType(dr: string, cr: string): JournalEntryType {
  if (dr.startsWith('Expenses:')) return 'expense';
  if (cr.startsWith('Revenue:') || cr.startsWith('Income:')) return 'income';
  if (dr.startsWith('Liabilities:')) return 'liability';
  return 'transfer';
}

export const LedgerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeView, setActiveView] = useState<ViewPath>('overview');
  const [ledgerAccountFilter, setLedgerAccountFilter] = useState<string>('ALL');

  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isMasked, setIsMasked] = useState<boolean>(false);
  const [defaultMaskedOnLaunch, setDefaultMaskedOnLaunch] = useState<boolean>(true);
  const [autoLockMinutes, setAutoLockMinutes] = useState<string>('15 MIN');

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);

  const [txDrawerOpen, setTxDrawerOpen] = useState<boolean>(false);
  const [splitVoucherOpen, setSplitVoucherOpen] = useState<boolean>(false);
  const [prepaymentModalOpen, setPrepaymentModalOpen] = useState<boolean>(false);
  const [emiCalendarOpen, setEmiCalendarOpen] = useState<boolean>(false);

  const [accounts, setAccounts] = useState<FinancialAccount[]>(INITIAL_ACCOUNTS);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(INITIAL_JOURNAL_ENTRIES);
  const [stagedTransactions, setStagedTransactions] = useState<StagedTransaction[]>(
    INITIAL_STAGED_TRANSACTIONS
  );
  const [uploadedFileName, setUploadedFileName] = useState<string>('Axis_Magnus_Oct2024_Stmt.pdf');
  const [uploadedFileSize, setUploadedFileSize] = useState<string>('482 KB');

  const [budgetCategories, setBudgetCategories] = useState<BudgetCategory[]>(
    INITIAL_BUDGET_CATEGORIES
  );
  const [coaRegistry, setCoaRegistry] = useState<CoaRegistryRow[]>(INITIAL_COA_REGISTRY);
  const [credentials, setCredentials] = useState<AuthCredential[]>(INITIAL_CREDENTIALS);
  const [sessions, setSessions] = useState<ActiveSession[]>(INITIAL_SESSIONS);
  const [auditLogs, setAuditLogs] = useState<SecurityAuditLog[]>(INITIAL_AUDIT_LOGS);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      showToast(next === 'dark' ? 'DARK MODE ACTIVE' : 'LIGHT MODE ACTIVE');
      return next;
    });
  }, [showToast]);

  const toggleMask = useCallback(() => {
    setIsMasked((prev) => {
      const next = !prev;
      showToast(next ? 'PRIVACY MASKING ENABLED' : 'PRIVACY MASKING DISABLED');
      return next;
    });
  }, [showToast]);

  const navigateTo = useCallback(
    (view: ViewPath, opts?: { accountFilter?: string }) => {
      setActiveView(view);
      setMobileNavOpen(false);
      if (opts?.accountFilter !== undefined) {
        setLedgerAccountFilter(opts.accountFilter);
      } else if (view !== 'double-entry-ledger') {
        setLedgerAccountFilter('ALL');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  // Global keyboard shortcuts (P for Privacy, Cmd/Ctrl+K for Quick Entry, Escape for overlays)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isInput = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (e.key === 'Escape') {
        setTxDrawerOpen(false);
        setSplitVoucherOpen(false);
        setPrepaymentModalOpen(false);
        setEmiCalendarOpen(false);
        setMobileNavOpen(false);
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setTxDrawerOpen((prev) => !prev);
        return;
      }

      if ((e.key === 'p' || e.key === 'P') && !isInput && !e.metaKey && !e.ctrlKey) {
        toggleMask();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleMask]);

  const addAuditLog = useCallback((entry: Omit<SecurityAuditLog, 'id'>) => {
    setAuditLogs((prev) => [
      { ...entry, id: `aud-${Date.now()}` },
      ...prev,
    ]);
  }, []);

  const postSimpleTransaction = useCallback(
    (input: NewTransactionInput) => {
      const amt = Math.abs(Number(input.amount) || 0);
      if (amt <= 0) return;
      const dateStr = input.date || new Date().toISOString().slice(0, 10);
      const txId = `TXN_${Math.floor(995000 + Math.random() * 4999)}`;
      const type = input.type || inferEntryType(input.debitAccount, input.creditAccount);

      const newEntry: JournalEntry = {
        id: `j-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        txId,
        date: dateStr,
        displayDate: formatShortDate(dateStr),
        narrative: input.narrative.trim() || 'Manual Journal Posting',
        counterpartySub: `${input.debitAccount} ← ${input.creditAccount}`,
        type,
        categoryTag:
          type === 'expense'
            ? 'EXPENSE'
            : type === 'income'
            ? 'INCOME'
            : type === 'liability'
            ? 'LIABILITY'
            : 'TRANSFER',
        categorySub: 'Direct Entry',
        auditRef: `VCH-${Math.floor(1000 + Math.random() * 8999)}`,
        status: 'POSTED',
        debitLegs: [
          {
            id: `dl-${Date.now()}`,
            side: 'debit',
            account: input.debitAccount,
            amount: amt,
          },
        ],
        creditLegs: [
          {
            id: `cl-${Date.now()}`,
            side: 'credit',
            account: input.creditAccount,
            amount: amt,
          },
        ],
      };

      setJournalEntries((prev) => [newEntry, ...prev]);

      // Sync account balances cleanly
      setAccounts((prev) =>
        prev.map((acc) => {
          let nextBal = acc.balance;
          if (acc.id === 'AXIS-4829') {
            if (input.creditAccount.includes('Axis Savings')) nextBal = Math.max(0, nextBal - amt);
            if (input.debitAccount.includes('Axis Savings')) nextBal += amt;
          }
          if (acc.id === 'ICICI-7712') {
            if (input.creditAccount.includes('ICICI Savings')) nextBal = Math.max(0, nextBal - amt);
            if (input.debitAccount.includes('ICICI Savings')) nextBal += amt;
          }
          if (acc.id === 'AXIS-1092') {
            if (input.creditAccount.includes('Axis Magnus')) nextBal += amt;
            if (input.debitAccount.includes('Axis Magnus')) nextBal = Math.max(0, nextBal - amt);
          }
          if (acc.id === 'ICICI-9014') {
            if (input.creditAccount.includes('ICICI Emeralde')) nextBal += amt;
            if (input.debitAccount.includes('ICICI Emeralde')) nextBal = Math.max(0, nextBal - amt);
          }
          if (nextBal !== acc.balance) {
            return {
              ...acc,
              balance: nextBal,
              subLedgerRows: [
                {
                  date: formatShortDate(dateStr).toUpperCase(),
                  desc: newEntry.narrative,
                  code: newEntry.auditRef,
                  dr: input.debitAccount.includes(acc.name.split(' ')[0]) ? formatINR(amt) : '-',
                  cr: input.creditAccount.includes(acc.name.split(' ')[0]) ? formatINR(amt) : '-',
                  status: '[POSTED]',
                },
                ...acc.subLedgerRows,
              ],
            };
          }
          return acc;
        })
      );

      // Update budget spend if expense category matches
      if (type === 'expense') {
        setBudgetCategories((prev) =>
          prev.map((cat) => {
            const drLower = input.debitAccount.toLowerCase();
            if (
              (drLower.includes('groceries') && cat.coaCode.includes('1002')) ||
              (drLower.includes('dining') && cat.coaCode.includes('1004')) ||
              (drLower.includes('utilities') && cat.coaCode.includes('1008')) ||
              (drLower.includes('travel') && cat.coaCode.includes('3001'))
            ) {
              const newSpent = cat.spent + amt;
              const pct = Math.round((newSpent / cat.monthlyCap) * 100);
              return {
                ...cat,
                spent: newSpent,
                statusBadge: pct >= 90 ? `${pct}% THRESHOLD` : `${pct}% BURN`,
                warningThreshold: pct >= 90,
              };
            }
            return cat;
          })
        );
      }

      addAuditLog({
        title: `Journal Voucher Posted (${newEntry.txId})`,
        badge: 'POSTED',
        detail: `${newEntry.narrative} • ${formatINR(amt, true)}`,
        timestamp: 'JUST NOW',
        device: 'MacBook Pro 16"',
        icon: 'balance',
      });
    },
    [addAuditLog]
  );

  const postSplitVoucher = useCallback(
    (input: NewSplitVoucherInput) => {
      const totalDr = input.debitLegs.reduce((s, l) => s + l.amount, 0);
      const totalCr = input.creditLegs.reduce((s, l) => s + l.amount, 0);
      if (Math.abs(totalDr - totalCr) > 0.01 || totalDr <= 0) return;

      const txId = `TXN_${Math.floor(995000 + Math.random() * 4999)}`;
      const newEntry: JournalEntry = {
        id: `j-${Date.now()}`,
        txId,
        date: input.date,
        displayDate: formatShortDate(input.date),
        narrative: input.narrative.trim() || 'Compound Split Voucher',
        counterpartySub: `Multi-Leg Voucher • ${input.debitLegs.length} DR / ${input.creditLegs.length} CR`,
        type: inferEntryType(
          input.debitLegs[0]?.account || '',
          input.creditLegs[0]?.account || ''
        ),
        categoryTag: 'COMPOUND SPLIT',
        categorySub: `${input.debitLegs.length + input.creditLegs.length} Legs`,
        auditRef: input.voucherNo,
        status: 'POSTED',
        debitLegs: input.debitLegs,
        creditLegs: input.creditLegs,
      };

      setJournalEntries((prev) => [newEntry, ...prev]);
      addAuditLog({
        title: `Split Voucher Committed (${input.voucherNo})`,
        badge: 'BALANCED',
        detail: `${input.narrative} • ${formatINR(totalDr, true)}`,
        timestamp: 'JUST NOW',
        device: 'MacBook Pro 16"',
        icon: 'balance',
      });
      showToast(`SPLIT VOUCHER ${input.voucherNo} POSTED`);
    },
    [addAuditLog, showToast]
  );

  const addAccount = useCallback(
    (input: NewAccountInput) => {
      const abbr = input.institutionName
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      const isLiability =
        input.kind === 'credit_card' ||
        input.kind === 'personal_loan' ||
        input.kind === 'auto_loan' ||
        input.kind === 'home_loan';

      const instId = input.institutionName.toLowerCase().replace(/[^a-z0-9]/g, '-');
      const newAcc: FinancialAccount = {
        id: `${abbr}-${Math.floor(1000 + Math.random() * 8999)}`,
        institutionId:
          input.institutionName === 'Axis Bank'
            ? 'axis'
            : input.institutionName === 'ICICI Bank'
            ? 'icici'
            : input.institutionName === 'LIC Housing'
            ? 'lichfl'
            : instId,
        institutionName:
          input.institutionName === 'Axis Bank'
            ? 'Axis Bank Limited'
            : input.institutionName === 'LIC Housing'
            ? 'LIC Housing Finance Ltd'
            : input.institutionName,
        institutionAbbr: abbr,
        institutionRole: isLiability ? 'CREDIT & TERM FACILITY' : 'LIQUID CAPITAL REPOSITORY',
        kind: input.kind,
        categoryLabel:
          input.kind === 'savings'
            ? 'SAVINGS ACCOUNT'
            : input.kind === 'credit_card'
            ? 'REVOLVING CREDIT LINE'
            : input.kind === 'home_loan'
            ? 'REAL ESTATE MORTGAGE'
            : 'TERM INSTRUMENT',
        name: input.name.trim() || 'New Ledger Account',
        numberLabel: input.numberLabel.trim() || 'A/C •••• 6192',
        ledgerCode: isLiability ? `LIA-${Math.floor(2100 + Math.random() * 800)}` : `L-${Math.floor(1050 + Math.random() * 800)}`,
        balance: input.balance,
        limitOrSanction: input.limitOrSanction,
        ratePercent: input.ratePercent,
        rateLabel: input.ratePercent ? `${input.ratePercent.toFixed(2)}% p.a.` : undefined,
        dueLabel: input.dueLabel,
        footerLeft: isLiability ? 'STATUS: ACTIVE FACILITY' : 'LEDGER: SYNCHRONIZED',
        footerRight: 'DETAILS →',
        isLiability,
        subLedgerRows: [
          {
            date: 'TODAY',
            desc: 'Opening Ledger Initialization Entry',
            code: 'OPEN-BAL',
            dr: isLiability ? '-' : formatINR(input.balance),
            cr: isLiability ? formatINR(input.balance) : '-',
            status: '[POSTED]',
          },
        ],
      };

      setAccounts((prev) => [...prev, newAcc]);
      addAuditLog({
        title: `Provisioned ${newAcc.name}`,
        badge: 'REGISTERED',
        detail: `${newAcc.institutionName} • Opening ${formatINR(newAcc.balance)}`,
        timestamp: 'JUST NOW',
        device: 'MacBook Pro 16"',
        icon: 'sync',
      });
      showToast(`PROVISIONED ${newAcc.name.toUpperCase()}`);
    },
    [addAuditLog, showToast]
  );

  const payCreditCard = useCallback(
    (accountId: string, sourceSavingsId: string) => {
      const card = accounts.find((a) => a.id === accountId);
      if (!card || card.balance <= 0) {
        showToast('NO OUTSTANDING STATEMENT DUE');
        return;
      }
      const payAmt = card.balance;
      const sourceAcc = accounts.find((a) => a.id === sourceSavingsId);

      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id === accountId) {
            return {
              ...acc,
              balance: 0,
              dueLabel: 'SETTLED',
              subLedgerRows: [
                {
                  date: 'TODAY',
                  desc: `Full Statement Clearance via ${sourceAcc?.name || 'Axis Savings'}`,
                  code: 'AST-1010',
                  dr: formatINR(payAmt),
                  cr: '-',
                  status: '[RECONCILED]',
                },
                ...acc.subLedgerRows,
              ],
            };
          }
          if (acc.id === sourceSavingsId) {
            return {
              ...acc,
              balance: Math.max(0, acc.balance - payAmt),
              subLedgerRows: [
                {
                  date: 'TODAY',
                  desc: `${card.name} Statement Settlement`,
                  code: card.ledgerCode,
                  dr: '-',
                  cr: formatINR(payAmt),
                  status: '[RECONCILED]',
                },
                ...acc.subLedgerRows,
              ],
            };
          }
          return acc;
        })
      );

      const newEntry: JournalEntry = {
        id: `j-${Date.now()}`,
        txId: `TXN_${Math.floor(995000 + Math.random() * 4999)}`,
        date: new Date().toISOString().slice(0, 10),
        displayDate: formatShortDate(new Date().toISOString().slice(0, 10)),
        narrative: `${card.name} Statement Settlement`,
        counterpartySub: `Settled via ${sourceAcc?.name || 'Axis Priority Savings'}`,
        type: 'liability',
        categoryTag: 'LIABILITY',
        categorySub: 'Card Payout',
        auditRef: `UTR-${Math.floor(100000 + Math.random() * 899999)}`,
        status: 'RECONCILED',
        debitLegs: [
          {
            id: `dl-${Date.now()}`,
            side: 'debit',
            account: `Liabilities:${card.name}`,
            amount: payAmt,
          },
        ],
        creditLegs: [
          {
            id: `cl-${Date.now()}`,
            side: 'credit',
            account: `Assets:${sourceAcc?.name || 'Axis Savings'}`,
            amount: payAmt,
          },
        ],
      };

      setJournalEntries((prev) => [newEntry, ...prev]);
      showToast(`SETTLED ${formatINR(payAmt)} FOR ${card.name.toUpperCase()}`);
    },
    [accounts, showToast]
  );

  const reconcileInstitution = useCallback(
    (institutionName: string) => {
      showToast(`RECONCILED ${institutionName.toUpperCase()} — ZERO DIFF`);
      addAuditLog({
        title: `${institutionName} Ledger Reconcile`,
        badge: 'BALANCED',
        detail: 'Double-entry sub-ledgers verified against statement balances',
        timestamp: 'JUST NOW',
        device: 'MacBook Pro 16"',
        icon: 'balance',
      });
    },
    [addAuditLog, showToast]
  );

  // Import Statements handlers
  const setUploadedStatementFile = useCallback(
    (name: string, size: string, rows: StagedTransaction[]) => {
      setUploadedFileName(name);
      setUploadedFileSize(size);
      setStagedTransactions(rows);
      showToast(`PARSED ${rows.length} ROWS FROM ${name.toUpperCase()}`);
    },
    [showToast]
  );

  const resetStagedSample = useCallback(() => {
    setUploadedFileName('Axis_Magnus_Oct2024_Stmt.pdf');
    setUploadedFileSize('482 KB');
    setStagedTransactions(INITIAL_STAGED_TRANSACTIONS);
    showToast('RESTORED SAMPLE STATEMENT STAGING QUEUE');
  }, [showToast]);

  const toggleStagedRow = useCallback((id: string) => {
    setStagedTransactions((prev) =>
      prev.map((row) => (row.id === id ? { ...row, selected: !row.selected } : row))
    );
  }, []);

  const toggleAllStagedRows = useCallback((checked: boolean) => {
    setStagedTransactions((prev) => prev.map((row) => ({ ...row, selected: checked })));
  }, []);

  const updateStagedRow = useCallback((id: string, patch: Partial<StagedTransaction>) => {
    setStagedTransactions((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  }, []);

  const discardStagedRow = useCallback(
    (id: string) => {
      setStagedTransactions((prev) => prev.filter((row) => row.id !== id));
      showToast('STAGED ROW DISCARDED');
    },
    [showToast]
  );

  const resolveDuplicateRow = useCallback(
    (id: string, action: 'merge' | 'keep' | 'discard') => {
      if (action === 'discard' || action === 'merge') {
        setStagedTransactions((prev) => prev.filter((r) => r.id !== id));
        showToast(
          action === 'merge'
            ? 'MERGED WITH EXISTING LEDGER VOUCHER'
            : 'DUPLICATE CANDIDATE DISCARDED'
        );
      } else {
        setStagedTransactions((prev) =>
          prev.map((r) =>
            r.id === id
              ? { ...r, isDuplicate: false, selected: true, confidence: 'VERIFIED' }
              : r
          )
        );
        showToast('KEPT AS SEPARATE TRANSACTION');
      }
    },
    [showToast]
  );

  const bulkCategorizeSelected = useCallback(
    (debitAccount: string) => {
      setStagedTransactions((prev) =>
        prev.map((r) => (r.selected ? { ...r, debitAccount } : r))
      );
      showToast(`UPDATED DEBIT ACCOUNT TO ${debitAccount.toUpperCase()}`);
    },
    [showToast]
  );

  const rejectSelectedStaged = useCallback(() => {
    setStagedTransactions((prev) => prev.filter((r) => !r.selected));
    showToast('REJECTED SELECTED STAGED ROWS');
  }, [showToast]);

  const commitStagedTransactions = useCallback(() => {
    const selected = stagedTransactions.filter((r) => r.selected);
    if (selected.length === 0) {
      showToast('SELECT AT LEAST ONE TRANSACTION TO POST');
      return 0;
    }

    const newEntries: JournalEntry[] = selected.map((row, idx) => {
      const type = inferEntryType(row.debitAccount, row.creditAccount);
      return {
        id: `imp-${Date.now()}-${idx}`,
        txId: `TXN_${Math.floor(996000 + idx + Math.random() * 500)}`,
        date: row.date,
        displayDate: formatShortDate(row.date),
        narrative: row.cleanedMerchant,
        counterpartySub: row.rawNarration,
        type,
        categoryTag: type.toUpperCase(),
        categorySub: 'Statement Import',
        auditRef: `IMP-${row.id.toUpperCase()}`,
        status: 'POSTED',
        debitLegs: [
          {
            id: `idl-${idx}`,
            side: 'debit',
            account: row.debitAccount,
            amount: row.amount,
          },
        ],
        creditLegs: [
          {
            id: `icl-${idx}`,
            side: 'credit',
            account: row.creditAccount,
            amount: row.amount,
          },
        ],
      };
    });

    setJournalEntries((prev) => [...newEntries, ...prev]);
    setStagedTransactions((prev) => prev.filter((r) => !r.selected));
    addAuditLog({
      title: `Statement Ingestion Committed (${uploadedFileName})`,
      badge: 'CLEARED',
      detail: `${selected.length} journal transactions mapped & posted`,
      timestamp: 'JUST NOW',
      device: 'MacBook Pro 16"',
      icon: 'upload',
    });
    showToast(`POSTED ${selected.length} TRANSACTIONS TO DOUBLE-ENTRY LEDGER`);
    return selected.length;
  }, [addAuditLog, showToast, stagedTransactions, uploadedFileName]);

  const addBudgetCategory = useCallback(
    (input: NewCategoryInput) => {
      const codeNum = Math.floor(3100 + Math.random() * 800);
      const groupTitleMap: Record<BudgetCategory['groupId'], string> = {
        'group-01': 'Essential Living & Consumption',
        'group-02': 'Debt & Amortized Obligations',
        'group-03': 'Discretionary & Lifestyle',
        'group-04': 'Investments, SIPs & Tax Reserves',
      };
      const tab: BudgetCategory['tab'] =
        input.groupId === 'group-02'
          ? 'liabilities'
          : input.groupId === 'group-04'
          ? 'assets'
          : input.accountingSide === 'credit'
          ? 'income'
          : 'expenses';

      const newCat: BudgetCategory = {
        id: `cat-${Date.now()}`,
        coaCode: `EXP-${codeNum}-USR`,
        name: input.name.trim() || 'New Account Head',
        groupId: input.groupId,
        groupTitle: groupTitleMap[input.groupId],
        tab,
        accountingSide: input.accountingSide,
        taxProvision: input.taxProvision,
        monthlyCap: input.monthlyCap,
        spent: 0,
        statusBadge: '0% BURN',
        metaLeftLabel: 'TAX PROVISION',
        metaLeftValue: input.taxProvision,
        metaRightLabel: 'REMAINING CAP',
        metaRightValue: formatINR(input.monthlyCap),
        glyph: input.glyph,
      };

      setBudgetCategories((prev) => [...prev, newCat]);
      setCoaRegistry((prev) => [
        ...prev,
        {
          code: String(codeNum),
          name: newCat.name,
          type:
            input.accountingSide === 'debit' ? 'Expense (Debit)' : 'Income (Credit)',
          taxRegime: input.taxProvision,
          monthlyCap: input.monthlyCap,
          actualSpent: 0,
          status: '[ACTIVE]',
          tab,
        },
      ]);
      showToast('NEW ACCOUNT HEAD REGISTERED [COA-2025]');
    },
    [showToast]
  );

  const addCredential = useCallback(
    (name: string, subtitle: string) => {
      setCredentials((prev) => [
        ...prev,
        {
          id: `cred-${Date.now()}`,
          name,
          subtitle,
          statusLabel: 'ENROLLED',
          icon: 'fingerprint',
          actionType: 'status',
        },
      ]);
      addAuditLog({
        title: `WebAuthn Credential Enrolled (${name})`,
        badge: 'WEBAUTHN',
        detail: subtitle,
        timestamp: 'JUST NOW',
        device: 'MacBook Pro 16"',
        icon: 'key',
      });
      showToast('NEW HARDWARE CREDENTIAL ENROLLED');
    },
    [addAuditLog, showToast]
  );

  const rotateMasterKey = useCallback(() => {
    setCredentials((prev) =>
      prev.map((c) =>
        c.id === 'cred-2'
          ? { ...c, subtitle: 'Entropy > 94 bits • Last rotated just now' }
          : c
      )
    );
    addAuditLog({
      title: 'Master Vault Key Rotated (Argon2id)',
      badge: 'WEBAUTHN',
      detail: 'New 256-bit ephemeral encryption key sealed',
      timestamp: 'JUST NOW',
      device: 'MacBook Pro 16"',
      icon: 'key',
    });
    showToast('MASTER VAULT KEY ROTATED');
  }, [addAuditLog, showToast]);

  const revokeSession = useCallback(
    (id: string) => {
      setSessions((prev) =>
        prev.map((s) => (s.id === id ? { ...s, revoked: true, activityStatus: 'TERMINATED' } : s))
      );
      addAuditLog({
        title: 'Remote Device Session Terminated',
        badge: 'REVOKED',
        detail: `Session token flushed for endpoint ${id}`,
        timestamp: 'JUST NOW',
        device: 'MacBook Pro 16"',
        icon: 'key',
      });
      showToast('DEVICE SESSION REVOKED');
    },
    [addAuditLog, showToast]
  );

  const revokeAllOtherSessions = useCallback(() => {
    setSessions((prev) =>
      prev.map((s) =>
        s.isCurrent ? s : { ...s, revoked: true, activityStatus: 'TERMINATED' }
      )
    );
    addAuditLog({
      title: 'All Secondary Sessions Revoked',
      badge: 'REVOKED',
      detail: 'Flushed ephemeral cryptographic tokens on remote endpoints',
      timestamp: 'JUST NOW',
      device: 'MacBook Pro 16"',
      icon: 'key',
    });
    showToast('ALL SECONDARY SESSIONS TERMINATED');
  }, [addAuditLog, showToast]);

  // Derived Macro Financials (anchored to baseline wealth + real deltas from account changes)
  const { grossAssets, totalLiabilities, netWorth, journalBalancedTotal } = useMemo(() => {
    // Baseline non-bank assets in portfolio (Mutual Funds & Equity ₹96,10,000 + Real Estate ₹1,00,00,000 - initial bank savings ₹18,40,000 offset)
    const bankAndFdAssets = accounts
      .filter((a) => !a.isLiability)
      .reduce((sum, a) => sum + a.balance, 0);
    // Initial bankAndFdAssets = 14,20,500 + 10,00,000 + 4,19,500 = 28,40,000 (Liquid Savings 18.4L + FD 10L)
    // Plus Equity MF & Real Estate baseline (1,86,10,000) -> Total Assets = 2,14,50,000
    const computedGrossAssets = bankAndFdAssets + 18610000;
    const computedLiabilities = accounts
      .filter((a) => a.isLiability)
      .reduce((sum, a) => sum + a.balance, 0);
    // Initial liabilities = 1,42,800 + 4,20,000 + 7,80,000 + 41,800 + 52,40,000 = 66,24,600
    const computedNetWorth = computedGrossAssets - computedLiabilities;

    const journalDelta = journalEntries.reduce(
      (sum, e) => sum + e.debitLegs.reduce((d, l) => d + l.amount, 0),
      0
    );
    const initialSum = INITIAL_JOURNAL_ENTRIES.reduce(
      (sum, e) => sum + e.debitLegs.reduce((d, l) => d + l.amount, 0),
      0
    );

    return {
      grossAssets: computedGrossAssets,
      totalLiabilities: computedLiabilities,
      netWorth: computedNetWorth,
      journalBalancedTotal: 84210850 + (journalDelta - initialSum),
    };
  }, [accounts, journalEntries]);

  const value: LedgerContextValue = {
    activeView,
    navigateTo,
    ledgerAccountFilter,
    setLedgerAccountFilter,
    theme,
    toggleTheme,
    isMasked,
    toggleMask,
    defaultMaskedOnLaunch,
    setDefaultMaskedOnLaunch,
    autoLockMinutes,
    setAutoLockMinutes,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileNavOpen,
    setMobileNavOpen,
    txDrawerOpen,
    openTxDrawer: () => setTxDrawerOpen(true),
    closeTxDrawer: () => setTxDrawerOpen(false),
    splitVoucherOpen,
    openSplitVoucher: () => setSplitVoucherOpen(true),
    closeSplitVoucher: () => setSplitVoucherOpen(false),
    prepaymentModalOpen,
    openPrepaymentModal: () => setPrepaymentModalOpen(true),
    closePrepaymentModal: () => setPrepaymentModalOpen(false),
    emiCalendarOpen,
    openEmiCalendar: () => setEmiCalendarOpen(true),
    closeEmiCalendar: () => setEmiCalendarOpen(false),
    accounts,
    addAccount,
    payCreditCard,
    reconcileInstitution,
    journalEntries,
    postSimpleTransaction,
    postSplitVoucher,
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
    budgetCategories,
    coaRegistry,
    addBudgetCategory,
    credentials,
    addCredential,
    rotateMasterKey,
    sessions,
    revokeSession,
    revokeAllOtherSessions,
    auditLogs,
    addAuditLog,
    netWorth,
    grossAssets,
    totalLiabilities,
    journalBalancedTotal,
    toastMessage,
    showToast,
  };

  return <LedgerContext.Provider value={value}>{children}</LedgerContext.Provider>;
};

export function useLedger(): LedgerContextValue {
  const ctx = useContext(LedgerContext);
  if (!ctx) throw new Error('useLedger must be used inside LedgerProvider');
  return ctx;
}
