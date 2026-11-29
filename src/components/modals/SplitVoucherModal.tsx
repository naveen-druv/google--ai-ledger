import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCheck, Lock, PlusCircle, X } from 'lucide-react';
import { useLedger } from '../../context/LedgerContext';
import { LEDGER_ACCOUNT_OPTIONS } from '../../data/initialData';
import { JournalLeg } from '../../types/ledger';
import { formatINR } from '../../utils/formatters';

interface LegDraft {
  id: string;
  side: 'debit' | 'credit';
  account: string;
  memo: string;
  amountStr: string;
}

export const SplitVoucherModal: React.FC = () => {
  const { splitVoucherOpen, closeSplitVoucher, postSplitVoucher } = useLedger();
  const [date, setDate] = useState('2024-11-15');
  const [voucherNo] = useState('JV-2024-11-0089');
  const [narrative, setNarrative] = useState(
    'Tata Safari Maintenance & Annual Insurance Split Allocation'
  );

  const [legs, setLegs] = useState<LegDraft[]>([
    {
      id: 'leg-1',
      side: 'debit',
      account: 'Expenses:Auto:Maintenance',
      memo: '30,000km periodic service',
      amountStr: '18500.00',
    },
    {
      id: 'leg-2',
      side: 'debit',
      account: 'Expenses:Auto:Insurance',
      memo: 'HDFC ERGO Comprehensive Policy',
      amountStr: '32400.00',
    },
    {
      id: 'leg-3',
      side: 'credit',
      account: 'Assets:Axis Savings',
      memo: 'Settlement via Axis UPI',
      amountStr: '50900.00',
    },
  ]);

  const { totalDr, totalCr, diff, isBalanced } = useMemo(() => {
    const dr = legs
      .filter((l) => l.side === 'debit')
      .reduce((s, l) => s + (parseFloat(l.amountStr.replace(/,/g, '')) || 0), 0);
    const cr = legs
      .filter((l) => l.side === 'credit')
      .reduce((s, l) => s + (parseFloat(l.amountStr.replace(/,/g, '')) || 0), 0);
    const delta = Math.abs(dr - cr);
    return {
      totalDr: dr,
      totalCr: cr,
      diff: delta,
      isBalanced: delta < 0.01 && dr > 0,
    };
  }, [legs]);

  if (!splitVoucherOpen) return null;

  const addSplitLine = () => {
    setLegs((prev) => [
      ...prev,
      {
        id: `leg-${Date.now()}`,
        side: totalDr > totalCr ? 'credit' : 'debit',
        account: 'Expenses:Utilities',
        memo: '',
        amountStr: diff > 0 ? diff.toFixed(2) : '0.00',
      },
    ]);
  };

  const removeLeg = (id: string) => {
    if (legs.length <= 2) return;
    setLegs((prev) => prev.filter((l) => l.id !== id));
  };

  const updateLeg = (id: string, patch: Partial<LegDraft>) => {
    setLegs((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  const handleConfirm = () => {
    if (!isBalanced) return;
    const debitLegs: JournalLeg[] = legs
      .filter((l) => l.side === 'debit')
      .map((l) => ({
        id: l.id,
        side: 'debit',
        account: l.account,
        memo: l.memo,
        amount: parseFloat(l.amountStr.replace(/,/g, '')) || 0,
      }));
    const creditLegs: JournalLeg[] = legs
      .filter((l) => l.side === 'credit')
      .map((l) => ({
        id: l.id,
        side: 'credit',
        account: l.account,
        memo: l.memo,
        amount: parseFloat(l.amountStr.replace(/,/g, '')) || 0,
      }));

    postSplitVoucher({
      date,
      voucherNo,
      narrative,
      debitLegs,
      creditLegs,
    });
    closeSplitVoucher();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
      <div className="bg-surface-container-lowest w-full max-w-4xl rounded-sm border border-outline-variant/40 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 sm:px-8 py-5 bg-surface-container-low border-b border-outline-variant/30 flex items-center justify-between">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant">
              <BookOpen className="w-4 h-4 text-primary" />
              <span>VOUCHER POSTING ENGINE • DOUBLE-ENTRY RECORD</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-primary">
              Post Balanced Split Journal Voucher
            </h2>
          </div>
          <button
            type="button"
            onClick={closeSplitVoucher}
            className="p-1.5 text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            aria-label="Close split voucher modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 overflow-y-auto flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1">
              <label className="font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant">
                EFFECTIVE POSTING DATE
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-surface-container-low px-3.5 py-2 rounded-sm text-primary font-mono text-sm border border-outline-variant/30 focus:border-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant">
                VOUCHER NUMBER
              </label>
              <input
                type="text"
                readOnly
                value={voucherNo}
                className="bg-surface-container-low px-3.5 py-2 rounded-sm text-on-surface-variant font-mono text-sm border border-outline-variant/20 focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant">
                CURRENCY IDENTIFIER
              </label>
              <div className="bg-surface-container-low px-3.5 py-2 rounded-sm text-primary font-mono text-sm flex justify-between items-center border border-outline-variant/20">
                <span>INR (₹) - Indian Rupee</span>
                <span className="text-[10px] text-on-surface-variant">BASE BOOK</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant">
              TRANSACTION NARRATIVE / AUDIT EXPLANATION
            </label>
            <input
              type="text"
              value={narrative}
              onChange={(e) => setNarrative(e.target.value)}
              className="bg-surface-container-low px-3.5 py-2 rounded-sm text-primary text-sm border border-outline-variant/30 focus:border-primary focus:outline-none"
            />
          </div>

          {/* Split Legs Builder */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-primary uppercase">
                LEDGER LEGS ALLOCATION
              </span>
              <button
                type="button"
                onClick={addSplitLine}
                className="flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.1em] text-primary hover:text-on-surface-variant transition-colors cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>ADD SPLIT LINE</span>
              </button>
            </div>

            <div className="bg-surface-container-low rounded-sm border border-outline-variant/30 overflow-x-auto">
              <table className="w-full text-left min-w-[680px]">
                <thead>
                  <tr className="bg-surface-container text-on-surface-variant font-mono text-[10px] font-semibold tracking-[0.1em]">
                    <th className="py-2.5 px-4">LEG / SIDE</th>
                    <th className="py-2.5 px-4">LEDGER ACCOUNT</th>
                    <th className="py-2.5 px-4">MEMO / NOTE</th>
                    <th className="py-2.5 px-4 text-right">DEBIT (DR.)</th>
                    <th className="py-2.5 px-4 text-right">CREDIT (CR.)</th>
                    <th className="py-2.5 px-2 text-center" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container font-mono text-sm text-primary">
                  {legs.map((leg, idx) => (
                    <tr key={leg.id}>
                      <td className="py-2 px-4">
                        <button
                          type="button"
                          onClick={() =>
                            updateLeg(leg.id, {
                              side: leg.side === 'debit' ? 'credit' : 'debit',
                            })
                          }
                          className="px-2 py-1 rounded-sm bg-surface-container text-[10px] font-semibold tracking-wider text-primary hover:bg-surface-container-high cursor-pointer"
                          title="Click to toggle Debit / Credit"
                        >
                          LEG 0{idx + 1} · {leg.side === 'debit' ? 'DR' : 'CR'}
                        </button>
                      </td>
                      <td className="py-2 px-4">
                        <select
                          value={leg.account}
                          onChange={(e) => updateLeg(leg.id, { account: e.target.value })}
                          className="bg-surface-container-lowest text-primary px-2.5 py-1.5 rounded-sm text-xs w-full border border-outline-variant/20 focus:border-primary focus:outline-none"
                        >
                          {LEDGER_ACCOUNT_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2 px-4">
                        <input
                          type="text"
                          value={leg.memo}
                          onChange={(e) => updateLeg(leg.id, { memo: e.target.value })}
                          placeholder="Leg memo..."
                          className="bg-surface-container-lowest text-on-surface font-sans text-xs px-2.5 py-1.5 rounded-sm w-full border border-outline-variant/20 focus:border-primary focus:outline-none"
                        />
                      </td>
                      <td className="py-2 px-4 text-right">
                        {leg.side === 'debit' ? (
                          <input
                            type="number"
                            step="0.01"
                            value={leg.amountStr}
                            onChange={(e) => updateLeg(leg.id, { amountStr: e.target.value })}
                            className="bg-surface-container-lowest text-primary tabular-nums text-xs px-2.5 py-1.5 rounded-sm text-right w-28 border border-outline-variant/20 focus:border-primary focus:outline-none"
                          />
                        ) : (
                          <span className="text-on-surface-variant">—</span>
                        )}
                      </td>
                      <td className="py-2 px-4 text-right">
                        {leg.side === 'credit' ? (
                          <input
                            type="number"
                            step="0.01"
                            value={leg.amountStr}
                            onChange={(e) => updateLeg(leg.id, { amountStr: e.target.value })}
                            className="bg-surface-container-lowest text-primary tabular-nums text-xs px-2.5 py-1.5 rounded-sm text-right w-28 border border-outline-variant/20 focus:border-primary focus:outline-none"
                          />
                        ) : (
                          <span className="text-on-surface-variant">—</span>
                        )}
                      </td>
                      <td className="py-2 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => removeLeg(leg.id)}
                          disabled={legs.length <= 2}
                          className="text-on-surface-variant hover:text-primary disabled:opacity-30 cursor-pointer"
                          aria-label="Remove split leg"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Equilibrium Check Bar */}
          <div className="bg-surface-container p-4 rounded-sm flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-sm ${
                  isBalanced
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-highest text-on-surface-variant'
                }`}
              >
                <CheckCheck className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-primary">
                  {isBalanced
                    ? 'DOUBLE-ENTRY MATHEMATICAL EQUILIBRIUM ACHIEVED'
                    : 'LEDGER OUT OF BALANCE — ADJUST LEGS'}
                </span>
                <span className="font-mono text-[10px] text-on-surface-variant">
                  Calculated Difference: {formatINR(diff, true)} (Debit {isBalanced ? '==' : '!='} Credit)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-6 text-right">
              <div>
                <div className="font-mono text-[10px] tracking-[0.1em] text-on-surface-variant">
                  TOTAL DEBITS
                </div>
                <div className="font-mono text-sm text-primary tabular-nums font-semibold">
                  {formatINR(totalDr, true)}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] tracking-[0.1em] text-on-surface-variant">
                  TOTAL CREDITS
                </div>
                <div className="font-mono text-sm text-primary tabular-nums font-semibold">
                  {formatINR(totalCr, true)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 sm:px-8 py-4 bg-surface-container-low border-t border-outline-variant/30 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-on-surface-variant font-mono text-[10px]">
            <Lock className="w-3.5 h-3.5" />
            <span>CRYPTOGRAPHIC HASH GENERATED UPON COMMIT</span>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={closeSplitVoucher}
              className="px-4 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface rounded-sm font-mono text-[11px] font-semibold tracking-[0.1em] transition-colors cursor-pointer"
            >
              CANCEL
            </button>
            <button
              type="button"
              disabled={!isBalanced}
              onClick={handleConfirm}
              className="px-6 py-2 bg-primary hover:bg-secondary disabled:opacity-40 text-on-primary rounded-sm font-mono text-[11px] font-semibold tracking-[0.1em] shadow-md transition-all cursor-pointer"
            >
              CONFIRM &amp; POST VOUCHER
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
