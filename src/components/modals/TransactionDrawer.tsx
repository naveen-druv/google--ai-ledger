import React, { useState } from 'react';
import { GitFork, X } from 'lucide-react';
import { useLedger } from '../../context/LedgerContext';
import { LEDGER_ACCOUNT_OPTIONS } from '../../data/initialData';

export const TransactionDrawer: React.FC = () => {
  const {
    txDrawerOpen,
    closeTxDrawer,
    postSimpleTransaction,
    openSplitVoucher,
    showToast,
  } = useLedger();

  const [debitAccount, setDebitAccount] = useState('Expenses:Groceries');
  const [creditAccount, setCreditAccount] = useState('Liabilities:Axis Magnus');
  const [amount, setAmount] = useState('');
  const [narrative, setNarrative] = useState('');
  const [date, setDate] = useState('2024-11-15');

  if (!txDrawerOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmt = parseFloat(amount);
    if (!numericAmt || numericAmt <= 0 || !narrative.trim()) return;

    postSimpleTransaction({
      date,
      debitAccount,
      creditAccount,
      amount: numericAmt,
      narrative,
    });
    setAmount('');
    setNarrative('');
    closeTxDrawer();
    showToast('DOUBLE-ENTRY TRANSACTION POSTED');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm transition-opacity"
        onClick={closeTxDrawer}
      />
      <div className="relative z-10 h-full w-full max-w-md bg-surface-container-low border-l border-outline-variant/30 p-6 sm:p-8 flex flex-col justify-between shadow-2xl overflow-y-auto">
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant">
              QUICK DOUBLE-ENTRY POST
            </span>
            <button
              type="button"
              onClick={closeTxDrawer}
              className="flex items-center gap-1 text-on-surface-variant hover:text-primary font-mono text-[11px] font-semibold tracking-[0.1em] cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>CLOSE</span>
            </button>
          </div>

          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-primary tracking-tight">
              New Transaction
            </h2>
            <button
              type="button"
              onClick={() => {
                closeTxDrawer();
                openSplitVoucher();
              }}
              className="flex items-center gap-1 px-2.5 py-1 bg-surface-container hover:bg-surface-container-high text-primary rounded-sm font-mono text-[10px] tracking-[0.06em] transition-colors cursor-pointer"
            >
              <GitFork className="w-3.5 h-3.5" />
              <span>SPLIT VOUCHER</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant block mb-1.5">
                POSTING DATE
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-surface-container text-primary font-mono text-sm px-3.5 py-2.5 rounded-sm border border-outline-variant/30 focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant block mb-1.5">
                DEBIT LEG (DR)
              </label>
              <select
                value={debitAccount}
                onChange={(e) => setDebitAccount(e.target.value)}
                className="w-full bg-surface-container text-primary text-sm px-3.5 py-2.5 rounded-sm border border-outline-variant/30 focus:border-primary focus:outline-none"
              >
                {LEDGER_ACCOUNT_OPTIONS.map((opt) => (
                  <option key={`dr-${opt}`} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant block mb-1.5">
                CREDIT LEG (CR)
              </label>
              <select
                value={creditAccount}
                onChange={(e) => setCreditAccount(e.target.value)}
                className="w-full bg-surface-container text-primary text-sm px-3.5 py-2.5 rounded-sm border border-outline-variant/30 focus:border-primary focus:outline-none"
              >
                {LEDGER_ACCOUNT_OPTIONS.map((opt) => (
                  <option key={`cr-${opt}`} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant block mb-1.5">
                AMOUNT (₹)
              </label>
              <div className="flex items-center bg-surface-container px-3.5 py-2.5 rounded-sm border border-outline-variant/30 focus-within:border-primary">
                <span className="font-mono text-sm text-on-surface-variant mr-2">₹</span>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-transparent text-primary font-mono text-sm tabular-nums outline-none"
                />
              </div>
            </div>

            <div>
              <label className="font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant block mb-1.5">
                NARRATIVE
              </label>
              <input
                type="text"
                required
                value={narrative}
                onChange={(e) => setNarrative(e.target.value)}
                placeholder="e.g., Swiggy Instamart"
                className="w-full bg-surface-container text-primary text-sm px-3.5 py-2.5 rounded-sm border border-outline-variant/30 focus:border-primary focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="mt-3 w-full bg-primary text-on-primary py-3 rounded-sm font-mono text-[11px] font-semibold tracking-[0.12em] hover:bg-secondary transition-colors cursor-pointer"
            >
              POST TO GENERAL JOURNAL
            </button>
          </form>
        </div>

        <div className="pt-6 border-t border-outline-variant/20 flex items-center justify-between font-mono text-[10px] tracking-[0.06em] text-on-surface-variant">
          <span>DOUBLE-ENTRY INVARIANT: DR = CR</span>
          <span>⌘K TOGGLE</span>
        </div>
      </div>
    </div>
  );
};
