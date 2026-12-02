import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { BookOpen, Scale, CheckCircle2, XCircle } from 'lucide-react';
import { financialService } from '../../../../services/financialService';
import type { DateRange, LedgerEntry, TrialBalance } from '../../../../services/financialService';
import { Panel, Pill, Th, Td, EmptyState } from '../components';
import { money, dateTimeLabel, titleCase } from '../utils';

const sourceTone: Record<string, 'green' | 'rose' | 'gold' | 'blue'> = {
  payment: 'green',
  refund: 'rose',
  expense: 'gold',
  revenue: 'blue',
};

export default function LedgerSection({ range }: { range: DateRange }) {
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [trial, setTrial] = useState<TrialBalance | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    Promise.all([financialService.getLedger(range), financialService.getTrialBalance(range)])
      .then(([ledgerRes, trialRes]) => {
        if (!active) return;
        if (ledgerRes.success) setEntries(ledgerRes.data);
        if (trialRes.success) setTrial(trialRes.data);
      })
      .catch((error: any) => {
        if (active) toast.error(error?.response?.data?.message || "Couldn't load the ledger");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range.startDate, range.endDate]);

  return (
    <div className="space-y-10">
      <div className="flex items-start gap-4 rounded-[28px] border border-slate-100 bg-slate-50/60 p-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
          <BookOpen size={18} />
        </div>
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-700">How this ledger works</p>
          <p className="mt-1 text-[13px] font-semibold leading-relaxed text-slate-700/70">
            Every money movement produces a balanced debit and credit pair, derived live from payments,
            refunds, expenses and revenue recognition. Debit always equals credit.
          </p>
        </div>
      </div>

      {/* Trial balance */}
      <Panel>
        <div className="flex items-center justify-between border-b border-neutral-border/40 px-8 py-6">
          <div className="flex items-center gap-3">
            <Scale size={16} className="text-[#14532D]" />
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#111827]">Trial balance</h3>
          </div>
          {trial && (
            <Pill tone={trial.balanced ? 'green' : 'rose'}>
              {trial.balanced ? <CheckCircle2 size={10} /> : <XCircle size={10} />}
              {trial.balanced ? 'Balanced' : 'Out of balance'}
            </Pill>
          )}
        </div>
        {isLoading ? (
          <div className="space-y-3 p-8">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-10 w-full rounded-xl skeleton-shimmer" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50/60">
                  <Th>Account</Th>
                  <Th right>Debit</Th>
                  <Th right>Credit</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {trial?.rows.map((row) => (
                  <tr key={row.account} className="hover:bg-gray-50/40">
                    <Td>{row.account}</Td>
                    <Td right>{Number(row.debit) ? money(row.debit) : '—'}</Td>
                    <Td right>{Number(row.credit) ? money(row.credit) : '—'}</Td>
                  </tr>
                ))}
                {trial && (
                  <tr className="bg-[#14532D]/5 font-black">
                    <Td>Total</Td>
                    <Td right>{money(trial.totalDebit)}</Td>
                    <Td right>{money(trial.totalCredit)}</Td>
                  </tr>
                )}
              </tbody>
            </table>
            {trial?.rows.length === 0 && <EmptyState icon={Scale} label="No entries for this range" />}
          </div>
        )}
      </Panel>

      {/* Journal entries */}
      <Panel>
        <div className="flex items-center justify-between border-b border-neutral-border/40 px-8 py-6">
          <div className="flex items-center gap-3">
            <BookOpen size={16} className="text-[#14532D]" />
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#111827]">Journal entries</h3>
          </div>
          <span className="text-[11px] font-black uppercase tracking-widest text-gray-400">
            {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>
        {isLoading ? (
          <div className="space-y-3 p-8">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-12 w-full rounded-xl skeleton-shimmer" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50/60">
                  <Th>Date</Th>
                  <Th>Reference</Th>
                  <Th>Description</Th>
                  <Th>Debit account</Th>
                  <Th>Credit account</Th>
                  <Th right>Amount</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {entries.map((entry, i) => (
                  <motion.tr
                    key={`${entry.reference}-${i}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.015, 0.3) }}
                    className="hover:bg-gray-50/40"
                  >
                    <Td>
                      <span className="text-[11px] font-bold text-gray-400">{dateTimeLabel(entry.date)}</span>
                    </Td>
                    <Td>
                      <span className="font-mono text-[11px] font-bold text-gray-500">{entry.reference}</span>
                    </Td>
                    <Td>
                      <div className="flex items-center gap-3">
                        <Pill tone={sourceTone[entry.source] ?? 'slate'}>{titleCase(entry.source)}</Pill>
                        <span className="font-semibold text-[#111827]">{entry.description}</span>
                      </div>
                    </Td>
                    <Td>{entry.debitAccount}</Td>
                    <Td>{entry.creditAccount}</Td>
                    <Td right>
                      <span className="font-black text-[#14532D]">{money(entry.amount)}</span>
                    </Td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {entries.length === 0 && <EmptyState icon={BookOpen} label="No journal entries for this range" />}
          </div>
        )}
      </Panel>
    </div>
  );
}
