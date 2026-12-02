import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Receipt, Plus, Edit2, Trash2 } from 'lucide-react';
import { financialService } from '../../../../services/financialService';
import type { DateRange, Expense, ExpenseCategory } from '../../../../services/financialService';
import { Panel, Th, Td, EmptyState } from '../components';
import { money, dateLabel, CATEGORY_LABELS, titleCase } from '../utils';
import { Modal } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';
import { Input } from '../../../../components/ui/Input';
import { Select } from '../../../../components/ui/Select';

const CATEGORIES: ExpenseCategory[] = [
  'salaries',
  'utilities',
  'supplies',
  'maintenance',
  'marketing',
  'food_beverage',
  'rent',
  'transportation',
  'miscellaneous',
];

type FormState = {
  category: ExpenseCategory;
  vendor: string;
  description: string;
  amount: string;
  method: string;
  reference: string;
  incurredAt: string;
};

const emptyForm: FormState = {
  category: 'miscellaneous',
  vendor: '',
  description: '',
  amount: '',
  method: 'cash',
  reference: '',
  incurredAt: new Date().toISOString().slice(0, 10),
};

export default function ExpensesSection({ range }: { range: DateRange }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [total, setTotal] = useState<string | number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editing, setEditing] = useState<Expense | undefined>(undefined);
  const [form, setForm] = useState<FormState>(emptyForm);

  const fetchExpenses = async () => {
    setIsLoading(true);
    try {
      const res = await financialService.listExpenses({ limit: 100, ...range });
      if (res.success) {
        setExpenses(res.data.expenses);
        setTotal(res.data.totalAmount);
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't load expenses");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [range.startDate, range.endDate]);

  const openModal = (expense?: Expense) => {
    setEditing(expense);
    setForm(
      expense
        ? {
            category: expense.category,
            vendor: expense.vendor ?? '',
            description: expense.description ?? '',
            amount: String(expense.amount),
            method: expense.method,
            reference: expense.reference ?? '',
            incurredAt: expense.incurredAt.slice(0, 10),
          }
        : emptyForm
    );
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditing(undefined);
    setForm(emptyForm);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) {
      toast.error('Enter an expense amount');
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = {
        category: form.category,
        vendor: form.vendor.trim() || undefined,
        description: form.description.trim() || undefined,
        amount: Number(form.amount),
        method: form.method,
        reference: form.reference.trim() || undefined,
        incurredAt: form.incurredAt ? new Date(form.incurredAt).toISOString() : undefined,
      };
      const res = editing
        ? await financialService.updateExpense(editing.id, payload as any)
        : await financialService.createExpense(payload);
      if (res.success) {
        toast.success(editing ? 'Expense updated' : 'Expense recorded');
        closeModal();
        fetchExpenses();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't save expense");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (expense: Expense) => {
    if (!window.confirm('Delete this expense permanently?')) return;
    try {
      const res = await financialService.deleteExpense(expense.id);
      if (res.success) {
        toast.success('Expense deleted');
        fetchExpenses();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't delete expense");
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-[28px] border border-neutral-border/40 bg-white p-6 shadow-sm">
          <Receipt size={20} className="text-rose-500" />
          <p className="mt-4 text-2xl font-black text-[#111827]">{money(total)}</p>
          <p className="mt-1 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">Total expenses</p>
        </div>
        <div className="rounded-[28px] border border-neutral-border/40 bg-white p-6 shadow-sm">
          <p className="text-2xl font-black text-[#111827]">{expenses.length}</p>
          <p className="mt-4 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">Records</p>
        </div>
        <div className="rounded-[28px] border border-neutral-border/40 bg-white p-6 shadow-sm">
          <p className="text-2xl font-black text-[#111827]">
            {new Set(expenses.map((e) => e.category)).size}
          </p>
          <p className="mt-4 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">Categories used</p>
        </div>
      </div>

      <Panel>
        <div className="flex flex-col gap-4 border-b border-neutral-border/40 px-8 py-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <Receipt size={16} className="text-[#14532D]" />
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#111827]">Operating costs</h3>
          </div>
          <Button
            onClick={() => openModal()}
            className="flex h-11 items-center gap-2 rounded-xl bg-[#14532D] px-5 text-[10px] font-black uppercase tracking-widest text-white hover:bg-[#111827]"
          >
            <Plus size={16} strokeWidth={3} /> Add expense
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
                  <Th>Date</Th>
                  <Th>Category</Th>
                  <Th>Vendor</Th>
                  <Th>Description</Th>
                  <Th>Method</Th>
                  <Th right>Amount</Th>
                  <Th right>Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {expenses.map((expense, i) => (
                  <motion.tr
                    key={expense.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.015, 0.3) }}
                    className="hover:bg-gray-50/40"
                  >
                    <Td>
                      <span className="text-[11px] font-bold text-gray-400">{dateLabel(expense.incurredAt)}</span>
                    </Td>
                    <Td>{CATEGORY_LABELS[expense.category] ?? titleCase(expense.category)}</Td>
                    <Td>{expense.vendor ?? '—'}</Td>
                    <Td>
                      <span className="font-semibold text-gray-500">{expense.description ?? '—'}</span>
                    </Td>
                    <Td>{titleCase(expense.method)}</Td>
                    <Td right>
                      <span className="font-black text-rose-500">{money(expense.amount)}</span>
                    </Td>
                    <Td right>
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          onClick={() => openModal(expense)}
                          title="Edit expense"
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-50 text-gray-400 hover:bg-[#111827] hover:text-white"
                        >
                          <Edit2 size={14} strokeWidth={2.5} />
                        </Button>
                        <Button
                          onClick={() => handleDelete(expense)}
                          title="Delete expense"
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white"
                        >
                          <Trash2 size={14} strokeWidth={2.5} />
                        </Button>
                      </div>
                    </Td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {expenses.length === 0 && <EmptyState icon={Receipt} label="No expenses for this range" />}
          </div>
        )}
      </Panel>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editing ? 'Edit expense' : 'Add expense'} size="md">
        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Category</label>
              <Select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as ExpenseCategory })}
                className="h-12 w-full rounded-xl border-none bg-neutral-light px-4 font-bold shadow-inner"
                options={CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS[c] ?? c }))}
              />
            </div>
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
              <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Vendor</label>
              <Input
                value={form.vendor}
                onChange={(e) => setForm({ ...form, vendor: e.target.value })}
                placeholder="Who was paid"
                className="h-12 rounded-xl border-none bg-neutral-light font-bold shadow-inner"
              />
            </div>
            <div className="space-y-2">
              <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Payment method</label>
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
            <div className="space-y-2">
              <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Reference</label>
              <Input
                value={form.reference}
                onChange={(e) => setForm({ ...form, reference: e.target.value })}
                placeholder="Bill or voucher no."
                className="h-12 rounded-xl border-none bg-neutral-light font-bold shadow-inner"
              />
            </div>
            <div className="space-y-2">
              <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Date incurred</label>
              <Input
                type="date"
                value={form.incurredAt}
                onChange={(e) => setForm({ ...form, incurredAt: e.target.value })}
                className="h-12 rounded-xl border-none bg-neutral-light font-bold shadow-inner"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What was this for?"
              className="w-full resize-none rounded-xl border-none bg-neutral-light p-4 font-bold shadow-inner outline-none focus:ring-2 focus:ring-primary-green"
            />
          </div>
          <div className="flex gap-4 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={closeModal}
              className="h-14 flex-1 rounded-2xl text-[11px] font-black uppercase tracking-widest text-neutral-text-secondary"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={isSubmitting}
              className="h-14 flex-[2] rounded-2xl bg-[#14532D] text-[11px] font-black uppercase tracking-widest text-white hover:bg-[#111827]"
            >
              {editing ? 'Save changes' : 'Record expense'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
