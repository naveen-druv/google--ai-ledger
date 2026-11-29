import React, { useMemo, useState } from 'react';
import {
  CreditCard,
  FileText,
  Home,
  Landmark,
  Percent,
  Plus,
  ReceiptText,
  RefreshCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useLedger } from '../context/LedgerContext';
import { AccountKind, FinancialAccount } from '../types/ledger';
import { formatINR, maskValue, triggerFileDownload } from '../utils/formatters';

export const AccountsLoansView: React.FC = () => {
  const {
    accounts,
    addAccount,
    reconcileInstitution,
    navigateTo,
    isMasked,
    openPrepaymentModal,
    showToast,
  } = useLedger();

  const [addDrawerOpen, setAddDrawerOpen] = useState(false);
  const [peekAccount, setPeekAccount] = useState<FinancialAccount | null>(null);

  // Add Institution / Account Form State
  const [instName, setInstName] = useState('Axis Bank');
  const [customInstName, setCustomInstName] = useState('');
  const [accountKind, setAccountKind] = useState<AccountKind>('savings');
  const [nickname, setNickname] = useState('');
  const [accNumber, setAccNumber] = useState('');
  const [openingBalance, setOpeningBalance] = useState('');
  const [sanctionLimit, setSanctionLimit] = useState('');
  const [interestRate, setInterestRate] = useState('8.50');
  const [billingDate, setBillingDate] = useState('01st of each month');

  // KPI computations
  const { totalCreditLimit, usedCredit, termLoanTotal, combinedEmi } = useMemo(() => {
    const cards = accounts.filter((a) => a.kind === 'credit_card');
    const loans = accounts.filter(
      (a) =>
        a.kind === 'personal_loan' ||
        a.kind === 'auto_loan' ||
        a.kind === 'home_loan'
    );
    return {
      totalCreditLimit: cards.reduce((s, c) => s + (c.limitOrSanction ?? 0), 0),
      usedCredit: cards.reduce((s, c) => s + c.balance, 0),
      termLoanTotal: loans.reduce((s, l) => s + l.balance, 0),
      combinedEmi: loans.reduce((s, l) => s + (l.emiAmount ?? 0), 0),
    };
  }, [accounts]);

  // Group accounts by institution
  const institutions = useMemo(() => {
    const groups = new Map<string, FinancialAccount[]>();
    accounts.forEach((acc) => {
      const list = groups.get(acc.institutionName) || [];
      list.push(acc);
      groups.set(acc.institutionName, list);
    });
    return Array.from(groups.entries());
  }, [accounts]);

  const creditUtilPct =
    totalCreditLimit > 0 ? ((usedCredit / totalCreditLimit) * 100).toFixed(2) : '0.00';

  const handleSaveNewAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedInst =
      instName === 'Custom' ? customInstName.trim() || 'HDFC Bank' : instName;
    addAccount({
      institutionName: resolvedInst,
      kind: accountKind,
      name: nickname || `${resolvedInst} Ledger`,
      numberLabel: accNumber || '•••• 6192',
      balance: parseFloat(openingBalance) || 0,
      limitOrSanction: parseFloat(sanctionLimit) || undefined,
      ratePercent: parseFloat(interestRate) || undefined,
      dueLabel: billingDate,
    });
    setNickname('');
    setAccNumber('');
    setOpeningBalance('');
    setSanctionLimit('');
    setAddDrawerOpen(false);
  };

  const handleExportSubLedger = (account: FinancialAccount) => {
    const header = 'DATE,NARRATION,CONTRA_CODE,DR,CR,STATUS\n';
    const rows = account.subLedgerRows
      .map(
        (r) =>
          `"${r.date}","${r.desc}","${r.code}","${r.dr}","${r.cr}","${r.status}"`
      )
      .join('\n');
    triggerFileDownload(`${account.id}_subledger.csv`, header + rows, 'text/csv');
    showToast(`EXPORTED ${account.id} SUB-LEDGER CSV`);
  };

  return (
    <div className="flex flex-col w-full pb-12">
      {/* Top Structural Header & Institutional Overview Stats */}
      <div className="flex flex-col gap-6 mb-8">
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 pb-5 border-b border-outline-variant/30">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant">
              <span>PORTFOLIO TAXONOMY</span>
              <span>/</span>
              <span className="text-primary">DEBT &amp; LIQUIDITY MATRIX</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-primary tracking-tight">
              Institutional Holdings &amp; Debt
            </h1>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-surface-container-low px-4 py-2 rounded-sm border border-outline-variant/40">
              <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-on-surface-variant">
                SOVEREIGN SYNC: {accounts.length} ACCOUNTS ACTIVE
              </span>
            </div>
            <button
              type="button"
              onClick={() => setAddDrawerOpen(true)}
              className="flex items-center gap-1.5 bg-primary text-on-primary px-4 py-2 rounded-sm font-mono text-[11px] font-semibold tracking-[0.1em] hover:bg-secondary transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>ADD INSTITUTION / ACCOUNT</span>
            </button>
          </div>
        </div>

        {/* Architectural KPI Bento Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-surface-container-low p-6 rounded-sm border border-outline-variant/30 flex flex-col justify-between group">
            <div className="flex items-center justify-between text-on-surface-variant font-mono text-[11px] font-semibold tracking-[0.1em] mb-4">
              <span>TOTAL CREDIT LIMIT (REVOLVING)</span>
              <CreditCard className="w-4 h-4 group-hover:text-primary transition-colors" />
            </div>
            <div className="flex flex-col gap-1">
              <div className="font-mono text-3xl font-semibold text-primary tabular-nums tracking-tight">
                {maskValue(formatINR(totalCreditLimit), isMasked)}
              </div>
              <div className="flex items-center justify-between font-mono text-[10px] text-on-surface-variant mt-1">
                <span>
                  USED: {maskValue(formatINR(usedCredit), isMasked)} ({creditUtilPct}%)
                </span>
                <span className="text-primary font-semibold">
                  AVAILABLE:{' '}
                  {maskValue(formatINR(Math.max(0, totalCreditLimit - usedCredit)), isMasked)}
                </span>
              </div>
              <div className="w-full h-1 bg-surface-container-highest mt-2 flex">
                <div
                  className="h-full bg-primary"
                  style={{ width: `${Math.min(100, Number(creditUtilPct))}%` }}
                />
              </div>
            </div>
          </div>

          <div className="bg-surface-container-low p-6 rounded-sm border border-outline-variant/30 flex flex-col justify-between group">
            <div className="flex items-center justify-between text-on-surface-variant font-mono text-[11px] font-semibold tracking-[0.1em] mb-4">
              <span>TOTAL ACTIVE TERM LOANS</span>
              <Home className="w-4 h-4 group-hover:text-primary transition-colors" />
            </div>
            <div className="flex flex-col gap-1">
              <div className="font-mono text-3xl font-semibold text-primary tabular-nums tracking-tight">
                {maskValue(formatINR(termLoanTotal), isMasked)}
              </div>
              <div className="flex items-center justify-between font-mono text-[10px] text-on-surface-variant mt-1">
                <span>
                  COMBINED EMI: {maskValue(formatINR(combinedEmi), isMasked)}/mo
                </span>
                <span>AMORTIZED: 18.2%</span>
              </div>
              <div className="w-full h-1 bg-surface-container-highest mt-2 flex">
                <div className="h-full bg-primary w-[18.2%]" />
              </div>
            </div>
          </div>

          <div className="bg-surface-container-low p-6 rounded-sm border border-outline-variant/30 flex flex-col justify-between group">
            <div className="flex items-center justify-between text-on-surface-variant font-mono text-[11px] font-semibold tracking-[0.1em] mb-4">
              <span>WEIGHTED COST OF DEBT</span>
              <Percent className="w-4 h-4 group-hover:text-primary transition-colors" />
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-3xl font-semibold text-primary tabular-nums tracking-tight">
                  8.65%
                </span>
                <span className="font-mono text-[11px] text-on-surface-variant">p.a.</span>
              </div>
              <div className="flex items-center justify-between font-mono text-[10px] text-on-surface-variant mt-1">
                <span>UNSECURED: 10.50%</span>
                <span>SECURED / MORTGAGE: 8.45%</span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="w-2 h-0.5 bg-primary" />
                <span className="font-mono text-[10px] text-on-surface-variant tracking-wider">
                  ANNUALIZED TAX SHIELD: {maskValue('₹ 1,48,500', isMasked)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Tier Institutional Sections */}
      <div className="flex flex-col gap-10">
        {institutions.map(([institutionName, instAccounts]) => {
          const first = instAccounts[0];
          const netExposure = instAccounts.reduce(
            (sum, a) => (a.isLiability ? sum - a.balance : sum + a.balance),
            0
          );
          const isMortgageInstitution =
            instAccounts.length === 1 && instAccounts[0].kind === 'home_loan';

          return (
            <div key={institutionName} className="flex flex-col gap-4">
              {/* Institutional Master Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-outline-variant/40 pb-3">
                <div className="flex items-center gap-4">
                  <div className="w-9 h-9 rounded-sm bg-surface-container-highest flex items-center justify-center font-display text-base text-primary font-bold shrink-0">
                    {first.institutionAbbr}
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-display text-xl text-primary font-semibold">
                        {institutionName}
                      </span>
                      <span className="border border-outline-variant/50 px-1.5 py-0.5 font-mono text-[10px] text-on-surface-variant rounded-sm">
                        {first.institutionRole}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-on-surface-variant">
                      {instAccounts.length} SUB-ACCOUNT{instAccounts.length > 1 ? 'S' : ''} • NET
                      CAPITAL EXPOSURE: {maskValue(formatINR(netExposure), isMasked)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 font-mono text-[11px] font-semibold">
                  {isMortgageInstitution ? (
                    <button
                      type="button"
                      onClick={openPrepaymentModal}
                      className="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileText className="w-4 h-4" />
                      <span>AMORTIZATION SCHEDULE</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => reconcileInstitution(institutionName)}
                      className="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>RECONCILE LEDGER</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Account Grid */}
              {isMortgageInstitution ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Mortgage Deep Card */}
                  {instAccounts.map((acc) => {
                    const sanction = acc.limitOrSanction ?? 6500000;
                    const repaid = Math.max(0, sanction - acc.balance);
                    const repaidPct = ((repaid / sanction) * 100).toFixed(2);
                    return (
                      <div
                        key={acc.id}
                        onClick={() => setPeekAccount(acc)}
                        className="lg:col-span-2 bg-surface-container-low border border-outline-variant/30 p-6 rounded-sm hover:border-outline-variant hover:bg-surface-container transition-all cursor-pointer flex flex-col justify-between group"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex flex-col">
                              <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-on-surface-variant">
                                {acc.categoryLabel}
                              </span>
                              <span className="font-display text-2xl font-semibold text-primary mt-1">
                                {acc.name}
                              </span>
                              <span className="font-mono text-[10px] text-on-surface-variant">
                                {acc.numberLabel}
                              </span>
                            </div>
                            <div className="flex flex-col items-end shrink-0">
                              <span className="font-mono text-lg font-semibold text-primary tabular-nums">
                                {acc.rateLabel}
                              </span>
                              <span className="font-mono text-[10px] text-on-surface-variant">
                                FLOATING REPO-LINKED
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-6 p-4 bg-surface-container rounded-sm border border-outline-variant/20">
                            <div>
                              <span className="font-mono text-[10px] text-on-surface-variant block">
                                OUTSTANDING PRINCIPAL
                              </span>
                              <span className="font-mono text-2xl font-semibold text-primary tabular-nums">
                                {maskValue(formatINR(acc.balance), isMasked)}
                              </span>
                            </div>
                            <div>
                              <span className="font-mono text-[10px] text-on-surface-variant block">
                                ORIGINAL SANCTION
                              </span>
                              <span className="font-mono text-2xl font-semibold text-on-surface-variant tabular-nums">
                                {maskValue(formatINR(sanction), isMasked)}
                              </span>
                            </div>
                            <div>
                              <span className="font-mono text-[10px] text-on-surface-variant block">
                                MONTHLY INSTALLMENT
                              </span>
                              <span className="font-mono text-2xl font-semibold text-primary tabular-nums">
                                {maskValue(formatINR(acc.emiAmount ?? 54200), isMasked)}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col gap-2">
                            <div className="flex justify-between font-mono text-[10px] text-on-surface-variant flex-wrap gap-2">
                              <span>
                                REPAID: {maskValue(formatINR(repaid), isMasked)} ({repaidPct}%)
                              </span>
                              <span>TENURE REMAINING: {acc.tenureText}</span>
                            </div>
                            <div className="w-full h-1.5 bg-surface-container-highest flex">
                              <div
                                className="h-full bg-primary"
                                style={{ width: `${repaidPct}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="border-t border-outline-variant/20 pt-3 mt-6 flex items-center justify-between font-mono text-[10px] text-on-surface-variant">
                          <div className="flex items-center gap-4 flex-wrap">
                            <span>{acc.footerLeft}</span>
                            <span>DUE DATE: {acc.dueLabel}</span>
                          </div>
                          <span className="text-primary group-hover:translate-x-1 transition-transform">
                            {acc.footerRight}
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  {/* Mortgage Fast Insight Panel */}
                  <div className="bg-surface-container-low border border-outline-variant/30 p-6 rounded-sm flex flex-col justify-between">
                    <div className="flex flex-col gap-2">
                      <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-on-surface-variant">
                        TAX SHIELD AUDIT (SEC 24B &amp; 80C)
                      </span>
                      <div className="font-display text-xl font-semibold text-primary">
                        Annual Deduction Maxed
                      </div>
                      <p className="text-[13px] text-on-surface-variant leading-relaxed">
                        Interest deductible up to ₹2,00,000 fully exhausted under Old Regime
                        calculations. Scheduled principal pre-payment of ₹5,00,000 in Q3 can
                        reduce tenure by 22 months.
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 pt-4 border-t border-outline-variant/20 font-mono text-[11px]">
                      <div className="flex justify-between text-on-surface-variant">
                        <span>Next Interest Reset:</span>
                        <span className="text-primary">15 DEC 2025</span>
                      </div>
                      <div className="flex justify-between text-on-surface-variant">
                        <span>Prepayment Penalty:</span>
                        <span className="text-primary">0.00% (Individual Floating)</span>
                      </div>
                      <button
                        type="button"
                        onClick={openPrepaymentModal}
                        className="w-full mt-2 py-2 border border-outline-variant/50 text-primary font-mono text-[11px] font-semibold tracking-[0.1em] rounded-sm hover:bg-surface-container-high transition-colors cursor-pointer"
                      >
                        SIMULATE PREPAYMENT
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {instAccounts.map((acc) => {
                    const isCard = acc.kind === 'credit_card';
                    const utilPct =
                      isCard && acc.limitOrSanction
                        ? ((acc.balance / acc.limitOrSanction) * 100).toFixed(2)
                        : null;

                    return (
                      <div
                        key={acc.id}
                        onClick={() => setPeekAccount(acc)}
                        className="bg-surface-container-low border border-outline-variant/30 p-6 rounded-sm hover:border-outline-variant hover:bg-surface-container transition-all cursor-pointer flex flex-col justify-between group"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-col">
                            <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-on-surface-variant">
                              {acc.categoryLabel}
                            </span>
                            <span className="font-display text-xl font-semibold text-primary mt-1">
                              {acc.name}
                            </span>
                            <span className="font-mono text-[10px] text-on-surface-variant">
                              {acc.numberLabel}
                            </span>
                          </div>
                          {(acc.rateLabel || acc.dueLabel) && (
                            <span className="font-mono text-[10px] border border-outline-variant/40 px-1.5 py-0.5 text-primary rounded-sm whitespace-nowrap shrink-0">
                              {acc.dueLabel || acc.rateLabel}
                            </span>
                          )}
                        </div>

                        <div className="my-5">
                          {isCard && acc.limitOrSanction ? (
                            <>
                              <div className="flex items-baseline justify-between gap-2">
                                <div>
                                  <div className="font-mono text-[10px] text-on-surface-variant">
                                    OUTSTANDING BALANCE
                                  </div>
                                  <div className="font-mono text-3xl font-semibold text-primary tabular-nums tracking-tight">
                                    {maskValue(formatINR(acc.balance), isMasked)}
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="font-mono text-[10px] text-on-surface-variant">
                                    LIMIT
                                  </div>
                                  <div className="font-mono text-sm text-on-surface-variant tabular-nums">
                                    {maskValue(formatINR(acc.limitOrSanction), isMasked)}
                                  </div>
                                </div>
                              </div>
                              <div className="mt-3">
                                <div className="flex justify-between font-mono text-[10px] text-on-surface-variant mb-1">
                                  <span>UTILIZATION</span>
                                  <span className="text-primary font-semibold tabular-nums">
                                    {utilPct}% ({maskValue(formatINR(acc.balance), isMasked)})
                                  </span>
                                </div>
                                <div className="w-full h-1 bg-surface-container-highest flex">
                                  <div
                                    className="h-full bg-primary"
                                    style={{ width: `${Math.min(100, Number(utilPct))}%` }}
                                  />
                                </div>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="font-mono text-[10px] text-on-surface-variant">
                                {acc.isLiability
                                  ? 'OUTSTANDING BALANCE'
                                  : acc.kind === 'fixed_deposit'
                                  ? 'PRINCIPAL AMOUNT'
                                  : 'LIQUID AVAILABLE BALANCE'}
                              </div>
                              <div className="font-mono text-3xl font-semibold text-primary tabular-nums tracking-tight mt-0.5">
                                {maskValue(formatINR(acc.balance), isMasked)}
                              </div>
                              {acc.emiAmount && (
                                <div className="grid grid-cols-2 gap-2 mt-3 pt-2 border-t border-outline-variant/20 font-mono text-[10px]">
                                  <div>
                                    <span className="text-on-surface-variant block">
                                      MONTHLY EMI
                                    </span>
                                    <span className="text-sm text-primary tabular-nums">
                                      {maskValue(formatINR(acc.emiAmount), isMasked)}
                                    </span>
                                  </div>
                                  <div className="text-right">
                                    <span className="text-on-surface-variant block">
                                      TENURE / DUE
                                    </span>
                                    <span className="text-primary">
                                      {acc.tenureText || acc.dueLabel}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </div>

                        <div className="border-t border-outline-variant/20 pt-3 flex items-center justify-between font-mono text-[10px] text-on-surface-variant">
                          <span className="truncate">{acc.footerLeft}</span>
                          <span className="text-primary group-hover:translate-x-1 transition-transform shrink-0 ml-2">
                            {acc.footerRight}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* SLIDE-OVER DRAWER: ADD / EDIT ACCOUNT */}
      {addDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setAddDrawerOpen(false)}
          />
          <form
            onSubmit={handleSaveNewAccount}
            className="relative z-10 h-full w-full max-w-xl bg-surface-container-lowest border-l border-outline-variant/40 shadow-2xl flex flex-col justify-between"
          >
            <div className="p-6 border-b border-outline-variant/30 flex items-center justify-between bg-surface-container-low">
              <div className="flex flex-col">
                <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant">
                  LEDGER REGISTRATION
                </span>
                <h2 className="font-display text-2xl font-semibold text-primary mt-0.5">
                  Provision Financial Instrument
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAddDrawerOpen(false)}
                className="text-on-surface-variant hover:text-primary p-1.5 border border-outline-variant/30 rounded-sm cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-6">
              {/* Institution Selector */}
              <div className="flex flex-col gap-2">
                <label className="font-mono text-[11px] font-semibold tracking-[0.1em] text-on-surface-variant">
                  1. BANKING / LENDING INSTITUTION
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    'Axis Bank',
                    'ICICI Bank',
                    'LIC Housing',
                    'HDFC Bank',
                    'SBI',
                    'Custom',
                  ].map((inst) => (
                    <button
                      key={inst}
                      type="button"
                      onClick={() => setInstName(inst)}
                      className={`py-2 px-2 border rounded-sm text-[13px] transition-all cursor-pointer ${
                        instName === inst
                          ? 'bg-primary text-on-primary border-primary font-semibold'
                          : 'border-outline-variant/30 text-on-surface hover:border-outline-variant'
                      }`}
                    >
                      {inst}
                    </button>
                  ))}
                </div>
                {instName === 'Custom' && (
                  <input
                    type="text"
                    placeholder="Enter Institution Name (e.g. Kotak Mahindra)"
                    value={customInstName}
                    onChange={(e) => setCustomInstName(e.target.value)}
                    className="mt-1 bg-surface-container-low border border-outline-variant/40 rounded-sm px-3 py-2 text-primary text-sm focus:outline-none focus:border-primary"
                  />
                )}
              </div>

              {/* Instrument Type */}
              <div className="flex flex-col gap-2">
                <label className="font-mono text-[11px] font-semibold tracking-[0.1em] text-on-surface-variant">
                  2. INSTRUMENT TYPE
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'savings', label: 'Savings / Checking', icon: Landmark },
                      { id: 'credit_card', label: 'Credit Card Line', icon: CreditCard },
                      { id: 'personal_loan', label: 'Personal / Term Loan', icon: ShieldAlert },
                      { id: 'home_loan', label: 'Home Mortgage', icon: Home },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setAccountKind(item.id)}
                        className={`p-2.5 border rounded-sm text-[13px] flex items-center gap-2 transition-all cursor-pointer ${
                          accountKind === item.id
                            ? 'border-primary bg-surface-container-high text-primary font-medium'
                            : 'border-outline-variant/30 text-on-surface-variant hover:text-primary'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="font-mono text-[11px] font-semibold tracking-[0.1em] text-on-surface-variant">
                    ACCOUNT NICKNAME
                  </label>
                  <input
                    type="text"
                    required
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="e.g. Primary Emergency Reserve"
                    className="bg-surface-container-low border border-outline-variant/40 rounded-sm px-3 py-2 text-primary text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-mono text-[11px] font-semibold tracking-[0.1em] text-on-surface-variant">
                    ACCOUNT NUMBER (OR LAST 4)
                  </label>
                  <input
                    type="text"
                    value={accNumber}
                    onChange={(e) => setAccNumber(e.target.value)}
                    placeholder="•••• 6192"
                    className="bg-surface-container-low border border-outline-variant/40 rounded-sm px-3 py-2 text-primary font-mono text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="font-mono text-[11px] font-semibold tracking-[0.1em] text-on-surface-variant">
                    OPENING / CURRENT BALANCE
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-on-surface-variant font-mono text-sm">
                      ₹
                    </span>
                    <input
                      type="number"
                      required
                      value={openingBalance}
                      onChange={(e) => setOpeningBalance(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-surface-container-low border border-outline-variant/40 rounded-sm pl-8 pr-3 py-2 text-primary font-mono tabular-nums text-sm focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-mono text-[11px] font-semibold tracking-[0.1em] text-on-surface-variant">
                    SANCTIONED LIMIT / PRINCIPAL
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-on-surface-variant font-mono text-sm">
                      ₹
                    </span>
                    <input
                      type="number"
                      value={sanctionLimit}
                      onChange={(e) => setSanctionLimit(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-surface-container-low border border-outline-variant/40 rounded-sm pl-8 pr-3 py-2 text-primary font-mono tabular-nums text-sm focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="font-mono text-[11px] font-semibold tracking-[0.1em] text-on-surface-variant">
                    INTEREST RATE (% P.A.)
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="number"
                      step="0.01"
                      value={interestRate}
                      onChange={(e) => setInterestRate(e.target.value)}
                      className="w-full bg-surface-container-low border border-outline-variant/40 rounded-sm px-3 py-2 text-primary font-mono tabular-nums text-sm focus:outline-none focus:border-primary"
                    />
                    <span className="absolute right-3 text-on-surface-variant font-mono text-xs">
                      %
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-mono text-[11px] font-semibold tracking-[0.1em] text-on-surface-variant">
                    BILLING / EMI DATE
                  </label>
                  <select
                    value={billingDate}
                    onChange={(e) => setBillingDate(e.target.value)}
                    className="bg-surface-container-low border border-outline-variant/40 rounded-sm px-3 py-2 text-primary text-sm focus:outline-none focus:border-primary"
                  >
                    <option>01st of each month</option>
                    <option>05th of each month</option>
                    <option>10th of each month</option>
                    <option>15th of each month</option>
                    <option>25th of each month</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-outline-variant/30 bg-surface-container-low flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setAddDrawerOpen(false)}
                className="px-4 py-2 text-on-surface-variant hover:text-primary font-mono text-[11px] font-semibold tracking-[0.1em] cursor-pointer"
              >
                ABORT
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-primary text-on-primary rounded-sm font-mono text-[11px] font-semibold tracking-[0.1em] hover:bg-secondary transition-colors cursor-pointer"
              >
                COMMIT TO REPERTORY
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL / DETAIL PEEK: QUICK SUB-LEDGER RECONCILIATIONS */}
      {peekAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
          <div className="relative w-full max-w-3xl bg-surface-container-lowest border border-outline-variant/40 rounded-sm shadow-2xl p-6 sm:p-8 flex flex-col gap-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-outline-variant/30 pb-4">
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-on-surface-variant">
                  <span>{peekAccount.institutionName.toUpperCase()}</span>
                  <span>/</span>
                  <span className="text-primary">{peekAccount.categoryLabel}</span>
                </div>
                <h2 className="font-display text-2xl font-semibold text-primary mt-1">
                  {peekAccount.name}
                </h2>
                <span className="font-mono text-[11px] text-on-surface-variant">
                  ACCOUNT ID: {peekAccount.id} • CODE: [{peekAccount.ledgerCode}]
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPeekAccount(null)}
                className="text-on-surface-variant hover:text-primary p-1.5 border border-outline-variant/30 rounded-sm cursor-pointer"
                aria-label="Close detail peek"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-surface-container-low border border-outline-variant/20 rounded-sm">
              <div>
                <span className="font-mono text-[10px] text-on-surface-variant block">
                  LEDGER BALANCE
                </span>
                <span className="font-mono text-2xl font-semibold text-primary tabular-nums">
                  {maskValue(formatINR(peekAccount.balance), isMasked)}
                </span>
              </div>
              <div>
                <span className="font-mono text-[10px] text-on-surface-variant block">
                  PENDING CLEARANCE
                </span>
                <span className="font-mono text-2xl font-semibold text-on-surface-variant tabular-nums">
                  {maskValue('₹ 0.00', isMasked)}
                </span>
              </div>
              <div>
                <span className="font-mono text-[10px] text-on-surface-variant block">
                  AUDIT RECONCILIATION
                </span>
                <span className="font-mono text-[11px] text-primary border border-outline-variant/40 px-2 py-1 rounded-sm inline-block mt-1">
                  100% MATCHED
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold text-on-surface-variant">
                  RECENT SUB-LEDGER TRANSACTIONS &amp; VOUCHERS
                </span>
                <span className="font-mono text-[10px] text-on-surface-variant">
                  ENCRYPTED SQLITE SHARD
                </span>
              </div>

              <div className="border border-outline-variant/30 rounded-sm overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[540px]">
                  <thead>
                    <tr className="bg-surface-container text-on-surface-variant font-mono text-[10px] font-semibold border-b border-outline-variant/30">
                      <th className="py-2.5 px-4">DATE</th>
                      <th className="py-2.5 px-4">VOUCHER / NARRATION</th>
                      <th className="py-2.5 px-4">CONTRA CODE</th>
                      <th className="py-2.5 px-4 text-right">DEBIT (DR)</th>
                      <th className="py-2.5 px-4 text-right">CREDIT (CR)</th>
                      <th className="py-2.5 px-4 text-center">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/20 text-[13px]">
                    {peekAccount.subLedgerRows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-surface-container transition-colors">
                        <td className="py-3 px-4 font-mono text-xs text-on-surface-variant whitespace-nowrap">
                          {row.date}
                        </td>
                        <td className="py-3 px-4 text-primary font-medium">{row.desc}</td>
                        <td className="py-3 px-4 font-mono text-xs text-on-surface-variant">
                          {row.code}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-sm text-on-surface tabular-nums whitespace-nowrap">
                          {isMasked && row.dr !== '-' ? '₹ ••••••' : row.dr}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-sm text-primary tabular-nums whitespace-nowrap">
                          {isMasked && row.cr !== '-' ? '₹ ••••••' : row.cr}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="border border-outline-variant/50 px-1.5 py-0.5 rounded-sm font-mono text-[10px] text-primary">
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-outline-variant/30 pt-4">
              <a
                href="#double-entry-ledger"
                onClick={(e) => {
                  e.preventDefault();
                  const accountHint = peekAccount.name.split(' ')[0];
                  setPeekAccount(null);
                  navigateTo('double-entry-ledger', { accountFilter: accountHint });
                }}
                className="font-mono text-[11px] font-semibold text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1.5"
              >
                <ReceiptText className="w-4 h-4" />
                <span>OPEN IN FULL DOUBLE-ENTRY JOURNAL</span>
              </a>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleExportSubLedger(peekAccount)}
                  className="px-4 py-1.5 border border-outline-variant/40 rounded-sm font-mono text-[11px] font-semibold text-primary hover:bg-surface-container transition-colors cursor-pointer"
                >
                  EXPORT CSV
                </button>
                <button
                  type="button"
                  onClick={() => setPeekAccount(null)}
                  className="px-4 py-1.5 bg-primary text-on-primary rounded-sm font-mono text-[11px] font-semibold hover:bg-secondary transition-colors cursor-pointer"
                >
                  DISMISS
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
