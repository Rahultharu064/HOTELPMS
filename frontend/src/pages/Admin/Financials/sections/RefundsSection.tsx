import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Undo2, Hash, Wallet } from 'lucide-react';
import { financialService } from '../../../../services/financialService';
import type { DateRange, Refund } from '../../../../services/financialService';
import { Panel, Pill, Th, Td, EmptyState } from '../components';
import { money, dateTimeLabel, titleCase } from '../utils';

export default function RefundsSection({ range }: { range: DateRange }) {
  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [summary, setSummary] = useState<{ count: number; total: string | number } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    Promise.all([financialService.listRefunds({ limit: 50, ...range }), financialService.getRefundSummary(range)])
      .then(([listRes, sumRes]) => {
        if (!active) return;
        if (listRes.success) setRefunds(listRes.data.refunds);
        if (sumRes.success) setSummary(sumRes.data);
      })
      .catch((error: any) => {
        if (active) toast.error(error?.response?.data?.message || "Couldn't load refunds");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range.startDate, range.endDate]);

  const statusTone = (status: string) =>
    status === 'completed' ? 'green' : status === 'failed' ? 'rose' : 'gold';

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-[28px] border border-neutral-border/40 bg-white p-6 shadow-sm">
          <Undo2 size={20} className="text-rose-500" />
          <p className="mt-4 text-2xl font-black text-[#111827]">{summary?.count ?? 0}</p>
          <p className="mt-1 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">Refunds issued</p>
        </div>
        <div className="rounded-[28px] border border-neutral-border/40 bg-white p-6 shadow-sm">
          <Wallet size={20} className="text-[#14532D]" />
          <p className="mt-4 text-2xl font-black text-[#111827]">{money(summary?.total)}</p>
          <p className="mt-1 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">Total refunded</p>
        </div>
        <div className="rounded-[28px] border border-neutral-border/40 bg-white p-6 shadow-sm">
          <Hash size={20} className="text-slate-500" />
          <p className="mt-4 text-2xl font-black text-[#111827]">{refunds.length}</p>
          <p className="mt-1 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">Shown</p>
        </div>
      </div>

      <Panel>
        <div className="flex items-center gap-3 border-b border-neutral-border/40 px-8 py-6">
          <Undo2 size={16} className="text-[#14532D]" />
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#111827]">Refund history</h3>
        </div>
        {isLoading ? (
          <div className="space-y-3 p-8">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-12 w-full rounded-xl skeleton-shimmer" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50/60">
                  <Th>Reference</Th>
                  <Th>Booking</Th>
                  <Th>Method</Th>
                  <Th>Reason</Th>
                  <Th>Processed</Th>
                  <Th>Status</Th>
                  <Th right>Amount</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {refunds.map((refund, i) => (
                  <motion.tr
                    key={refund.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.02, 0.3) }}
                    className="hover:bg-gray-50/40"
                  >
                    <Td>
                      <span className="font-mono text-[11px] font-bold text-gray-500">{refund.reference}</span>
                    </Td>
                    <Td>{refund.booking?.bookingNumber ?? '—'}</Td>
                    <Td>{titleCase(refund.method)}</Td>
                    <Td>
                      <span className="font-semibold text-gray-500">{refund.reason ?? '—'}</span>
                    </Td>
                    <Td>
                      <span className="text-[11px] font-bold text-gray-400">{dateTimeLabel(refund.processedAt)}</span>
                    </Td>
                    <Td>
                      <Pill tone={statusTone(refund.status)}>{titleCase(refund.status)}</Pill>
                    </Td>
                    <Td right>
                      <span className="font-black text-rose-500">-{money(refund.amount)}</span>
                    </Td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {refunds.length === 0 && <EmptyState icon={Undo2} label="No refunds for this range" />}
          </div>
        )}
      </Panel>
    </div>
  );
}
