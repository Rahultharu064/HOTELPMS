import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { CalendarCheck, Banknote, CreditCard, Undo2, Receipt, Scale } from 'lucide-react';
import { financialService } from '../../../../services/financialService';
import type { DailyClose, DailyClosePreview } from '../../../../services/financialService';
import { Panel, Pill, Th, Td, EmptyState, StatCard } from '../components';
import { money, dateLabel, todayInput } from '../utils';
import { Button } from '../../../../components/ui/Button';
import { Input } from '../../../../components/ui/Input';

export default function DailyCloseSection() {
  const [date, setDate] = useState(todayInput());
  const [preview, setPreview] = useState<DailyClosePreview | null>(null);
  const [history, setHistory] = useState<DailyClose[]>([]);
  const [counted, setCounted] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadPreview = useCallback(async (value: string) => {
    setIsLoading(true);
    try {
      const res = await financialService.previewDailyClose(value);
      if (res.success) setPreview(res.data);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't load day summary");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const res = await financialService.listDailyCloses({ limit: 20 });
      if (res.success) setHistory(res.data.closes);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't load past closes");
    }
  }, []);

  useEffect(() => {
    loadPreview(date);
  }, [date, loadPreview]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleClose = async () => {
    setIsSubmitting(true);
    try {
      const res = await financialService.closeDay({
        businessDate: new Date(date).toISOString(),
        countedClosing: counted ? Number(counted) : undefined,
        notes: notes.trim() || undefined,
      });
      if (res.success) {
        toast.success('Day closed and reconciled');
        setCounted('');
        setNotes('');
        loadPreview(date);
        loadHistory();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't close the day");
    } finally {
      setIsSubmitting(false);
    }
  };

  const expected = preview ? Number(preview.expectedClosing) : 0;
  const difference = counted ? Number(counted) - expected : null;

  return (
    <div className="space-y-8">
      {/* Date picker */}
      <div className="flex flex-col gap-4 rounded-[28px] border border-neutral-border/40 bg-white p-6 shadow-sm md:flex-row md:items-end md:justify-between">
        <div className="w-full md:w-64">
          <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
            Business date
          </label>
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-2 h-12 rounded-xl border-none bg-neutral-light font-bold shadow-inner"
          />
        </div>
        <div className="flex items-center gap-3 text-[11px] font-black uppercase tracking-widest text-gray-400">
          <CalendarCheck size={16} className="text-[#14532D]" />
          Daily reconciliation
        </div>
      </div>

      {/* Day totals */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Opening balance" value={money(preview?.openingBalance)} icon={Scale} tone="slate" delay={0} />
        <StatCard label="Cash taken" value={money(preview?.totalCash)} icon={Banknote} tone="green" delay={0.05} />
        <StatCard label="Digital taken" value={money(preview?.totalDigital)} icon={CreditCard} tone="blue" delay={0.1} />
        <StatCard label="Refunds" value={money(preview?.totalRefunds)} icon={Undo2} tone="rose" delay={0.15} />
        <StatCard label="Expenses" value={money(preview?.totalExpenses)} icon={Receipt} tone="gold" delay={0.2} />
      </div>

      {/* Close panel */}
      <Panel>
        <div className="flex items-center gap-3 border-b border-neutral-border/40 px-8 py-6">
          <Scale size={16} className="text-[#14532D]" />
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#111827]">Close the day</h3>
        </div>
        <div className="grid grid-cols-1 gap-8 p-8 lg:grid-cols-3">
          <div className="rounded-[24px] bg-[#14532D]/5 p-6">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-500">Expected closing</p>
            <p className="mt-2 text-2xl font-black text-[#14532D]">{isLoading ? '—' : money(preview?.expectedClosing)}</p>
            <p className="mt-2 text-[11px] font-semibold text-gray-400">
              Opening + cash + digital − refunds − expenses
            </p>
          </div>
          <div className="space-y-2">
            <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
              Counted closing (Rs.)
            </label>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={counted}
              onChange={(e) => setCounted(e.target.value)}
              placeholder="Actual cash on hand"
              className="h-12 rounded-xl border-none bg-neutral-light font-bold shadow-inner"
            />
            {difference !== null && (
              <p
                className={`ml-2 text-[11px] font-black uppercase tracking-widest ${
                  difference === 0 ? 'text-emerald-600' : 'text-rose-500'
                }`}
              >
                {difference === 0 ? 'Balanced' : `Difference ${money(difference)}`}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Notes</label>
            <Input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional explanation"
              className="h-12 rounded-xl border-none bg-neutral-light font-bold shadow-inner"
            />
            <Button
              onClick={handleClose}
              isLoading={isSubmitting}
              className="mt-2 h-12 w-full rounded-xl bg-[#14532D] text-[10px] font-black uppercase tracking-widest text-white hover:bg-[#111827]"
            >
              Close day
            </Button>
          </div>
        </div>
      </Panel>

      {/* History */}
      <Panel>
        <div className="flex items-center gap-3 border-b border-neutral-border/40 px-8 py-6">
          <CalendarCheck size={16} className="text-[#14532D]" />
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#111827]">Past closes</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50/60">
                <Th>Date</Th>
                <Th>Status</Th>
                <Th right>Cash</Th>
                <Th right>Digital</Th>
                <Th right>Expenses</Th>
                <Th right>Refunds</Th>
                <Th right>Expected</Th>
                <Th right>Counted</Th>
                <Th right>Difference</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {history.map((close, i) => (
                <motion.tr
                  key={close.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.02, 0.3) }}
                  className="hover:bg-gray-50/40"
                >
                  <Td>{dateLabel(close.businessDate)}</Td>
                  <Td>
                    <Pill tone={close.status === 'closed' ? 'green' : 'gold'}>{close.status}</Pill>
                  </Td>
                  <Td right>{money(close.totalCash)}</Td>
                  <Td right>{money(close.totalDigital)}</Td>
                  <Td right>{money(close.totalExpenses)}</Td>
                  <Td right>{money(close.totalRefunds)}</Td>
                  <Td right>
                    <span className="font-black text-[#14532D]">{money(close.expectedClosing)}</span>
                  </Td>
                  <Td right>{money(close.countedClosing)}</Td>
                  <Td right>
                    <span
                      className={
                        close.difference == null
                          ? 'text-gray-300'
                          : Number(close.difference) === 0
                            ? 'text-emerald-600'
                            : 'text-rose-500'
                      }
                    >
                      {close.difference == null ? '—' : money(close.difference)}
                    </span>
                  </Td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {history.length === 0 && <EmptyState icon={CalendarCheck} label="No days closed yet" />}
        </div>
      </Panel>
    </div>
  );
}
