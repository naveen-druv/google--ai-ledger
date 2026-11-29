export type ViewPath =
  | 'overview'
  | 'accounts-and-loans'
  | 'double-entry-ledger'
  | 'import-statements'
  | 'categories-and-budgets'
  | 'security-and-profile';

export type AccountKind =
  | 'savings'
  | 'credit_card'
  | 'personal_loan'
  | 'auto_loan'
  | 'fixed_deposit'
  | 'home_loan';

export interface SubLedgerRow {
  date: string;
  desc: string;
  code: string;
  dr: string;
  cr: string;
  status: string;
}

export interface FinancialAccount {
  id: string;
  institutionId: string;
  institutionName: string;
  institutionAbbr: string;
  institutionRole: string;
  kind: AccountKind;
  categoryLabel: string;
  name: string;
  numberLabel: string;
  ledgerCode: string;
  balance: number;
  limitOrSanction?: number;
  rateLabel?: string;
  ratePercent?: number;
  dueLabel?: string;
  emiAmount?: number;
  tenureText?: string;
  footerLeft: string;
  footerRight: string;
  isLiability: boolean;
  autopayActive?: boolean;
  subLedgerRows: SubLedgerRow[];
}

export type JournalEntryType = 'expense' | 'income' | 'transfer' | 'liability';

export interface JournalLeg {
  id: string;
  side: 'debit' | 'credit';
  account: string;
  memo?: string;
  amount: number;
}

export interface JournalEntry {
  id: string;
  txId: string;
  date: string; // YYYY-MM-DD
  displayDate: string;
  narrative: string;
  counterpartySub: string;
  type: JournalEntryType;
  categoryTag: string;
  categorySub: string;
  auditRef: string;
  status: 'POSTED' | 'CLEARED' | 'RECONCILED' | 'SETTLED';
  debitLegs: JournalLeg[];
  creditLegs: JournalLeg[];
  splitPreviewLines?: string[];
  debitClassNote?: string;
  creditClassNote?: string;
}

export interface StagedTransaction {
  id: string;
  selected: boolean;
  date: string;
  rawNarration: string;
  cleanedMerchant: string;
  merchantIcon: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  side: 'DR' | 'CR';
  confidence: string;
  isDuplicate?: boolean;
  duplicateMatchText?: string;
  isRecurringSplit?: boolean;
}

export type CoaTab = 'expenses' | 'income' | 'assets' | 'liabilities' | 'transfers';

export interface BudgetCategory {
  id: string;
  coaCode: string;
  name: string;
  groupId: 'group-01' | 'group-02' | 'group-03' | 'group-04';
  groupTitle: string;
  tab: CoaTab;
  accountingSide: 'debit' | 'credit';
  taxProvision: string;
  monthlyCap: number;
  spent: number;
  statusBadge: string;
  warningThreshold?: boolean;
  metaLeftLabel: string;
  metaLeftValue: string;
  metaRightLabel?: string;
  metaRightValue?: string;
  glyph: string;
}

export interface CoaRegistryRow {
  code: string;
  name: string;
  type: string;
  taxRegime: string;
  monthlyCap: number;
  actualSpent: number;
  status: string;
  tab: CoaTab;
}

export interface AuthCredential {
  id: string;
  name: string;
  badge?: string;
  subtitle: string;
  statusLabel: string;
  icon: 'fingerprint' | 'password' | 'smartphone' | 'usb';
  actionType: 'status' | 'rotate';
}

export interface ActiveSession {
  id: string;
  deviceName: string;
  deviceType: 'laptop' | 'phone' | 'tablet';
  isCurrent: boolean;
  hardwareNote: string;
  location: string;
  subnet: string;
  runtime: string;
  authMethod: string;
  activityStatus: string;
  revoked: boolean;
}

export interface SecurityAuditLog {
  id: string;
  title: string;
  badge: string;
  detail: string;
  timestamp: string;
  device: string;
  icon: 'upload' | 'balance' | 'key' | 'sync';
}
