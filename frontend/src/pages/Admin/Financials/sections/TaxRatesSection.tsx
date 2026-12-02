import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Percent, Plus, Edit2, Trash2, Star } from 'lucide-react';
import { financialService } from '../../../../services/financialService';
import type { TaxRate } from '../../../../services/financialService';
import { Panel, Pill, Th, Td, EmptyState } from '../components';
import { titleCase } from '../utils';
import { Modal } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';
import { Input } from '../../../../components/ui/Input';
import { Select } from '../../../../components/ui/Select';

type FormState = {
  name: string;
  rate: string;
  type: 'percentage' | 'fixed';
  appliesTo: 'room' | 'service' | 'all';
  isDefault: boolean;
  isActive: boolean;
};

const emptyForm: FormState = {
  name: '',
  rate: '',
  type: 'percentage',
  appliesTo: 'all',
  isDefault: false,
  isActive: true,
};

export default function TaxRatesSection() {
  const [rates, setRates] = useState<TaxRate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editing, setEditing] = useState<TaxRate | undefined>(undefined);
  const [form, setForm] = useState<FormState>(emptyForm);

  const fetchRates = async () => {
    setIsLoading(true);
    try {
      const res = await financialService.listTaxRates();
      if (res.success) setRates(res.data);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't load tax rates");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  const openModal = (rate?: TaxRate) => {
    setEditing(rate);
    setForm(
      rate
        ? {
            name: rate.name,
            rate: String(rate.rate),
            type: rate.type,
            appliesTo: rate.appliesTo,
            isDefault: rate.isDefault,
            isActive: rate.isActive,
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
    if (!form.name.trim() || !form.rate) {
      toast.error('Enter a name and rate');
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        rate: Number(form.rate),
        type: form.type,
        appliesTo: form.appliesTo,
        isDefault: form.isDefault,
        isActive: form.isActive,
      };
      const res = editing
        ? await financialService.updateTaxRate(editing.id, payload)
        : await financialService.createTaxRate(payload);
      if (res.success) {
        toast.success(editing ? 'Tax rule updated' : 'Tax rule created');
        closeModal();
        fetchRates();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't save tax rule");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (rate: TaxRate) => {
    if (!window.confirm(`Delete tax rule "${rate.name}"?`)) return;
    try {
      const res = await financialService.deleteTaxRate(rate.id);
      if (res.success) {
        toast.success('Tax rule deleted');
        fetchRates();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't delete tax rule");
    }
  };

  const formatValue = (rate: TaxRate) =>
    rate.type === 'percentage' ? `${Number(rate.rate)}%` : `Rs. ${Number(rate.rate).toLocaleString()}`;

  return (
    <div className="space-y-8">
      <div className="flex items-start gap-4 rounded-[28px] border border-amber-100 bg-amber-50/60 p-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
          <Percent size={18} />
        </div>
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.18em] text-amber-800">Hotel-specific tax rules</p>
          <p className="mt-1 text-[13px] font-semibold leading-relaxed text-amber-900/70">
            Set the taxes applied when generating invoices. One rule can be marked as the default — it is used
            automatically for the relevant charges.
          </p>
        </div>
      </div>

      <Panel>
        <div className="flex flex-col gap-4 border-b border-neutral-border/40 px-8 py-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <Percent size={16} className="text-[#14532D]" />
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#111827]">Tax rates</h3>
          </div>
          <Button
            onClick={() => openModal()}
            className="flex h-11 items-center gap-2 rounded-xl bg-[#14532D] px-5 text-[10px] font-black uppercase tracking-widest text-white hover:bg-[#111827]"
          >
            <Plus size={16} strokeWidth={3} /> Add tax rule
          </Button>
        </div>
        {isLoading ? (
          <div className="space-y-3 p-8">
            {[0, 1].map((i) => (
              <div key={i} className="h-12 w-full rounded-xl skeleton-shimmer" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50/60">
                  <Th>Name</Th>
                  <Th>Rate</Th>
                  <Th>Type</Th>
                  <Th>Applies to</Th>
                  <Th>Default</Th>
                  <Th>Status</Th>
                  <Th right>Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {rates.map((rate, i) => (
                  <motion.tr
                    key={rate.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.03, 0.3) }}
                    className="hover:bg-gray-50/40"
                  >
                    <Td>
                      <span className="font-black text-[#111827]">{rate.name}</span>
                    </Td>
                    <Td>
                      <span className="font-black text-[#14532D]">{formatValue(rate)}</span>
                    </Td>
                    <Td>{titleCase(rate.type)}</Td>
                    <Td>{titleCase(rate.appliesTo)}</Td>
                    <Td>
                      {rate.isDefault ? (
                        <Pill tone="gold">
                          <Star size={10} /> Default
                        </Pill>
                      ) : (
                        <span className="text-[11px] font-bold text-gray-300">—</span>
                      )}
                    </Td>
                    <Td>
                      <Pill tone={rate.isActive ? 'green' : 'slate'}>{rate.isActive ? 'Active' : 'Inactive'}</Pill>
                    </Td>
                    <Td right>
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          onClick={() => openModal(rate)}
                          title="Edit tax rule"
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-50 text-gray-400 hover:bg-[#111827] hover:text-white"
                        >
                          <Edit2 size={14} strokeWidth={2.5} />
                        </Button>
                        <Button
                          onClick={() => handleDelete(rate)}
                          title="Delete tax rule"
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
            {rates.length === 0 && <EmptyState icon={Percent} label="No tax rules configured" />}
          </div>
        )}
      </Panel>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editing ? 'Edit tax rule' : 'Add tax rule'} size="md">
        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Name</label>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. VAT 13%"
                className="h-12 rounded-xl border-none bg-neutral-light font-bold shadow-inner"
              />
            </div>
            <div className="space-y-2">
              <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                {form.type === 'percentage' ? 'Rate (%)' : 'Fixed amount (Rs.)'}
              </label>
              <Input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.rate}
                onChange={(e) => setForm({ ...form, rate: e.target.value })}
                placeholder={form.type === 'percentage' ? '13' : '500'}
                className="h-12 rounded-xl border-none bg-neutral-light font-bold shadow-inner"
              />
            </div>
            <div className="space-y-2">
              <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Type</label>
              <Select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as FormState['type'] })}
                className="h-12 w-full rounded-xl border-none bg-neutral-light px-4 font-bold shadow-inner"
                options={[
                  { value: 'percentage', label: 'Percentage' },
                  { value: 'fixed', label: 'Fixed amount' },
                ]}
              />
            </div>
            <div className="space-y-2">
              <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Applies to</label>
              <Select
                value={form.appliesTo}
                onChange={(e) => setForm({ ...form, appliesTo: e.target.value as FormState['appliesTo'] })}
                className="h-12 w-full rounded-xl border-none bg-neutral-light px-4 font-bold shadow-inner"
                options={[
                  { value: 'all', label: 'Everything' },
                  { value: 'room', label: 'Rooms only' },
                  { value: 'service', label: 'Services only' },
                ]}
              />
            </div>
            <div className="space-y-2">
              <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Default rule</label>
              <Select
                value={form.isDefault ? 'true' : 'false'}
                onChange={(e) => setForm({ ...form, isDefault: e.target.value === 'true' })}
                className="h-12 w-full rounded-xl border-none bg-neutral-light px-4 font-bold shadow-inner"
                options={[
                  { value: 'false', label: 'No' },
                  { value: 'true', label: 'Yes — use automatically' },
                ]}
              />
            </div>
            <div className="space-y-2">
              <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Status</label>
              <Select
                value={form.isActive ? 'true' : 'false'}
                onChange={(e) => setForm({ ...form, isActive: e.target.value === 'true' })}
                className="h-12 w-full rounded-xl border-none bg-neutral-light px-4 font-bold shadow-inner"
                options={[
                  { value: 'true', label: 'Active' },
                  { value: 'false', label: 'Inactive' },
                ]}
              />
            </div>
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
              {editing ? 'Save changes' : 'Create rule'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
