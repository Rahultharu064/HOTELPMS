import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { Workflow, Play, Pencil, Power } from 'lucide-react';
import { crmService } from '../../../../services/crmService';
import type { CommChannel, JourneyAnchor, JourneyStep } from '../../../../services/crmService';
import { Panel, Pill, EmptyState } from '../components';
import { Modal } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';
import { Input } from '../../../../components/ui/Input';

const anchorLabel: Record<JourneyAnchor, string> = {
  booking_confirmed: 'Booking Confirmed',
  checkin: 'Check-in Date',
  checkout: 'Check-out Date',
};

const formatOffset = (hours: number) => {
  if (hours === 0) return 'Immediate';
  const abs = Math.abs(hours);
  const label = abs >= 24 && abs % 24 === 0 ? `${abs / 24} day(s)` : `${abs} hour(s)`;
  return hours < 0 ? `${label} before` : `${label} after`;
};

export default function JourneySection() {
  const [steps, setSteps] = useState<JourneyStep[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [editing, setEditing] = useState<JourneyStep | null>(null);
  const [form, setForm] = useState({
    name: '',
    channel: 'email' as CommChannel,
    anchor: 'booking_confirmed' as JourneyAnchor,
    offsetHours: 0,
    subject: '',
    content: '',
    isActive: true,
  });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await crmService.listJourneySteps();
      if (res.success) setSteps(res.data);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't load journey steps");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleActive = async (step: JourneyStep) => {
    try {
      await crmService.updateJourneyStep(step.id, { isActive: !step.isActive });
      toast.success(`${step.name} ${!step.isActive ? 'enabled' : 'paused'}`);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't update step");
    }
  };

  const openEdit = (step: JourneyStep) => {
    setEditing(step);
    setForm({
      name: step.name,
      channel: step.channel,
      anchor: step.anchor,
      offsetHours: step.offsetHours,
      subject: step.subject ?? '',
      content: step.content ?? '',
      isActive: step.isActive,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await crmService.updateJourneyStep(editing.id, {
        name: form.name,
        channel: form.channel,
        anchor: form.anchor,
        offsetHours: Number(form.offsetHours),
        subject: form.subject || null,
        content: form.content || null,
        isActive: form.isActive,
      });
      toast.success('Journey step updated');
      setEditing(null);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't update journey step");
    } finally {
      setSaving(false);
    }
  };

  const handleRunNow = async () => {
    setRunning(true);
    try {
      const res = await crmService.runJourneyRunner();
      if (res.success) {
        toast.success(
          `Processed ${res.data.journey.processed} due step(s), ${res.data.journey.sent} sent`
        );
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't run journey sweep");
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-[#111827]">
            Automated Guest Journey
          </h3>
          <p className="text-xs text-gray-400">
            Lifecycle touchpoints from booking confirmation through 30-day win-back
          </p>
        </div>
        <Button onClick={handleRunNow} disabled={running}>
          <Play size={15} /> {running ? 'Running...' : 'Run Due Steps Now'}
        </Button>
      </div>

      {loading ? (
        <div className="p-10 text-center text-xs font-bold text-gray-400">Loading journey steps...</div>
      ) : steps.length === 0 ? (
        <Panel>
          <EmptyState icon={Workflow} label="No journey steps configured" />
        </Panel>
      ) : (
        <div className="space-y-4">
          {steps.map((step, idx) => (
            <Panel key={step.id} className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-2xl bg-emerald-50 text-[#14532D] font-black text-sm flex items-center justify-center shrink-0">
                    {idx + 1}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base font-black text-[#111827]">{step.name}</h4>
                      <Pill tone={step.isActive ? 'green' : 'slate'}>
                        {step.isActive ? 'Active' : 'Paused'}
                      </Pill>
                      <Pill tone="blue">{step.channel}</Pill>
                      <Pill tone="gold">
                        {formatOffset(step.offsetHours)} · {anchorLabel[step.anchor]}
                      </Pill>
                    </div>
                    {step.description && <p className="text-xs text-gray-500 mt-1">{step.description}</p>}
                    {step.subject && (
                      <p className="text-xs font-bold text-gray-700 mt-2">Subject: {step.subject}</p>
                    )}
                    {step.content && (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">{step.content}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggleActive(step)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${
                      step.isActive
                        ? 'border-amber-200 text-amber-700 hover:bg-amber-50'
                        : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    <Power size={13} /> {step.isActive ? 'Pause' : 'Enable'}
                  </button>
                  <button
                    onClick={() => openEdit(step)}
                    className="px-3 py-2 rounded-xl border border-neutral-border/50 text-xs font-bold text-[#111827] hover:bg-neutral-light flex items-center gap-1.5"
                  >
                    <Pencil size={13} /> Edit
                  </button>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? `Edit Step: ${editing.name}` : ''}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Step Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                Anchor Event
              </label>
              <select
                value={form.anchor}
                onChange={(e) => setForm({ ...form, anchor: e.target.value as JourneyAnchor })}
                className="w-full h-11 rounded-xl border border-neutral-border/50 px-3 text-sm font-semibold bg-white"
              >
                <option value="booking_confirmed">Booking Confirmed</option>
                <option value="checkin">Check-in Date</option>
                <option value="checkout">Check-out Date</option>
              </select>
            </div>
            <Input
              label="Offset (Hours)"
              type="number"
              value={String(form.offsetHours)}
              onChange={(e) => setForm({ ...form, offsetHours: Number(e.target.value) })}
            />
          </div>
          <Input
            label="Subject"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          />
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-1.5">
              Message Content (supports {'{{guestName}}'}, {'{{bookingNumber}}'}, {'{{checkIn}}'}, {'{{checkOut}}'}, {'{{reviewUrl}}'})
            </label>
            <textarea
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full rounded-xl border border-neutral-border/50 p-3 text-sm font-medium"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-[#111827]">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Step active
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Step'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
