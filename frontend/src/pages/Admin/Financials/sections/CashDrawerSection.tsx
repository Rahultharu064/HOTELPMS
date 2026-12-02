import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Wallet, Lock, Unlock, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { financialService } from '../../../../services/financialService';
import type { CashDrawerSession } from '../../../../services/financialService';
import { Panel, Pill, Th, Td, EmptyState } from '../components';
import { money, dateTimeLabel } from '../utils';
import { Modal } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';
import { Input } from '../../../../components/ui/Input';

export default function CashDrawerSection() {
  const [current, setCurrent] = useState<CashDrawerSession | null>(null);
  const [history, setHistory] = useState<CashDrawerSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [isCloseModal, setIsCloseModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openForm, setOpenForm] = useState({ openingFloat: '', notes: '' });
  const [closeForm, setCloseForm] = useState({ countedCash: '', notes: '' });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [curRes, histRes] = await Promise.all([
        financialService.getCurrentCashDrawer(),
        financialService.listCashDrawers({ limit: 20 }),
      ]);
      if (curRes.success) setCurrent(curRes.data);
      if (histRes.success) setHistory(histRes.data.sessions);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't load cash drawer");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpen = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await financialService.openCashDrawer({
        openingFloat: openForm.openingFloat ? Number(openForm.openingFloat) : 0,
        notes: openForm.notes.trim() || undefined,
      });
      if (res.success) {
        toast.success('Cash drawer opened');
        setIsOpenModal(false);
        setOpenForm({ openingFloat: '', notes: '' });
        fetchData();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't open cash drawer");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return;
    if (!closeForm.countedCash) {
      toast.error('Enter the counted cash amount');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await financialService.closeCashDrawer(current.id, {
        countedCash: Number(closeForm.countedCash),
        notes: closeForm.notes.trim() || undefined,
      });
      if (res.success) {
        toast.success('Cash drawer closed');
        setIsCloseModal(false);
        setCloseForm({ countedCash: '', notes: '' });
        fetchData();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't close cash drawer");
    } finally {
      setIsSubmitting(false);
    }
  };

  const expected = current ? Number(current.expectedCash ?? current.openingFloat) : 0;
  const movements = current?.movements;

  return (
    <div className="space-y-8">
      {/* Current session */}
      <Panel className={current ? 'border-emerald-200' : ''}>
        <div className="flex flex-col gap-4 border-b border-neutral-border/40 px-8 py-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <Wallet size={16} className="text-[#14532D]" />
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#111827]">
              {current ? 'Drawer is open' : 'Drawer is closed'}
            </h3>
            {current && <Pill tone="green">Open since {dateTimeLabel(current.openedAt)}</Pill>}
          </div>
          {current ? (
            <Button
              onClick={() => setIsCloseModal(true)}
              className="flex h-11 items-center gap-2 rounded-xl bg-rose-500 px-5 text-[10px] font-black uppercase tracking-widest text-white hover:bg-rose-600"
            >
              <Lock size={15} strokeWidth={2.5} /> Close drawer
            </Button>
          ) : (
            <Button
              onClick={() => setIsOpenModal(true)}
              className="flex h-11 items-center gap-2 rounded-xl bg-[#14532D] px-5 text-[10px] font-black uppercase tracking-widest text-white hover:bg-[#111827]"
            >
              <Unlock size={15} strokeWidth={2.5} /> Open drawer
            </Button>
          )}
        </div>

        {current && (
          <div className="grid grid-cols-1 gap-6 p-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-[24px] bg-neutral-light/60 p-6">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">Opening float</p>
              <p className="mt-2 text-xl font-black text-[#111827]">{money(current.openingFloat)}</p>
            </div>
            <div className="rounded-[24px] bg-emerald-50 p-6">
              <div className="flex items-center gap-2 text-emerald-600">
                <ArrowDownCircle size={15} />
                <p className="text-[10px] font-black uppercase tracking-[0.18em]">Cash in</p>
              </div>
              <p className="mt-2 text-xl font-black text-emerald-700">{money(movements?.cashIn)}</p>
            </div>
            <div className="rounded-[24px] bg-rose-50 p-6">
              <div className="flex items-center gap-2 text-rose-500">
                <ArrowUpCircle size={15} />
                <p className="text-[10px] font-black uppercase tracking-[0.18em]">Cash out</p>
              </div>
              <p className="mt-2 text-xl font-black text-rose-600">{money(movements?.cashOut)}</p>
              <p className="mt-1 text-[10px] font-bold text-rose-400">
                Refunds {money(movements?.refundsOut)} · Expenses {money(movements?.expensesOut)}
              </p>
            </div>
            <div className="rounded-[24px] bg-[#14532D]/5 p-6">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-500">Expected in drawer</p>
              <p className="mt-2 text-xl font-black text-[#14532D]">{money(expected)}</p>
            </div>
          </div>
        )}
      </Panel>

      {/* History */}
      <Panel>
        <div className="flex items-center gap-3 border-b border-neutral-border/40 px-8 py-6">
          <Wallet size={16} className="text-[#14532D]" />
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#111827]">Drawer sessions</h3>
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
                  <Th>Opened by</Th>
                  <Th>Opened</Th>
                  <Th>Closed</Th>
                  <Th right>Float</Th>
                  <Th right>Expected</Th>
                  <Th right>Counted</Th>
                  <Th right>Difference</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {history.map((session, i) => (
                  <motion.tr
                    key={session.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.02, 0.3) }}
                    className="hover:bg-gray-50/40"
                  >
                    <Td>{session.openedBy}</Td>
                    <Td>
                      <span className="text-[11px] font-bold text-gray-400">{dateTimeLabel(session.openedAt)}</span>
                    </Td>
                    <Td>
                      <span className="text-[11px] font-bold text-gray-400">{dateTimeLabel(session.closedAt)}</span>
                    </Td>
                    <Td right>{money(session.openingFloat)}</Td>
                    <Td right>{money(session.expectedCash)}</Td>
                    <Td right>{money(session.countedCash)}</Td>
                    <Td right>
                      <span
                        className={
                          session.difference == null
                            ? 'text-gray-300'
                            : Number(session.difference) === 0
                              ? 'text-emerald-600'
                              : 'text-rose-500'
                        }
                      >
                        {session.difference == null ? '—' : money(session.difference)}
                      </span>
                    </Td>
                    <Td>
                      <Pill tone={session.status === 'open' ? 'green' : 'slate'}>{session.status}</Pill>
                    </Td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {history.length === 0 && <EmptyState icon={Wallet} label="No drawer sessions yet" />}
          </div>
        )}
      </Panel>

      {/* Open modal */}
      <Modal isOpen={isOpenModal} onClose={() => setIsOpenModal(false)} title="Open cash drawer" size="sm">
        <form onSubmit={handleOpen} className="space-y-6 p-6">
          <div className="space-y-2">
            <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
              Opening float (Rs.)
            </label>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={openForm.openingFloat}
              onChange={(e) => setOpenForm({ ...openForm, openingFloat: e.target.value })}
              placeholder="Cash already in the drawer"
              className="h-12 rounded-xl border-none bg-neutral-light font-bold shadow-inner"
            />
          </div>
          <div className="space-y-2">
            <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Notes</label>
            <Input
              value={openForm.notes}
              onChange={(e) => setOpenForm({ ...openForm, notes: e.target.value })}
              placeholder="Optional"
              className="h-12 rounded-xl border-none bg-neutral-light font-bold shadow-inner"
            />
          </div>
          <div className="flex gap-4 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsOpenModal(false)}
              className="h-14 flex-1 rounded-2xl text-[11px] font-black uppercase tracking-widest text-neutral-text-secondary"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={isSubmitting}
              className="h-14 flex-[2] rounded-2xl bg-[#14532D] text-[11px] font-black uppercase tracking-widest text-white hover:bg-[#111827]"
            >
              Open drawer
            </Button>
          </div>
        </form>
      </Modal>

      {/* Close modal */}
      <Modal isOpen={isCloseModal} onClose={() => setIsCloseModal(false)} title="Close cash drawer" size="sm">
        <form onSubmit={handleClose} className="space-y-6 p-6">
          <div className="rounded-2xl bg-neutral-light/70 p-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Expected in drawer</p>
            <p className="mt-1 text-lg font-black text-[#14532D]">{money(expected)}</p>
          </div>
          <div className="space-y-2">
            <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
              Counted cash (Rs.)
            </label>
            <Input
              type="number"
              min="0"
              step="0.01"
              required
              value={closeForm.countedCash}
              onChange={(e) => setCloseForm({ ...closeForm, countedCash: e.target.value })}
              placeholder="Actual cash counted"
              className="h-12 rounded-xl border-none bg-neutral-light font-bold shadow-inner"
            />
          </div>
          <div className="space-y-2">
            <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Notes</label>
            <Input
              value={closeForm.notes}
              onChange={(e) => setCloseForm({ ...closeForm, notes: e.target.value })}
              placeholder="Explain any difference"
              className="h-12 rounded-xl border-none bg-neutral-light font-bold shadow-inner"
            />
          </div>
          <div className="flex gap-4 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsCloseModal(false)}
              className="h-14 flex-1 rounded-2xl text-[11px] font-black uppercase tracking-widest text-neutral-text-secondary"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={isSubmitting}
              className="h-14 flex-[2] rounded-2xl bg-rose-500 text-[11px] font-black uppercase tracking-widest text-white hover:bg-rose-600"
            >
              Close drawer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
