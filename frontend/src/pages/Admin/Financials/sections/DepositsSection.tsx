import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { PiggyBank, Plus, CheckCircle2, Undo2, Ban } from 'lucide-react';
import { financialService } from '../../../../services/financialService';
import type { Deposit } from '../../../../services/financialService';
import { Panel, Pill, Th, Td, EmptyState } from '../components';
import { money, dateLabel, titleCase } from '../utils';
import { Modal } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';
import { Input } from '../../../../components/ui/Input';
import { Select } from '../../../../components/ui/Select';

const emptyForm = { bookingId: '', amount: '', method: 'cash', notes: '' };

const statusTone: Record<string, 'green' | 'gold' | 'rose' | 'slate'> = {
  held: 'gold',
  applied: 'green',
  refunded: 'rose',
  forfeited: 'slate',
};

export default function DepositsSection() {
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [summary, setSummary] = useState<Record<string, { count: number; total: string | number }>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [listRes, sumRes] = await Promise.all([
        financialService.listDeposits({ limit: 50 }),
        financialService.getDepositSummary(),
      ]);
      if (listRes.success) setDeposits(listRes.data.deposits);
      if (sumRes.success) setSummary(sumRes.data);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't load deposits");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const heldTotal = Number(summary.held?.total ?? 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) {
      toast.error('Enter a deposit amount');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await financialService.createDeposit({
        bookingId: form.bookingId ? Number(form.bookingId) : undefined,
        amount: Number(form.amount),
        method: form.method,
        notes: form.notes.trim() || undefined,
      });
      if (res.success) {
        toast.success('Deposit recorded');
        setIsModalOpen(false);
        setForm(emptyForm);
        fetchData();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't record deposit");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApply = async (deposit: Deposit) => {
    try {
      const res = await financialService.applyDeposit(deposit.id);
      if (res.success) {
        toast.success('Deposit applied');
        fetchData();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't apply deposit");
    }
  };

  const handleRefund = async (deposit: Deposit) => {
    const reason = window.prompt('Reason for refunding this deposit?', 'Deposit refund');
    if (reason === null) return;
    try {
      const res = await financialService.refundDeposit(deposit.id, reason || 'Deposit refund');
      if (res.success) {
        toast.success('Deposit refunded');
        fetchData();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't refund deposit");
    }
  };

  const handleForfeit = async (deposit: Deposit) => {
    if (!window.confirm('Mark this deposit as forfeited? It will no longer be refundable.')) return;
    try {
      const res = await financialService.forfeitDeposit(deposit.id);
      if (res.success) {
        toast.success('Deposit forfeited');
        fetchData();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't forfeit deposit");
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        <div className="rounded-[28px] border border-neutral-border/40 bg-white p-6 shadow-sm">
          <PiggyBank size={20} className="text-amber-500" />
          <p className="mt-4 text-2xl font-black text-[#111827]">{money(heldTotal)}</p>
          <p className="mt-1 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">Deposits held</p>
        </div>
        {(['applied', 'refunded', 'forfeited'] as const).map((status) => (
          <div key={status} className="rounded-[28px] border border-neutral-border/40 bg-white p-6 shadow-sm">
            <p className="text-2xl font-black text-[#111827]">{summary[status]?.count ?? 0}</p>
            <p className="mt-1 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
              {titleCase(status)}
            </p>
          </div>
        ))}
      </div>

      <Panel>
        <div className="flex flex-col gap-4 border-b border-neutral-border/40 px-8 py-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <PiggyBank size={16} className="text-[#14532D]" />
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#111827]">Advance payments</h3>
          </div>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="flex h-11 items-center gap-2 rounded-xl bg-[#14532D] px-5 text-[10px] font-black uppercase tracking-widest text-white hover:bg-[#111827]"
          >
            <Plus size={16} strokeWidth={3} /> Record deposit
          </Button>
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
                  <Th>Guest / Booking</Th>
                  <Th>Method</Th>
                  <Th>Received</Th>
                  <Th>Status</Th>
                  <Th right>Amount</Th>
                  <Th right>Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {deposits.map((deposit, i) => (
                  <motion.tr
                    key={deposit.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.02, 0.3) }}
                    className="hover:bg-gray-50/40"
                  >
                    <Td>
                      <span className="font-mono text-[11px] font-bold text-gray-500">{deposit.reference}</span>
                    </Td>
                    <Td>
                      <span className="font-semibold">
                        {deposit.guest
                          ? `${deposit.guest.firstName} ${deposit.guest.lastName}`
                          : deposit.booking?.bookingNumber ?? '—'}
                      </span>
                    </Td>
                    <Td>{titleCase(deposit.method)}</Td>
                    <Td>
                      <span className="text-[11px] font-bold text-gray-400">{dateLabel(deposit.receivedAt)}</span>
                    </Td>
                    <Td>
                      <Pill tone={statusTone[deposit.status] ?? 'slate'}>{titleCase(deposit.status)}</Pill>
                    </Td>
                    <Td right>
                      <span className="font-black text-[#14532D]">{money(deposit.amount)}</span>
                    </Td>
                    <Td right>
                      {deposit.status === 'held' ? (
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            onClick={() => handleApply(deposit)}
                            title="Apply to booking"
                            className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white"
                          >
                            <CheckCircle2 size={15} strokeWidth={2.5} />
                          </Button>
                          <Button
                            onClick={() => handleRefund(deposit)}
                            title="Refund deposit"
                            className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white"
                          >
                            <Undo2 size={15} strokeWidth={2.5} />
                          </Button>
                          <Button
                            onClick={() => handleForfeit(deposit)}
                            title="Forfeit deposit"
                            className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-50 text-gray-400 hover:bg-[#111827] hover:text-white"
                          >
                            <Ban size={15} strokeWidth={2.5} />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-[11px] font-bold text-gray-300">—</span>
                      )}
                    </Td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {deposits.length === 0 && <EmptyState icon={PiggyBank} label="No deposits recorded yet" />}
          </div>
        )}
      </Panel>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Record deposit" size="sm">
        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          <div className="space-y-2">
            <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Booking ID (optional)</label>
            <Input
              type="number"
              min="1"
              value={form.bookingId}
              onChange={(e) => setForm({ ...form, bookingId: e.target.value })}
              placeholder="Link to a booking"
              className="h-12 rounded-xl border-none bg-neutral-light font-bold shadow-inner"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Amount</label>
              <Input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="0.00"
                className="h-12 rounded-xl border-none bg-neutral-light font-bold shadow-inner"
              />
            </div>
            <div className="space-y-2">
              <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Method</label>
              <Select
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
                className="h-12 w-full rounded-xl border-none bg-neutral-light px-4 font-bold shadow-inner"
                options={[
                  { value: 'cash', label: 'Cash' },
                  { value: 'esewa', label: 'eSewa' },
                  { value: 'khalti', label: 'Khalti' },
                ]}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Notes</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional note..."
              className="w-full resize-none rounded-xl border-none bg-neutral-light p-4 font-bold shadow-inner outline-none focus:ring-2 focus:ring-primary-green"
            />
          </div>
          <div className="flex gap-4 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsModalOpen(false)}
              className="h-14 flex-1 rounded-2xl text-[11px] font-black uppercase tracking-widest text-neutral-text-secondary"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={isSubmitting}
              className="h-14 flex-[2] rounded-2xl bg-[#14532D] text-[11px] font-black uppercase tracking-widest text-white hover:bg-[#111827]"
            >
              Save deposit
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
