import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { FileText, Plus, RefreshCw, Eye, Ban } from 'lucide-react';
import { financialService } from '../../../../services/financialService';
import type { Invoice } from '../../../../services/financialService';
import { Panel, Pill, Th, Td, EmptyState } from '../components';
import { money, dateLabel, titleCase } from '../utils';
import { Modal } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';
import { Input } from '../../../../components/ui/Input';

const statusTone: Record<string, 'green' | 'gold' | 'rose' | 'slate' | 'blue'> = {
  paid: 'green',
  partially_paid: 'gold',
  issued: 'blue',
  draft: 'slate',
  cancelled: 'rose',
};

const emptyForm = { bookingId: '', dueDate: '', notes: '' };

export default function InvoicesSection() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [active, setActive] = useState<Invoice | null>(null);
  const [form, setForm] = useState(emptyForm);

  const fetchInvoices = async () => {
    setIsLoading(true);
    try {
      const res = await financialService.listInvoices({ limit: 50 });
      if (res.success) setInvoices(res.data.invoices);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't load invoices");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.bookingId) {
      toast.error('Enter the booking ID to invoice');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await financialService.createInvoice({
        bookingId: Number(form.bookingId),
        notes: form.notes.trim() || undefined,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : undefined,
      });
      if (res.success) {
        toast.success(`Invoice ${res.data.invoiceNumber} generated`);
        setIsModalOpen(false);
        setForm(emptyForm);
        fetchInvoices();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't generate invoice");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRefresh = async (invoice: Invoice) => {
    try {
      const res = await financialService.refreshInvoice(invoice.id);
      if (res.success) {
        toast.success('Invoice updated from latest payments');
        fetchInvoices();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't refresh invoice");
    }
  };

  const handleCancel = async (invoice: Invoice) => {
    if (!window.confirm(`Cancel invoice ${invoice.invoiceNumber}?`)) return;
    try {
      const res = await financialService.cancelInvoice(invoice.id);
      if (res.success) {
        toast.success('Invoice cancelled');
        fetchInvoices();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't cancel invoice");
    }
  };

  const openView = async (invoice: Invoice) => {
    try {
      const res = await financialService.getInvoice(invoice.id);
      if (res.success) setActive(res.data);
    } catch {
      setActive(invoice);
    }
  };

  return (
    <div className="space-y-8">
      <Panel>
        <div className="flex flex-col gap-4 border-b border-neutral-border/40 px-8 py-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <FileText size={16} className="text-[#14532D]" />
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#111827]">Invoices</h3>
          </div>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="flex h-11 items-center gap-2 rounded-xl bg-[#14532D] px-5 text-[10px] font-black uppercase tracking-widest text-white hover:bg-[#111827]"
          >
            <Plus size={16} strokeWidth={3} /> New invoice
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
                  <Th>Invoice #</Th>
                  <Th>Booking</Th>
                  <Th>Issued</Th>
                  <Th>Status</Th>
                  <Th right>Total</Th>
                  <Th right>Paid</Th>
                  <Th right>Balance</Th>
                  <Th right>Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {invoices.map((invoice, i) => (
                  <motion.tr
                    key={invoice.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.02, 0.3) }}
                    className="hover:bg-gray-50/40"
                  >
                    <Td>
                      <span className="font-mono text-[12px] font-black text-[#111827]">{invoice.invoiceNumber}</span>
                    </Td>
                    <Td>{invoice.booking?.bookingNumber ?? '—'}</Td>
                    <Td>
                      <span className="text-[11px] font-bold text-gray-400">{dateLabel(invoice.issuedAt)}</span>
                    </Td>
                    <Td>
                      <Pill tone={statusTone[invoice.status] ?? 'slate'}>{titleCase(invoice.status)}</Pill>
                    </Td>
                    <Td right>{money(invoice.total)}</Td>
                    <Td right>
                      <span className="text-emerald-600">{money(invoice.amountPaid)}</span>
                    </Td>
                    <Td right>
                      <span className={Number(invoice.balance) > 0 ? 'text-amber-600' : 'text-gray-400'}>
                        {money(invoice.balance)}
                      </span>
                    </Td>
                    <Td right>
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          onClick={() => openView(invoice)}
                          title="View invoice"
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-50 text-gray-400 hover:bg-[#111827] hover:text-white"
                        >
                          <Eye size={15} strokeWidth={2.5} />
                        </Button>
                        <Button
                          onClick={() => handleRefresh(invoice)}
                          title="Refresh from payments"
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-500 hover:bg-blue-500 hover:text-white"
                        >
                          <RefreshCw size={15} strokeWidth={2.5} />
                        </Button>
                        {invoice.status !== 'cancelled' && (
                          <Button
                            onClick={() => handleCancel(invoice)}
                            title="Cancel invoice"
                            className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white"
                          >
                            <Ban size={15} strokeWidth={2.5} />
                          </Button>
                        )}
                      </div>
                    </Td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {invoices.length === 0 && <EmptyState icon={FileText} label="No invoices yet" />}
          </div>
        )}
      </Panel>

      {/* Create modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Generate invoice" size="sm">
        <form onSubmit={handleCreate} className="space-y-6 p-6">
          <div className="space-y-2">
            <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Booking ID</label>
            <Input
              type="number"
              min="1"
              required
              value={form.bookingId}
              onChange={(e) => setForm({ ...form, bookingId: e.target.value })}
              placeholder="e.g. 1024"
              className="h-12 rounded-xl border-none bg-neutral-light font-bold shadow-inner"
            />
          </div>
          <div className="space-y-2">
            <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Due date</label>
            <Input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className="h-12 rounded-xl border-none bg-neutral-light font-bold shadow-inner"
            />
          </div>
          <div className="space-y-2">
            <label className="ml-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Notes</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional note on the invoice..."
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
              Generate
            </Button>
          </div>
        </form>
      </Modal>

      {/* View modal */}
      <Modal isOpen={!!active} onClose={() => setActive(null)} title={active?.invoiceNumber ?? 'Invoice'} size="md">
        {active && (
          <div className="space-y-6 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-black uppercase tracking-widest text-gray-400">Billed to</p>
                <p className="text-sm font-black text-[#111827]">
                  {active.guest ? `${active.guest.firstName} ${active.guest.lastName}` : active.booking?.bookingNumber}
                </p>
              </div>
              <Pill tone={statusTone[active.status] ?? 'slate'}>{titleCase(active.status)}</Pill>
            </div>

            <div className="overflow-hidden rounded-2xl border border-neutral-border/50">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-50/60">
                    <Th>Description</Th>
                    <Th right>Qty</Th>
                    <Th right>Unit</Th>
                    <Th right>Amount</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(active.lineItems ?? []).map((item, i) => (
                    <tr key={i}>
                      <Td>{item.description}</Td>
                      <Td right>{item.quantity}</Td>
                      <Td right>{money(item.unitPrice)}</Td>
                      <Td right>{money(item.amount)}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ml-auto w-full max-w-xs space-y-2">
              {[
                { label: 'Subtotal', value: money(active.subtotal) },
                { label: 'Discount', value: `-${money(active.discountAmount)}` },
                { label: 'Tax', value: money(active.taxAmount) },
                { label: 'Total', value: money(active.total), strong: true },
                { label: 'Paid', value: money(active.amountPaid) },
                { label: 'Balance', value: money(active.balance), strong: true },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-widest text-gray-400">{row.label}</span>
                  <span className={`text-sm ${row.strong ? 'font-black text-[#111827]' : 'font-bold text-gray-600'}`}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>

            {active.notes && (
              <p className="rounded-2xl bg-neutral-light p-4 text-[12px] font-semibold text-gray-500">{active.notes}</p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
