import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { Link2, SearchX, AlertTriangle, GitCompareArrows, CheckCircle2 } from 'lucide-react';
import { financialService } from '../../../../services/financialService';
import type { DateRange, ReconciliationResult } from '../../../../services/financialService';
import { Panel, Pill, Th, Td, EmptyState } from '../components';
import { money, titleCase } from '../utils';

export default function ReconciliationSection({ range }: { range: DateRange }) {
  const [result, setResult] = useState<ReconciliationResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    financialService
      .reconcile(range)
      .then((res) => {
        if (active && res.success) setResult(res.data);
      })
      .catch((error: any) => {
        if (active) toast.error(error?.response?.data?.message || "Couldn't run reconciliation");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range.startDate, range.endDate]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-[28px] border border-neutral-border/40 bg-white skeleton-shimmer" />
          ))}
        </div>
        <div className="h-64 rounded-[32px] border border-neutral-border/40 bg-white skeleton-shimmer" />
      </div>
    );
  }

  if (!result) return null;

  const { summary } = result;
  const clean = summary.unmatched === 0 && summary.orphanTransactions === 0 && summary.inconsistent === 0;

  const summaryCards = [
    { label: 'Payments checked', value: summary.totalPayments, tone: 'slate' as const, icon: GitCompareArrows },
    { label: 'Matched', value: summary.matched, tone: 'green' as const, icon: CheckCircle2 },
    { label: 'Unmatched', value: summary.unmatched, tone: 'rose' as const, icon: SearchX },
    { label: 'Needs review', value: summary.orphanTransactions + summary.inconsistent, tone: 'gold' as const, icon: AlertTriangle },
  ];

  return (
    <div className="space-y-10">
      <div
        className={`flex items-start gap-4 rounded-[28px] border p-6 ${
          clean ? 'border-emerald-100 bg-emerald-50/60' : 'border-amber-100 bg-amber-50/60'
        }`}
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
            clean ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
          }`}
        >
          {clean ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
        </div>
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.18em] text-[#111827]">
            {clean ? 'Everything lines up' : 'Some payments need a closer look'}
          </p>
          <p className="mt-1 text-[13px] font-semibold leading-relaxed text-gray-500">
            We match every recorded payment against its payment gateway transaction by reference. Anything
            unpaired, orphaned, or in conflicting states shows up below.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <div key={card.label} className="rounded-[28px] border border-neutral-border/40 bg-white p-6 shadow-sm">
            <card.icon
              size={20}
              className={
                card.tone === 'green'
                  ? 'text-emerald-600'
                  : card.tone === 'rose'
                    ? 'text-rose-500'
                    : card.tone === 'gold'
                      ? 'text-amber-500'
                      : 'text-slate-500'
              }
            />
            <p className="mt-4 text-2xl font-black text-[#111827]">{card.value}</p>
            <p className="mt-1 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Matched */}
      <Panel>
        <div className="flex items-center gap-3 border-b border-neutral-border/40 px-8 py-6">
          <Link2 size={16} className="text-[#14532D]" />
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#111827]">Matched payments</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50/60">
                <Th>Reference</Th>
                <Th>Booking</Th>
                <Th>Method</Th>
                <Th>Payment</Th>
                <Th>Transaction</Th>
                <Th right>Amount</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {result.matched.map((row) => (
                <tr key={row.paymentId} className="hover:bg-gray-50/40">
                  <Td>
                    <span className="font-mono text-[11px] font-bold text-gray-500">{row.reference}</span>
                  </Td>
                  <Td>{row.bookingNumber ?? '—'}</Td>
                  <Td>{titleCase(row.method)}</Td>
                  <Td>
                    <Pill tone={row.paymentStatus === 'completed' ? 'green' : 'slate'}>{titleCase(row.paymentStatus)}</Pill>
                  </Td>
                  <Td>
                    <Pill tone={row.transactionStatus === 'success' ? 'green' : 'gold'}>{titleCase(row.transactionStatus)}</Pill>
                  </Td>
                  <Td right>{money(row.amount)}</Td>
                </tr>
              ))}
            </tbody>
          </table>
          {result.matched.length === 0 && <EmptyState icon={Link2} label="No matched payments" />}
        </div>
      </Panel>

      {/* Unmatched */}
      {result.unmatchedPayments.length > 0 && (
        <Panel>
          <div className="flex items-center gap-3 border-b border-neutral-border/40 px-8 py-6">
            <SearchX size={16} className="text-rose-500" />
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#111827]">Unmatched payments</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50/60">
                  <Th>Reference</Th>
                  <Th>Booking</Th>
                  <Th>Method</Th>
                  <Th>Status</Th>
                  <Th>Issue</Th>
                  <Th right>Amount</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {result.unmatchedPayments.map((row) => (
                  <tr key={row.paymentId} className="hover:bg-gray-50/40">
                    <Td>
                      <span className="font-mono text-[11px] font-bold text-gray-500">{row.reference ?? '—'}</span>
                    </Td>
                    <Td>{row.bookingNumber ?? '—'}</Td>
                    <Td>{titleCase(row.method)}</Td>
                    <Td>
                      <Pill tone={row.status === 'completed' ? 'green' : 'slate'}>{titleCase(row.status)}</Pill>
                    </Td>
                    <Td>
                      <span className="font-semibold text-rose-500">{row.issue}</span>
                    </Td>
                    <Td right>{money(row.amount)}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {/* Orphan transactions */}
      {result.orphanTransactions.length > 0 && (
        <Panel>
          <div className="flex items-center gap-3 border-b border-neutral-border/40 px-8 py-6">
            <AlertTriangle size={16} className="text-amber-500" />
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#111827]">Orphan transactions</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50/60">
                  <Th>Reference</Th>
                  <Th>Provider</Th>
                  <Th>Status</Th>
                  <Th right>Amount</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {result.orphanTransactions.map((row) => (
                  <tr key={row.transactionId} className="hover:bg-gray-50/40">
                    <Td>
                      <span className="font-mono text-[11px] font-bold text-gray-500">{row.reference}</span>
                    </Td>
                    <Td>{titleCase(row.provider)}</Td>
                    <Td>
                      <Pill tone="gold">{titleCase(row.status)}</Pill>
                    </Td>
                    <Td right>{money(row.amount)}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  );
}
