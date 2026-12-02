import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  Wallet,
  HandCoins,
  AlertCircle,
  Undo2,
  TrendingUp,
  Receipt,
  PiggyBank,
  Banknote,
  Scale,
  Info,
} from 'lucide-react';
import { financialService } from '../../../../services/financialService';
import type { DateRange, FinancialSummary } from '../../../../services/financialService';
import { StatCard, Panel } from '../components';
import { money } from '../utils';

export default function OverviewSection({ range }: { range: DateRange }) {
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    financialService
      .getSummary(range)
      .then((res) => {
        if (active && res.success) setSummary(res.data);
      })
      .catch((error: any) => {
        if (active) toast.error(error?.response?.data?.message || "Couldn't load financial summary");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range.startDate, range.endDate]);

  if (isLoading && !summary) {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-44 rounded-[32px] border border-neutral-border/40 bg-white p-6 shadow-sm">
            <div className="h-12 w-12 rounded-2xl skeleton-shimmer" />
            <div className="mt-6 h-3 w-24 rounded-full skeleton-shimmer" />
            <div className="mt-2 h-7 w-28 rounded-xl skeleton-shimmer" />
          </div>
        ))}
      </div>
    );
  }

  if (!summary) return null;

  return (
    <div className="space-y-10">
      {/* Money separation explainer */}
      <div className="flex items-start gap-4 rounded-[28px] border border-emerald-100 bg-emerald-50/60 p-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
          <Info size={18} />
        </div>
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.18em] text-emerald-800">
            Money kept apart, on purpose
          </p>
          <p className="mt-1 text-[13px] font-semibold leading-relaxed text-emerald-900/70">
            A booking's total is what the guest was quoted — not money in the bank. We track the
            reservation amount, what was actually paid, what is still owed, what could be refunded, and
            the revenue genuinely earned so far as separate figures.
          </p>
        </div>
      </div>

      {/* The five-value separation */}
      <div>
        <h2 className="mb-5 ml-2 text-[11px] font-black uppercase tracking-[0.2em] text-gray-400">
          Booking value vs. real money
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
          <StatCard
            label="Reservation amount"
            value={money(summary.reservationAmount)}
            hint="Total value of all bookings"
            icon={Wallet}
            tone="slate"
            delay={0}
          />
          <StatCard
            label="Amount paid"
            value={money(summary.amountPaid)}
            hint="Net money actually in hand"
            icon={HandCoins}
            tone="green"
            delay={0.05}
          />
          <StatCard
            label="Outstanding balance"
            value={money(summary.outstandingBalance)}
            hint="Still owed on active stays"
            icon={AlertCircle}
            tone="gold"
            delay={0.1}
          />
          <StatCard
            label="Refundable amount"
            value={money(summary.refundableAmount)}
            hint="Paid but not yet earned"
            icon={Undo2}
            tone="blue"
            delay={0.15}
          />
          <StatCard
            label="Recognized revenue"
            value={money(summary.recognizedRevenue)}
            hint="Earned as stays are delivered"
            icon={TrendingUp}
            tone="green"
            delay={0.2}
          />
        </div>
      </div>

      {/* Collections and operations */}
      <div>
        <h2 className="mb-5 ml-2 text-[11px] font-black uppercase tracking-[0.2em] text-gray-400">
          Collections & operations
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Gross collected" value={money(summary.grossCollected)} icon={Receipt} tone="green" />
          <StatCard label="Refunds issued" value={money(summary.refunds)} icon={Undo2} tone="rose" />
          <StatCard label="Deposits held" value={money(summary.depositsHeld)} icon={PiggyBank} tone="gold" />
          <StatCard label="Expenses" value={money(summary.expenses)} icon={Banknote} tone="rose" />
          <StatCard label="Deferred revenue" value={money(summary.deferredRevenue)} icon={Scale} tone="blue" />
          <StatCard label="Net operating" value={money(summary.netOperating)} icon={TrendingUp} tone="green" />
        </div>
      </div>

      {/* Counts */}
      <Panel>
        <div className="grid grid-cols-2 divide-neutral-border/40 md:grid-cols-3 lg:grid-cols-6 lg:divide-x">
          {[
            { label: 'Bookings', value: summary.counts.bookings },
            { label: 'Active', value: summary.counts.activeBookings },
            { label: 'Payments', value: summary.counts.payments },
            { label: 'Refunds', value: summary.counts.refunds },
            { label: 'Invoices', value: summary.counts.invoices },
            { label: 'Deposits held', value: summary.counts.deposits },
          ].map((item) => (
            <div key={item.label} className="p-6 text-center">
              <p className="text-2xl font-black text-[#111827]">{item.value}</p>
              <p className="mt-1 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
