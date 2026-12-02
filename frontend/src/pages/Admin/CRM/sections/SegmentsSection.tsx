import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { Filter, Plus, Trash2, Users, Eye } from 'lucide-react';
import { crmService } from '../../../../services/crmService';
import type { GuestSegment, SegmentRule } from '../../../../services/crmService';
import { Panel, Pill, EmptyState, fmtMoney } from '../components';
import { Modal } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';
import { Input } from '../../../../components/ui/Input';

const FIELD_OPTIONS: Array<{ value: SegmentRule['field']; label: string }> = [
  { value: 'totalBookings', label: 'Total Bookings' },
  { value: 'totalSpent', label: 'Total Spent (Rs.)' },
  { value: 'vipLevel', label: 'VIP Level (none/silver/gold/platinum)' },
  { value: 'isCorporate', label: 'Is Corporate (true/false)' },
  { value: 'marketingOptIn', label: 'Email Marketing Opt-in (true/false)' },
  { value: 'whatsappOptIn', label: 'WhatsApp Opt-in (true/false)' },
  { value: 'daysSinceLastStay', label: 'Days Since Last Stay' },
  { value: 'country', label: 'Country' },
  { value: 'tag', label: 'Guest Tag' },
];

const OP_OPTIONS: Array<{ value: SegmentRule['op']; label: string }> = [
  { value: 'gte', label: '>= (at least)' },
  { value: 'lte', label: '<= (at most)' },
  { value: 'eq', label: '= (equals)' },
  { value: 'neq', label: '!= (not equals)' },
  { value: 'in', label: 'in (comma-separated)' },
  { value: 'contains', label: 'contains' },
];

const normalizeRuleValue = (rule: SegmentRule): SegmentRule['value'] => {
  const raw = String(rule.value);
  if (rule.op === 'in') {
    return raw.split(',').map((s) => s.trim()).filter(Boolean);
  }
  if (['totalBookings', 'totalSpent', 'daysSinceLastStay'].includes(rule.field)) {
    return Number(raw) || 0;
  }
  if (['isCorporate', 'marketingOptIn', 'whatsappOptIn'].includes(rule.field)) {
    return raw === 'true';
  }
  return raw;
};

