import React, { useMemo, useState } from 'react';
import { CalendarClock, Calculator, CheckCircle2, X } from 'lucide-react';
import { useLedger } from '../../context/LedgerContext';
import { formatINR } from '../../utils/formatters';

export const PrepaymentCalculatorModal: React.FC = () => {
  const { prepaymentModalOpen, closePrepaymentModal, accounts, showToast } = useLedger();
  const [lumpSum, setLumpSum] = useState(500000);
  const [extraMonthly, setExtraMonthly] = useState(10000);

  const homeLoan = accounts.find((a) => a.id === 'LICHF-0038');
  const principal = homeLoan?.balance ?? 5240000;
  const roi = (homeLoan?.ratePercent ?? 8.45) / 100 / 12;
  const baseEmi = homeLoan?.emiAmount ?? 54200;

  const simulation = useMemo(() => {
    const calcMonths = (startBal: number, monthlyPay: number) => {
      let bal = startBal;
      let months = 0;
      let totalInterest = 0;
      while (bal > 0 && months < 360) {
        const interest = bal * roi;
        totalInterest += interest;
        const principalPaid = monthlyPay - interest;
        if (principalPaid <= 0) break;
        bal -= principalPaid;
        months += 1;
      }
      return { months, totalInterest };
    };

    const baseline = calcMonths(principal, baseEmi);
    const accelerated = calcMonths(Math.max(0, principal - lumpSum), baseEmi + extraMonthly);

    return {
      baseMonths: baseline.months,
      newMonths: accelerated.months,
      monthsSaved: Math.max(0, baseline.months - accelerated.months),
      interestSaved: Math.max(0, Math.round(baseline.totalInterest - accelerated.totalInterest)),
    };
  }, [baseEmi, extraMonthly, lumpSum, principal, roi]);

  if (!prepaymentModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <div className="bg-surface-container-lowest w-full max-w-2xl rounded-sm border border-outline-variant/40 shadow-2xl p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex items-start justify-between border-b border-outline-variant/30 pb-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant">
              <Calculator className="w-4 h-4 text-primary" />
              <span>AMORTIZATION ACCELERATION ENGINE</span>
            </div>
            <h2 className="font-display text-2xl font-semibold text-primary mt-1">
              Home Loan Prepayment Simulator
            </h2>
          </div>
          <button
            type="button"
            onClick={closePrepaymentModal}
            className="p-1.5 text-on-surface-variant hover:text-primary cursor-pointer"
            aria-label="Close prepayment calculator"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-surface-container-low p-4 rounded-sm">
          <div>
            <span className="font-mono text-[10px] text-on-surface-variant block">
              CURRENT PRINCIPAL
            </span>
            <span className="font-mono text-lg font-semibold text-primary tabular-nums">
              {formatINR(principal)}
            </span>
          </div>
          <div>
            <span className="font-mono text-[10px] text-on-surface-variant block">
              FLOATING ROI
            </span>
            <span className="font-mono text-lg font-semibold text-primary tabular-nums">
              8.45% p.a.
            </span>
          </div>
          <div>
            <span className="font-mono text-[10px] text-on-surface-variant block">
              BASE MONTHLY EMI
            </span>
            <span className="font-mono text-lg font-semibold text-primary tabular-nums">
              {formatINR(baseEmi)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <div className="flex justify-between font-mono text-[11px] font-semibold mb-2">
              <span className="text-on-surface-variant">Q3 LUMP-SUM PREPAYMENT</span>
              <span className="text-primary tabular-nums">{formatINR(lumpSum)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={2000000}
              step={50000}
              value={lumpSum}
              onChange={(e) => setLumpSum(Number(e.target.value))}
              className="w-full accent-primary cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between font-mono text-[11px] font-semibold mb-2">
              <span className="text-on-surface-variant">MONTHLY EMI STEP-UP</span>
              <span className="text-primary tabular-nums">+{formatINR(extraMonthly)} / mo</span>
            </div>
            <input
              type="range"
              min={0}
              max={50000}
              step={2500}
              value={extraMonthly}
              onChange={(e) => setExtraMonthly(Number(e.target.value))}
              className="w-full accent-primary cursor-pointer"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-surface-container p-5 rounded-sm border border-outline-variant/20">
          <div>
            <span className="font-mono text-[10px] text-on-surface-variant block">
              TENURE REDUCTION
            </span>
            <span className="font-mono text-2xl font-bold text-primary tabular-nums">
              {simulation.monthsSaved} Months Saved
            </span>
            <span className="font-mono text-[11px] text-on-surface-variant block mt-1">
              New closure in {simulation.newMonths} months (vs {simulation.baseMonths})
            </span>
          </div>
          <div>
            <span className="font-mono text-[10px] text-on-surface-variant block">
              PROJECTED INTEREST SHIELD
            </span>
            <span className="font-mono text-2xl font-bold text-primary tabular-nums">
              {formatINR(simulation.interestSaved)}
            </span>
            <span className="font-mono text-[11px] text-on-surface-variant block mt-1">
              0.00% Prepayment Penalty (Individual Floating)
            </span>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={closePrepaymentModal}
            className="px-4 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface rounded-sm font-mono text-[11px] font-semibold tracking-[0.1em] cursor-pointer"
          >
            CLOSE
          </button>
          <button
            type="button"
            onClick={() => {
              showToast('PREPAYMENT SCENARIO SAVED TO LEDGER NOTES');
              closePrepaymentModal();
            }}
            className="px-5 py-2 bg-primary text-on-primary hover:bg-secondary rounded-sm font-mono text-[11px] font-semibold tracking-[0.1em] cursor-pointer"
          >
            SCHEDULE Q3 PREPAYMENT
          </button>
        </div>
      </div>
    </div>
  );
};

export const EmiCalendarModal: React.FC = () => {
  const { emiCalendarOpen, closeEmiCalendar, accounts, payCreditCard, isMasked } = useLedger();

  if (!emiCalendarOpen) return null;

  const liabilities = accounts.filter((a) => a.isLiability);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <div className="bg-surface-container-lowest w-full max-w-2xl rounded-sm border border-outline-variant/40 shadow-2xl p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex items-start justify-between border-b border-outline-variant/30 pb-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-on-surface-variant">
              <CalendarClock className="w-4 h-4 text-primary" />
              <span>SCHEDULED DEBT OBLIGATIONS</span>
            </div>
            <h2 className="font-display text-2xl font-semibold text-primary mt-1">
              Monthly EMI &amp; Card Settlement Calendar
            </h2>
          </div>
          <button
            type="button"
            onClick={closeEmiCalendar}
            className="p-1.5 text-on-surface-variant hover:text-primary cursor-pointer"
            aria-label="Close EMI calendar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-2.5 max-h-[60vh] overflow-y-auto">
          {liabilities.map((item) => {
            const amountDue = item.emiAmount ?? item.balance;
            return (
              <div
                key={item.id}
                className="bg-surface-container-low p-4 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-outline-variant/20"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-base font-semibold text-primary">
                      {item.name}
                    </span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 bg-surface-container-high text-on-surface-variant rounded-sm">
                      {item.institutionName}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-on-surface-variant">
                    {item.dueLabel || 'Monthly Autopay'} • Ledger {item.ledgerCode}
                  </span>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <span className="font-mono text-base font-semibold text-primary tabular-nums">
                    {isMasked ? '₹ ••••••' : formatINR(amountDue)}
                  </span>
                  {item.kind === 'credit_card' && item.balance > 0 ? (
                    <button
                      type="button"
                      onClick={() => payCreditCard(item.id, 'AXIS-4829')}
                      className="px-3 py-1.5 bg-primary text-on-primary hover:bg-secondary rounded-sm font-mono text-[10px] font-semibold tracking-[0.08em] cursor-pointer"
                    >
                      PAY NOW
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-on-surface-variant">
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                      <span>AUTOPAY</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={closeEmiCalendar}
            className="px-5 py-2 bg-primary text-on-primary rounded-sm font-mono text-[11px] font-semibold tracking-[0.1em] cursor-pointer"
          >
            DONE
          </button>
        </div>
      </div>
    </div>
  );
};

export const ToastBanner: React.FC = () => {
  const { toastMessage } = useLedger();
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 bg-primary text-on-primary px-5 py-3 rounded-sm font-mono text-[11px] font-semibold tracking-[0.12em] shadow-2xl border border-outline-variant/20 transition-all"
    >
      {toastMessage}
    </div>
  );
};
