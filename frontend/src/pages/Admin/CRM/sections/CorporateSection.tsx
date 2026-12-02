import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { Building2, Plus, Pencil, Trash2 } from 'lucide-react';
import { crmService } from '../../../../services/crmService';
import type { CorporateProfile } from '../../../../services/crmService';
import { Panel, Pill, Th, Td, EmptyState, fmtMoney } from '../components';
import { Modal } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';
import { Input } from '../../../../components/ui/Input';

const emptyForm = {
  companyName: '',
  contactPerson: '',
  email: '',
  phone: '',
  address: '',
  taxId: '',
  negotiatedRate: '',
  billingNotes: '',
  isActive: true,
};

export default function CorporateSection() {
  const [corporates, setCorporates] = useState<CorporateProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CorporateProfile | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await crmService.listCorporates({ search: search || undefined, limit: 50 });
      if (res.success) setCorporates(res.data.corporates);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't load corporate profiles");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (corp: CorporateProfile) => {
    setEditing(corp);
    setForm({
      companyName: corp.companyName,
      contactPerson: corp.contactPerson ?? '',
      email: corp.email ?? '',
      phone: corp.phone ?? '',
      address: corp.address ?? '',
      taxId: corp.taxId ?? '',
      negotiatedRate: corp.negotiatedRate != null ? String(corp.negotiatedRate) : '',
      billingNotes: corp.billingNotes ?? '',
      isActive: corp.isActive,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.companyName.trim()) {
      toast.error('Company name is required');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        companyName: form.companyName.trim(),
        contactPerson: form.contactPerson.trim() || null,
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        address: form.address.trim() || null,
        taxId: form.taxId.trim() || null,
        negotiatedRate: form.negotiatedRate ? Number(form.negotiatedRate) : null,
        billingNotes: form.billingNotes.trim() || null,
        isActive: form.isActive,
      };
      if (editing) {
        await crmService.updateCorporate(editing.id, payload);
        toast.success('Corporate account updated');
      } else {
        await crmService.createCorporate(payload);
        toast.success('Corporate account created');
      }
      setModalOpen(false);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't save corporate account");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (corp: CorporateProfile) => {
    if (!confirm(`Delete corporate account "${corp.companyName}"? Linked guests will be unlinked.`)) return;
    try {
      await crmService.deleteCorporate(corp.id);
      toast.success('Corporate account deleted');
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't delete corporate account");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search companies, contacts or tax ID..."
          className="h-12 px-5 rounded-2xl border border-neutral-border/50 bg-white text-sm font-semibold w-full sm:max-w-sm focus:outline-none focus:border-primary-green"
        />
        <Button onClick={openCreate}>
          <Plus size={16} /> New Corporate Account
        </Button>
      </div>

      <Panel>
        {loading ? (
          <div className="p-10 text-center text-xs font-bold text-gray-400">Loading corporate profiles...</div>
        ) : corporates.length === 0 ? (
          <EmptyState icon={Building2} label="No corporate accounts yet" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-light/40">
                <tr>
                  <Th>Company</Th>
                  <Th>Contact</Th>
                  <Th>Tax ID</Th>
                  <Th>Negotiated Rate</Th>
                  <Th>Guests</Th>
                  <Th>Status</Th>
                  <Th right>Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-border/20">
                {corporates.map((c) => (
                  <tr key={c.id} className="hover:bg-neutral-light/20">
                    <Td>
                      <div className="font-black">{c.companyName}</div>
                      {c.address && <div className="text-[11px] text-gray-400">{c.address}</div>}
                    </Td>
                    <Td>
                      <div>{c.contactPerson || '—'}</div>
                      <div className="text-[11px] text-gray-400">
                        {[c.email, c.phone].filter(Boolean).join(' · ') || 'No contact info'}
                      </div>
                    </Td>
                    <Td>{c.taxId || '—'}</Td>
                    <Td>{c.negotiatedRate != null ? fmtMoney(c.negotiatedRate) : 'Standard'}</Td>
                    <Td>{c._count?.guests ?? 0}</Td>
                    <Td>
                      <Pill tone={c.isActive ? 'green' : 'slate'}>{c.isActive ? 'Active' : 'Inactive'}</Pill>
                    </Td>
                    <Td right>
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEdit(c)}
                          className="p-2 rounded-xl hover:bg-neutral-light text-gray-500 hover:text-primary-dark"
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(c)}
                          className="p-2 rounded-xl hover:bg-rose-50 text-gray-400 hover:text-rose-600"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Corporate Account' : 'New Corporate Account'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Company Name *"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Contact Person"
              value={form.contactPerson}
              onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
            />
            <Input
              label="Tax / PAN / VAT ID"
              value={form.taxId}
              onChange={(e) => setForm({ ...form, taxId: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Negotiated Rate (Rs.)"
              type="number"
              min="0"
              step="0.01"
              value={form.negotiatedRate}
              onChange={(e) => setForm({ ...form, negotiatedRate: e.target.value })}
            />
            <Input
              label="Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-1.5">
              Billing Notes
            </label>
            <textarea
              rows={3}
              value={form.billingNotes}
              onChange={(e) => setForm({ ...form, billingNotes: e.target.value })}
              className="w-full rounded-xl border border-neutral-border/50 px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-primary-green"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-[#111827]">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Account active
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Account'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