export default function SegmentsSection({ onOpenGuest }: { onOpenGuest: (guestId: number) => void }) {
  const [segments, setSegments] = useState<GuestSegment[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [rules, setRules] = useState<SegmentRule[]>([
    { field: 'totalBookings', op: 'gte', value: '2' },
  ]);
  const [saving, setSaving] = useState(false);
  const [previewData, setPreviewData] = useState<{ title: string; totalMatched: number; guests: any[] } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await crmService.listSegments();
      if (res.success) setSegments(res.data);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't load segments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handlePreviewSegment = async (seg: GuestSegment) => {
    try {
      const res = await crmService.previewSegmentById(seg.id);
      if (res.success) {
        setPreviewData({
          title: seg.name,
          totalMatched: res.data.totalMatched,
          guests: res.data.guests,
        });
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't preview segment");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Segment name is required');
      return;
    }
    setSaving(true);
    try {
      const normalizedRules = rules.map((r) => ({ ...r, value: normalizeRuleValue(r) }));
      await crmService.createSegment({
        name: name.trim(),
        description: description.trim() || null,
        rules: normalizedRules,
      });
      toast.success('Segment created');
      setModalOpen(false);
      setName('');
      setDescription('');
      setRules([{ field: 'totalBookings', op: 'gte', value: '2' }]);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't create segment");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (seg: GuestSegment) => {
    if (!confirm(`Delete segment "${seg.name}"?`)) return;
    try {
      await crmService.deleteSegment(seg.id);
      toast.success('Segment deleted');
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't delete segment");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-[#111827]">Audience Segments</h3>
          <p className="text-xs text-gray-400">Dynamic rule-based guest groups for targeted campaigns</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus size={16} /> New Segment
        </Button>
      </div>

      {loading ? (
        <div className="p-10 text-center text-xs font-bold text-gray-400">Evaluating segments...</div>
      ) : segments.length === 0 ? (
        <Panel>
          <EmptyState icon={Filter} label="No segments defined" />
        </Panel>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {segments.map((seg) => (
            <Panel key={seg.id} className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-base font-black text-[#111827]">{seg.name}</h4>
                  <Pill tone={seg.isSystem ? 'blue' : 'gold'}>
                    {seg.isSystem ? 'System' : 'Custom'}
                  </Pill>
                </div>
                <p className="text-xs text-gray-500 mt-1.5">{seg.description || 'Rule-based segment'}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(Array.isArray(seg.rules) ? seg.rules : []).map((r, i) => (
                    <span
                      key={i}
                      className="rounded-lg bg-neutral-light px-2.5 py-1 text-[10px] font-bold text-gray-600"
                    >
                      {r.field} {r.op} {Array.isArray(r.value) ? r.value.join(', ') : String(r.value)}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-border/20 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-black text-emerald-600">
                  <Users size={15} /> {seg.matchedCount ?? 0} guests
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePreviewSegment(seg)}
                    className="px-3 py-1.5 rounded-xl bg-neutral-light hover:bg-emerald-50 text-xs font-bold text-[#111827] flex items-center gap-1.5"
                  >
                    <Eye size={13} /> Preview
                  </button>
                  {!seg.isSystem && (
                    <button
                      onClick={() => handleDelete(seg)}
                      className="p-1.5 rounded-xl hover:bg-rose-50 text-gray-400 hover:text-rose-600"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      <Modal
        isOpen={Boolean(previewData)}
        onClose={() => setPreviewData(null)}
        title={previewData ? `${previewData.title} — ${previewData.totalMatched} Matched` : ''}
      >
        {previewData && (
          <div className="space-y-3 max-h-[60vh] overflow-y-auto">
            {previewData.guests.length === 0 ? (
              <p className="text-sm text-gray-500 py-8 text-center">No guests match these rules yet.</p>
            ) : (
              previewData.guests.map((g) => (
                <div
                  key={g.id}
                  onClick={() => {
                    setPreviewData(null);
                    onOpenGuest(g.id);
                  }}
                  className="p-3.5 rounded-2xl border border-neutral-border/30 flex items-center justify-between hover:bg-neutral-light/40 cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-black text-[#111827]">
                      {g.firstName} {g.lastName}
                    </div>
                    <div className="text-xs text-gray-400">{g.email} · {g.phone}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-black text-emerald-600">{fmtMoney(g.totalSpent)}</div>
                    <div className="text-[11px] text-gray-400">{g.totalBookings} stays</div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </Modal>

      {/* Create Segment Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Guest Segment">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Segment Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Gold VIP Repeat Guests"
            required
          />
          <Input
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional description"
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-gray-500">Rules (AND)</span>
              <button
                type="button"
                onClick={() => setRules([...rules, { field: 'vipLevel', op: 'eq', value: 'gold' }])}
                className="text-xs font-bold text-primary-green hover:underline"
              >
                + Add rule
              </button>
            </div>
            {rules.map((rule, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <select
                  value={rule.field}
                  onChange={(e) => {
                    const next = [...rules];
                    next[idx] = { ...rule, field: e.target.value as SegmentRule['field'] };
                    setRules(next);
                  }}
                  className="col-span-5 h-10 rounded-xl border border-neutral-border/50 px-2.5 text-xs font-semibold bg-white"
                >
                  {FIELD_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <select
                  value={rule.op}
                  onChange={(e) => {
                    const next = [...rules];
                    next[idx] = { ...rule, op: e.target.value as SegmentRule['op'] };
                    setRules(next);
                  }}
                  className="col-span-3 h-10 rounded-xl border border-neutral-border/50 px-2 text-xs font-semibold bg-white"
                >
                  {OP_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <input
                  value={String(rule.value)}
                  onChange={(e) => {
                    const next = [...rules];
                    next[idx] = { ...rule, value: e.target.value };
                    setRules(next);
                  }}
                  placeholder="Value"
                  className="col-span-3 h-10 rounded-xl border border-neutral-border/50 px-2.5 text-xs font-semibold"
                />
                {rules.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setRules(rules.filter((_, i) => i !== idx))}
                    className="col-span-1 text-rose-500 hover:text-rose-700 text-xs font-black"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Creating...' : 'Create Segment'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
