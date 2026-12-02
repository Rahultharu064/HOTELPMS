import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { Megaphone, Plus, Play, Trash2 } from 'lucide-react';
import { crmService } from '../../../../services/crmService';
import type {
  Campaign,
  CampaignType,
  CommChannel,
  GuestSegment,
} from '../../../../services/crmService';
import { Panel, Pill, Th, Td, EmptyState, fmtDateTime } from '../components';
import { Modal } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';
import { Input } from '../../../../components/ui/Input';

const statusTone: Record<string, 'green' | 'gold' | 'rose' | 'slate' | 'blue'> = {
  draft: 'slate',
  scheduled: 'blue',
  running: 'gold',
  completed: 'green',
  cancelled: 'rose',
};

const emptyForm = {
  name: '',
  type: 'promotional' as CampaignType,
  channel: 'email' as CommChannel,
  segmentId: '',
  subject: '',
  content: 'Hi {{guestName}}, enjoy an exclusive offer on your next stay at {{hotelName}}!',
  scheduledAt: '',
};

export default function CampaignsSection() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [segments, setSegments] = useState<GuestSegment[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [launchingId, setLaunchingId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [cRes, sRes] = await Promise.all([
        crmService.listCampaigns({ limit: 50 }),
        crmService.listSegments(),
      ]);
      if (cRes.success) setCampaigns(cRes.data.campaigns);
      if (sRes.success) setSegments(sRes.data);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't load campaigns");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.content.trim()) {
      toast.error('Campaign name and content are required');
      return;
    }
    setSaving(true);
    try {
      await crmService.createCampaign({
        name: form.name.trim(),
        type: form.type,
        channel: form.channel,
        segmentId: form.segmentId ? Number(form.segmentId) : null,
        subject: form.subject.trim() || null,
        content: form.content,
        scheduledAt: form.scheduledAt || null,
      });
      toast.success('Campaign created');
      setModalOpen(false);
      setForm(emptyForm);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't create campaign");
    } finally {
      setSaving(false);
    }
  };

  const handleLaunch = async (campaign: Campaign) => {
    if (!confirm(`Launch "${campaign.name}" now? Only opted-in guests in the target segment will receive it.`)) {
      return;
    }
    setLaunchingId(campaign.id);
    try {
      const res = await crmService.launchCampaign(campaign.id);
      if (res.success) {
        toast.success(`Campaign completed: ${res.data.sentCount} sent / ${res.data.recipientCount} targeted`);
        load();
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't launch campaign");
    } finally {
      setLaunchingId(null);
    }
  };

  const handleDelete = async (campaign: Campaign) => {
    if (!confirm(`Delete campaign "${campaign.name}"?`)) return;
    try {
      await crmService.deleteCampaign(campaign.id);
      toast.success('Campaign deleted');
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't delete campaign");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-[#111827]">Marketing Campaigns</h3>
          <p className="text-xs text-gray-400">Consent-aware email & WhatsApp broadcasts to guest segments</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus size={16} /> New Campaign
        </Button>
      </div>

      <Panel>
        {loading ? (
          <div className="p-10 text-center text-xs font-bold text-gray-400">Loading campaigns...</div>
        ) : campaigns.length === 0 ? (
          <EmptyState icon={Megaphone} label="No campaigns created yet" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-light/40">
                <tr>
                  <Th>Campaign</Th>
                  <Th>Segment</Th>
                  <Th>Channel</Th>
                  <Th>Status</Th>
                  <Th>Delivery</Th>
                  <Th>Scheduled</Th>
                  <Th right>Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-border/20">
                {campaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-neutral-light/20">
                    <Td>
                      <div className="font-black">{c.name}</div>
                      <div className="text-[11px] text-gray-400 capitalize">{c.type}</div>
                    </Td>
                    <Td>{c.segment?.name || 'All Guests'}</Td>
                    <Td>
                      <Pill tone="blue">{c.channel}</Pill>
                    </Td>
                    <Td>
                      <Pill tone={statusTone[c.status] ?? 'slate'}>{c.status}</Pill>
                    </Td>
                    <Td>
                      <span className="text-xs font-bold">
                        {c.sentCount} sent / {c.recipientCount} targeted
                        {c.failedCount > 0 && <span className="text-rose-500"> ({c.failedCount} failed)</span>}
                      </span>
                    </Td>
                    <Td>
                      <span className="text-xs text-gray-500">{fmtDateTime(c.scheduledAt)}</span>
                    </Td>
                    <Td right>
                      <div className="flex justify-end gap-2">
                        {['draft', 'scheduled'].includes(c.status) && (
                          <button
                            onClick={() => handleLaunch(c)}
                            disabled={launchingId === c.id}
                            className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-black flex items-center gap-1"
                          >
                            <Play size={12} /> {launchingId === c.id ? 'Sending...' : 'Launch'}
                          </button>
                        )}
                        {c.status !== 'running' && (
                          <button
                            onClick={() => handleDelete(c)}
                            className="p-2 rounded-xl hover:bg-rose-50 text-gray-400 hover:text-rose-600"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Campaign">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Campaign Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Winter Weekend Promo"
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-1.5">
                Type
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as CampaignType })}
                className="w-full h-11 rounded-xl border border-neutral-border/50 px-3 text-sm font-semibold bg-white"
              >
                <option value="promotional">Promotional</option>
                <option value="birthday">Birthday</option>
                <option value="anniversary">Anniversary</option>
                <option value="winback">Win-back</option>
                <option value="review">Review</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-1.5">
                Channel
              </label>
              <select
                value={form.channel}
                onChange={(e) => setForm({ ...form, channel: e.target.value as CommChannel })}
                className="w-full h-11 rounded-xl border border-neutral-border/50 px-3 text-sm font-semibold bg-white"
              >
                <option value="email">Email</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="sms">SMS</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-1.5">
                Target Segment
              </label>
              <select
                value={form.segmentId}
                onChange={(e) => setForm({ ...form, segmentId: e.target.value })}
                className="w-full h-11 rounded-xl border border-neutral-border/50 px-3 text-sm font-semibold bg-white"
              >
                <option value="">All Guests</option>
                {segments.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.matchedCount ?? 0})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {form.channel === 'email' && (
            <Input
              label="Email Subject"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Special offer for {{firstName}}"
            />
          )}

          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-1.5">
              Message Content * (supports {'{{guestName}}'}, {'{{firstName}}'}, {'{{hotelName}}'})
            </label>
            <textarea
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full rounded-xl border border-neutral-border/50 p-3 text-sm font-medium"
              required
            />
          </div>

          <Input
            label="Schedule For (optional)"
            type="datetime-local"
            value={form.scheduledAt}
            onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Create Campaign'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
