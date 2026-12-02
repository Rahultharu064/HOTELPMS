import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  User,
  Crown,
  Building2,
  Tag,
  Heart,
  Send,
  Plus,
  Trash2,
  Save,
  Star,
  Calendar,
  MessageSquare,
} from 'lucide-react';
import { crmService } from '../../../../services/crmService';
import type {
  CorporateProfile,
  CommChannel,
  Guest360,
  VipLevel,
} from '../../../../services/crmService';
import { guestService } from '../../../../services/guestService';
import type { Guest } from '../../../../services/guestService';
import { Panel, Pill, VipBadge, EmptyState, fmtDate, fmtDateTime, fmtMoney } from '../components';
import { Button } from '../../../../components/ui/Button';
import { Input } from '../../../../components/ui/Input';

const toDateInput = (value?: string | null) => (value ? new Date(value).toISOString().slice(0, 10) : '');

export default function Guest360Section({
  selectedGuestId,
  onSelectGuest,
}: {
  selectedGuestId: number | null;
  onSelectGuest: (id: number) => void;
}) {
  const [guestList, setGuestList] = useState<Guest[]>([]);
  const [search, setSearch] = useState('');
  const [profile, setProfile] = useState<Guest360 | null>(null);
  const [corporates, setCorporates] = useState<CorporateProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // CRM editable form
  const [crmForm, setCrmForm] = useState({
    vipLevel: 'none' as VipLevel,
    dateOfBirth: '',
    anniversaryDate: '',
    isCorporate: false,
    corporateId: '',
    preferencesNote: '',
    internalNotes: '',
    marketingOptIn: false,
    whatsappOptIn: false,
    consentSource: '',
  });

  // Preference / tag / direct message forms
  const [prefForm, setPrefForm] = useState({ category: 'room', value: '', notes: '' });
  const [newTag, setNewTag] = useState('');
  const [msgForm, setMsgForm] = useState({
    channel: 'email' as CommChannel,
    subject: '',
    body: '',
  });
  const [sendingMsg, setSendingMsg] = useState(false);

  useEffect(() => {
    const t = setTimeout(async () => {
      try {
        const res = await guestService.getAllGuests({ search: search || undefined, limit: 25 });
        if (res.success) {
          setGuestList(res.data.guests);
          if (!selectedGuestId && res.data.guests.length > 0) {
            onSelectGuest(res.data.guests[0].id);
          }
        }
      } catch {
        // ignore quick search error
      }
    }, 250);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    crmService
      .listCorporates({ limit: 100 })
      .then((r) => {
        if (r.success) setCorporates(r.data.corporates);
      })
      .catch(() => {});
  }, []);

  const loadGuest360 = async (id: number) => {
    setLoading(true);
    try {
      const res = await crmService.getGuest360(id);
      if (res.success) {
        const g = res.data;
        setProfile(g);
        setCrmForm({
          vipLevel: g.vipLevel ?? 'none',
          dateOfBirth: toDateInput(g.dateOfBirth),
          anniversaryDate: toDateInput(g.anniversaryDate),
          isCorporate: g.isCorporate,
          corporateId: g.corporateId ? String(g.corporateId) : '',
          preferencesNote: g.preferencesNote ?? '',
          internalNotes: g.internalNotes ?? '',
          marketingOptIn: g.marketingOptIn,
          whatsappOptIn: g.whatsappOptIn,
          consentSource: g.consentSource ?? '',
        });
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't load Guest 360");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedGuestId) {
      loadGuest360(selectedGuestId);
    }
  }, [selectedGuestId]);

  const handleSaveCrm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      await crmService.updateGuestCrm(profile.id, {
        vipLevel: crmForm.vipLevel,
        dateOfBirth: crmForm.dateOfBirth || null,
        anniversaryDate: crmForm.anniversaryDate || null,
        isCorporate: crmForm.isCorporate,
        corporateId: crmForm.corporateId ? Number(crmForm.corporateId) : null,
        preferencesNote: crmForm.preferencesNote || null,
        internalNotes: crmForm.internalNotes || null,
        marketingOptIn: crmForm.marketingOptIn,
        whatsappOptIn: crmForm.whatsappOptIn,
        consentSource: crmForm.consentSource || null,
      });
      toast.success('Guest CRM profile saved');
      loadGuest360(profile.id);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't save CRM profile");
    } finally {
      setSaving(false);
    }
  };

  const handleAddPref = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !prefForm.value.trim()) return;
    try {
      await crmService.addPreference(profile.id, {
        category: prefForm.category,
        value: prefForm.value.trim(),
        notes: prefForm.notes.trim() || null,
      });
      toast.success('Preference added');
      setPrefForm({ ...prefForm, value: '', notes: '' });
      loadGuest360(profile.id);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't add preference");
    }
  };

  const handleDeletePref = async (prefId: number) => {
    if (!profile) return;
    try {
      await crmService.deletePreference(profile.id, prefId);
      toast.success('Preference removed');
      loadGuest360(profile.id);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't remove preference");
    }
  };

  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !newTag.trim()) return;
    try {
      await crmService.addTag(profile.id, newTag.trim());
      setNewTag('');
      loadGuest360(profile.id);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't add tag");
    }
  };

  const handleRemoveTag = async (tag: string) => {
    if (!profile) return;
    try {
      await crmService.removeTag(profile.id, tag);
      loadGuest360(profile.id);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't remove tag");
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !msgForm.body.trim()) return;
    setSendingMsg(true);
    try {
      const res = await crmService.sendCommunication({
        guestId: profile.id,
        channel: msgForm.channel,
        subject: msgForm.subject.trim() || undefined,
        body: msgForm.body.trim(),
        category: 'direct',
      });
      if (res.success) {
        const st = res.data.status;
        if (st === 'sent') toast.success('Message sent');
        else toast(res.data.errorMessage || `Message logged (${st})`);
        setMsgForm({ ...msgForm, subject: '', body: '' });
        loadGuest360(profile.id);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't send message");
    } finally {
      setSendingMsg(false);
    }
  };

  const handleSendReviewRequest = async () => {
    if (!profile) return;
    const latestCheckedOut = profile.bookings.find((b) => b.status === 'checked_out');
    try {
      const res = await crmService.createReviewRequest({
        guestId: profile.id,
        bookingId: latestCheckedOut?.id,
        channel: 'email',
      });
      if (res.success) {
        toast.success('Review request created & sent');
        loadGuest360(profile.id);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't create review request");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Guest Picker */}
      <div className="lg:col-span-4 space-y-4">
        <Panel className="p-4 space-y-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guest by name, email, phone..."
            className="w-full h-11 px-4 rounded-2xl border border-neutral-border/50 text-sm font-semibold focus:outline-none focus:border-primary-green"
          />
          <div className="max-h-[600px] overflow-y-auto divide-y divide-neutral-border/20">
            {guestList.map((g) => {
              const active = g.id === selectedGuestId;
              return (
                <button
                  key={g.id}
                  onClick={() => onSelectGuest(g.id)}
                  className={`w-full text-left px-3.5 py-3 rounded-xl transition-all flex items-center justify-between gap-2 ${
                    active ? 'bg-emerald-50 text-[#14532D]' : 'hover:bg-neutral-light/50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black truncate">
                        {g.firstName} {g.lastName}
                      </span>
                      <VipBadge level={g.vipLevel} />
                    </div>
                    <p className="text-xs text-gray-400 truncate">{g.email}</p>
                  </div>
                  <span className="text-xs font-black text-emerald-600 shrink-0">
                    {fmtMoney(g.totalSpent)}
                  </span>
                </button>
              );
            })}
          </div>
        </Panel>
      </div>

      {/* Right: Guest 360 Workspace */}
      <div className="lg:col-span-8 space-y-6">
        {loading ? (
          <Panel className="p-12 text-center text-xs font-bold text-gray-400">
            Loading Guest 360 profile...
          </Panel>
        ) : !profile ? (
          <Panel>
            <EmptyState icon={User} label="Select a guest to view Guest 360" />
          </Panel>
        ) : (
          <>
            {/* Header Summary */}
            <Panel className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-black text-[#111827]">
                      {profile.firstName} {profile.lastName}
                    </h2>
                    <VipBadge level={profile.vipLevel} />
                    {profile.isCorporate && (
                      <Pill tone="blue">
                        <Building2 size={11} /> {profile.corporateProfile?.companyName || 'Corporate'}
                      </Pill>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {profile.email} · {profile.phone} {profile.country ? `· ${profile.country}` : ''}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={handleSendReviewRequest}>
                  <Star size={14} /> Send Review Request
                </Button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-neutral-border/20">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">Total Spent</p>
                  <p className="text-lg font-black text-emerald-600">{fmtMoney(profile.statistics.totalSpent)}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">Stays</p>
                  <p className="text-lg font-black text-[#111827]">
                    {profile.statistics.completedBookings} / {profile.statistics.totalBookings}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">Last Visit</p>
                  <p className="text-sm font-black text-[#111827] mt-0.5">
                    {fmtDate(profile.statistics.lastVisitDate)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">Messages</p>
                  <p className="text-lg font-black text-[#111827]">{profile.communications.length}</p>
                </div>
              </div>
            </Panel>

            {/* CRM Attributes & Consent */}
            <Panel className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Crown size={16} className="text-amber-500" />
                <h3 className="text-sm font-black uppercase tracking-wider text-[#111827]">
                  CRM Profile, Corporate Link & Consent
                </h3>
              </div>
              <form onSubmit={handleSaveCrm} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-1.5">
                      VIP Tier
                    </label>
                    <select
                      value={crmForm.vipLevel}
                      onChange={(e) => setCrmForm({ ...crmForm, vipLevel: e.target.value as VipLevel })}
                      className="w-full h-11 rounded-xl border border-neutral-border/50 px-3 text-sm font-semibold bg-white"
                    >
                      <option value="none">None</option>
                      <option value="silver">Silver</option>
                      <option value="gold">Gold</option>
                      <option value="platinum">Platinum</option>
                    </select>
                  </div>
                  <Input
                    label="Date of Birth"
                    type="date"
                    value={crmForm.dateOfBirth}
                    onChange={(e) => setCrmForm({ ...crmForm, dateOfBirth: e.target.value })}
                  />
                  <Input
                    label="Anniversary Date"
                    type="date"
                    value={crmForm.anniversaryDate}
                    onChange={(e) => setCrmForm({ ...crmForm, anniversaryDate: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-1.5">
                      Corporate Account
                    </label>
                    <select
                      value={crmForm.corporateId}
                      onChange={(e) =>
                        setCrmForm({
                          ...crmForm,
                          corporateId: e.target.value,
                          isCorporate: Boolean(e.target.value) || crmForm.isCorporate,
                        })
                      }
                      className="w-full h-11 rounded-xl border border-neutral-border/50 px-3 text-sm font-semibold bg-white"
                    >
                      <option value="">— Individual / None —</option>
                      {corporates.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.companyName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Input
                    label="Consent Source"
                    value={crmForm.consentSource}
                    onChange={(e) => setCrmForm({ ...crmForm, consentSource: e.target.value })}
                    placeholder="e.g. Front desk check-in / Website"
                  />
                </div>

                <div className="flex flex-wrap gap-6 pt-1">
                  <label className="flex items-center gap-2 text-xs font-bold text-[#111827]">
                    <input
                      type="checkbox"
                      checked={crmForm.isCorporate}
                      onChange={(e) => setCrmForm({ ...crmForm, isCorporate: e.target.checked })}
                    />
                    Corporate guest
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold text-[#111827]">
                    <input
                      type="checkbox"
                      checked={crmForm.marketingOptIn}
                      onChange={(e) => setCrmForm({ ...crmForm, marketingOptIn: e.target.checked })}
                    />
                    Email marketing opt-in
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold text-[#111827]">
                    <input
                      type="checkbox"
                      checked={crmForm.whatsappOptIn}
                      onChange={(e) => setCrmForm({ ...crmForm, whatsappOptIn: e.target.checked })}
                    />
                    WhatsApp opt-in
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-1.5">
                      Preferences Summary
                    </label>
                    <textarea
                      rows={2}
                      value={crmForm.preferencesNote}
                      onChange={(e) => setCrmForm({ ...crmForm, preferencesNote: e.target.value })}
                      className="w-full rounded-xl border border-neutral-border/50 px-3 py-2 text-sm font-medium"
                      placeholder="High floor, quiet room, vegan breakfast..."
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-1.5">
                      Internal Staff Notes
                    </label>
                    <textarea
                      rows={2}
                      value={crmForm.internalNotes}
                      onChange={(e) => setCrmForm({ ...crmForm, internalNotes: e.target.value })}
                      className="w-full rounded-xl border border-neutral-border/50 px-3 py-2 text-sm font-medium"
                      placeholder="Private staff notes (never shown to guest)"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={saving}>
                    <Save size={15} /> {saving ? 'Saving...' : 'Save CRM Profile'}
                  </Button>
                </div>
              </form>
            </Panel>

            {/* Tags & Preferences */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Panel className="p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Tag size={15} className="text-primary-green" />
                  <h3 className="text-sm font-black uppercase tracking-wider text-[#111827]">Tags</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.tags.length === 0 ? (
                    <span className="text-xs text-gray-400">No tags added</span>
                  ) : (
                    profile.tags.map((t) => (
                      <span
                        key={t.id}
                        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#14532D]"
                      >
                        #{t.tag}
                        <button
                          onClick={() => handleRemoveTag(t.tag)}
                          className="hover:text-rose-600 font-black"
                        >
                          ×
                        </button>
                      </span>
                    ))
                  )}
                </div>
                <form onSubmit={handleAddTag} className="flex gap-2">
                  <input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Add tag (e.g. honeymoon, regular)"
                    className="flex-1 h-10 px-3.5 rounded-xl border border-neutral-border/50 text-xs font-semibold"
                  />
                  <Button type="submit" size="sm">
                    <Plus size={14} /> Add
                  </Button>
                </form>
              </Panel>

              <Panel className="p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Heart size={15} className="text-rose-500" />
                  <h3 className="text-sm font-black uppercase tracking-wider text-[#111827]">
                    Structured Preferences
                  </h3>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {profile.preferenceItems.length === 0 ? (
                    <span className="text-xs text-gray-400">No preferences recorded</span>
                  ) : (
                    profile.preferenceItems.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between rounded-xl bg-neutral-light/50 px-3 py-2 text-xs"
                      >
                        <div>
                          <span className="font-black uppercase text-gray-500 mr-2">{p.category}:</span>
                          <span className="font-bold text-[#111827]">{p.value}</span>
                        </div>
                        <button
                          onClick={() => handleDeletePref(p.id)}
                          className="text-gray-400 hover:text-rose-600"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={handleAddPref} className="grid grid-cols-12 gap-2">
                  <select
                    value={prefForm.category}
                    onChange={(e) => setPrefForm({ ...prefForm, category: e.target.value })}
                    className="col-span-4 h-10 rounded-xl border border-neutral-border/50 px-2 text-xs font-semibold bg-white"
                  >
                    <option value="room">Room</option>
                    <option value="bed">Bed</option>
                    <option value="pillow">Pillow</option>
                    <option value="dining">Dining</option>
                    <option value="floor">Floor</option>
                    <option value="other">Other</option>
                  </select>
                  <input
                    value={prefForm.value}
                    onChange={(e) => setPrefForm({ ...prefForm, value: e.target.value })}
                    placeholder="e.g. Non-smoking"
                    className="col-span-6 h-10 rounded-xl border border-neutral-border/50 px-3 text-xs font-semibold"
                  />
                  <Button type="submit" size="sm" className="col-span-2">
                    Add
                  </Button>
                </form>
              </Panel>
            </div>

            {/* Direct Message + Timeline */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Panel className="p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Send size={15} className="text-primary-green" />
                  <h3 className="text-sm font-black uppercase tracking-wider text-[#111827]">
                    Send Direct Message
                  </h3>
                </div>
                <form onSubmit={handleSendMessage} className="space-y-3">
                  <select
                    value={msgForm.channel}
                    onChange={(e) => setMsgForm({ ...msgForm, channel: e.target.value as CommChannel })}
                    className="w-full h-10 rounded-xl border border-neutral-border/50 px-3 text-xs font-bold bg-white"
                  >
                    <option value="email">Email ({profile.email})</option>
                    <option value="whatsapp">WhatsApp ({profile.phone})</option>
                  </select>
                  {msgForm.channel === 'email' && (
                    <input
                      value={msgForm.subject}
                      onChange={(e) => setMsgForm({ ...msgForm, subject: e.target.value })}
                      placeholder="Email subject"
                      className="w-full h-10 rounded-xl border border-neutral-border/50 px-3 text-xs font-semibold"
                    />
                  )}
                  <textarea
                    rows={4}
                    value={msgForm.body}
                    onChange={(e) => setMsgForm({ ...msgForm, body: e.target.value })}
                    placeholder="Hi {{guestName}}, ..."
                    className="w-full rounded-xl border border-neutral-border/50 p-3 text-xs font-medium"
                    required
                  />
                  <Button type="submit" disabled={sendingMsg} className="w-full">
                    <Send size={14} /> {sendingMsg ? 'Sending...' : 'Send Message'}
                  </Button>
                </form>
              </Panel>

              <Panel className="p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <MessageSquare size={15} className="text-blue-600" />
                  <h3 className="text-sm font-black uppercase tracking-wider text-[#111827]">
                    Communication Timeline
                  </h3>
                </div>
                <div className="space-y-2.5 max-h-64 overflow-y-auto">
                  {profile.communications.length === 0 ? (
                    <p className="text-xs text-gray-400">No messages recorded yet</p>
                  ) : (
                    profile.communications.map((c) => (
                      <div key={c.id} className="rounded-xl border border-neutral-border/30 p-3 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <Pill tone="blue">{c.channel}</Pill>
                            <Pill tone={c.status === 'sent' ? 'green' : c.status === 'failed' ? 'rose' : 'slate'}>
                              {c.status}
                            </Pill>
                          </div>
                          <span className="text-[10px] text-gray-400">{fmtDateTime(c.sentAt)}</span>
                        </div>
                        <p className="font-bold text-[#111827] mt-1.5">
                          {c.subject || c.journeyStage || c.category || 'Message'}
                        </p>
                        {c.body && <p className="text-gray-500 mt-0.5 line-clamp-2">{c.body}</p>}
                        {c.errorMessage && <p className="text-rose-500 mt-0.5">{c.errorMessage}</p>}
                      </div>
                    ))
                  )}
                </div>
              </Panel>
            </div>

            {/* Stay History */}
            <Panel className="p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Calendar size={15} className="text-primary-green" />
                <h3 className="text-sm font-black uppercase tracking-wider text-[#111827]">
                  Stay History ({profile.bookings.length})
                </h3>
              </div>
              {profile.bookings.length === 0 ? (
                <p className="text-xs text-gray-400">No bookings yet</p>
              ) : (
                <div className="space-y-2">
                  {profile.bookings.slice(0, 10).map((b: any) => (
                    <div
                      key={b.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-border/30 px-4 py-3 text-xs"
                    >
                      <div>
                        <span className="font-black text-[#111827]">{b.bookingNumber}</span>
                        <span className="text-gray-400 ml-2">
                          {b.room?.roomType?.name || 'Room'} #{b.room?.roomNumber}
                        </span>
                      </div>
                      <div className="text-gray-500">
                        {fmtDate(b.checkIn)} → {fmtDate(b.checkOut)}
                      </div>
                      <div className="flex items-center gap-3">
                        <Pill tone={b.status === 'checked_out' ? 'green' : b.status === 'cancelled' ? 'rose' : 'gold'}>
                          {b.status}
                        </Pill>
                        <span className="font-black text-emerald-600">{fmtMoney(b.totalAmount)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </>
        )}
      </div>
    </div>
  );
}
