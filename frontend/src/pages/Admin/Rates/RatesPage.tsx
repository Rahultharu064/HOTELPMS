import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  BadgePercent,
  CalendarDays,
  ShieldAlert,
  Clock,
  Plus,
  Trash2,
  Pencil,
  Unlock,
} from 'lucide-react';
import { rateService } from '../../../services/rateService';
import type {
  CancellationPolicy,
  DateRateOverride,
  InventoryHold,
  MealPlan,
  PenaltyType,
  RateAdjustmentType,
  RatePlan,
} from '../../../services/rateService';
import { roomTypeService } from '../../../services/roomTypeService';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';

type Tab = 'plans' | 'overrides' | 'policies' | 'holds';

const fmtMoney = (v: number | string | null | undefined) =>
  `Rs. ${Number(v ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

export default function RatesPage() {
  const [tab, setTab] = useState<Tab>('plans');
  const [plans, setPlans] = useState<RatePlan[]>([]);
  const [overrides, setOverrides] = useState<DateRateOverride[]>([]);
  const [policies, setPolicies] = useState<CancellationPolicy[]>([]);
  const [holds, setHolds] = useState<InventoryHold[]>([]);
  const [roomTypes, setRoomTypes] = useState<Array<{ id: number; name: string }>>([]);
  const [loading, setLoading] = useState(true);

  // Plan modal
  const [planModal, setPlanModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<RatePlan | null>(null);
  const [planForm, setPlanForm] = useState({
    code: '',
    name: '',
    description: '',
    roomTypeId: '',
    cancellationPolicyId: '',
    mealPlan: 'room_only' as MealPlan,
    priceAdjustmentType: 'percentage' as RateAdjustmentType,
    priceAdjustmentValue: '0',
    baseAdults: '2',
    baseChildren: '0',
    extraAdultCharge: '',
    extraChildCharge: '',
    minStayNights: '1',
    maxStayNights: '',
    earlyCheckInFee: '',
    lateCheckOutFee: '',
    isDefault: false,
    isActive: true,
    isPublic: true,
  });

  // Override modal
  const [overrideModal, setOverrideModal] = useState(false);
  const [overrideForm, setOverrideForm] = useState({
    roomTypeId: '',
    ratePlanId: '',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    price: '',
    extraAdultCharge: '',
    extraChildCharge: '',
    minStayNights: '',
    maxStayNights: '',
    isClosed: false,
    note: '',
  });

  // Policy modal
  const [policyModal, setPolicyModal] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<CancellationPolicy | null>(null);
  const [policyForm, setPolicyForm] = useState({
    name: '',
    description: '',
    isRefundable: true,
    freeCancelHours: '24',
    penaltyType: 'first_night' as PenaltyType,
    penaltyValue: '0',
    isDefault: false,
    isActive: true,
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pRes, oRes, polRes, hRes, rtRes] = await Promise.all([
        rateService.listAdminRatePlans(),
        rateService.listDateOverrides(),
        rateService.listAdminPolicies(),
        rateService.listActiveHolds(),
        roomTypeService.getAllRoomTypes(),
      ]);
      if (pRes.success) setPlans(pRes.data);
      if (oRes.success) setOverrides(oRes.data);
      if (polRes.success) setPolicies(polRes.data);
      if (hRes.success) setHolds(hRes.data);
      const rtList = (rtRes as any)?.data?.roomTypes || (rtRes as any)?.data || [];
      if (Array.isArray(rtList)) setRoomTypes(rtList);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't load rate settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openNewPlan = () => {
    setEditingPlan(null);
    setPlanForm({
      code: '',
      name: '',
      description: '',
      roomTypeId: '',
      cancellationPolicyId: policies[0]?.id ? String(policies[0].id) : '',
      mealPlan: 'room_only',
      priceAdjustmentType: 'percentage',
      priceAdjustmentValue: '0',
      baseAdults: '2',
      baseChildren: '0',
      extraAdultCharge: '',
      extraChildCharge: '',
      minStayNights: '1',
      maxStayNights: '',
      earlyCheckInFee: '',
      lateCheckOutFee: '',
      isDefault: false,
      isActive: true,
      isPublic: true,
    });
    setPlanModal(true);
  };

  const openEditPlan = (p: RatePlan) => {
    setEditingPlan(p);
    setPlanForm({
      code: p.code,
      name: p.name,
      description: p.description ?? '',
      roomTypeId: p.roomTypeId ? String(p.roomTypeId) : '',
      cancellationPolicyId: p.cancellationPolicyId ? String(p.cancellationPolicyId) : '',
      mealPlan: p.mealPlan,
      priceAdjustmentType: p.priceAdjustmentType,
      priceAdjustmentValue: String(p.priceAdjustmentValue),
      baseAdults: String(p.baseAdults),
      baseChildren: String(p.baseChildren),
      extraAdultCharge: p.extraAdultCharge != null ? String(p.extraAdultCharge) : '',
      extraChildCharge: p.extraChildCharge != null ? String(p.extraChildCharge) : '',
      minStayNights: String(p.minStayNights),
      maxStayNights: p.maxStayNights != null ? String(p.maxStayNights) : '',
      earlyCheckInFee: p.earlyCheckInFee != null ? String(p.earlyCheckInFee) : '',
      lateCheckOutFee: p.lateCheckOutFee != null ? String(p.lateCheckOutFee) : '',
      isDefault: p.isDefault,
      isActive: p.isActive,
      isPublic: p.isPublic,
    });
    setPlanModal(true);
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        code: planForm.code.trim().toUpperCase(),
        name: planForm.name.trim(),
        description: planForm.description.trim() || null,
        roomTypeId: planForm.roomTypeId ? Number(planForm.roomTypeId) : null,
        cancellationPolicyId: planForm.cancellationPolicyId ? Number(planForm.cancellationPolicyId) : null,
        mealPlan: planForm.mealPlan,
        priceAdjustmentType: planForm.priceAdjustmentType,
        priceAdjustmentValue: Number(planForm.priceAdjustmentValue || 0),
        baseAdults: Number(planForm.baseAdults || 2),
        baseChildren: Number(planForm.baseChildren || 0),
        extraAdultCharge: planForm.extraAdultCharge ? Number(planForm.extraAdultCharge) : null,
        extraChildCharge: planForm.extraChildCharge ? Number(planForm.extraChildCharge) : null,
        minStayNights: Number(planForm.minStayNights || 1),
        maxStayNights: planForm.maxStayNights ? Number(planForm.maxStayNights) : null,
        earlyCheckInFee: planForm.earlyCheckInFee ? Number(planForm.earlyCheckInFee) : null,
        lateCheckOutFee: planForm.lateCheckOutFee ? Number(planForm.lateCheckOutFee) : null,
        isDefault: planForm.isDefault,
        isActive: planForm.isActive,
        isPublic: planForm.isPublic,
      };
      if (editingPlan) {
        await rateService.updateRatePlan(editingPlan.id, payload);
        toast.success('Rate plan updated');
      } else {
        await rateService.createRatePlan(payload);
        toast.success('Rate plan created');
      }
      setPlanModal(false);
      loadAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't save rate plan");
    }
  };

  const handleSaveOverrides = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideForm.roomTypeId) {
      toast.error('Please select a room type');
      return;
    }
    try {
      const res = await rateService.upsertDateOverrides({
        roomTypeId: Number(overrideForm.roomTypeId),
        ratePlanId: overrideForm.ratePlanId ? Number(overrideForm.ratePlanId) : null,
        startDate: overrideForm.startDate,
        endDate: overrideForm.endDate || overrideForm.startDate,
        price: overrideForm.price ? Number(overrideForm.price) : null,
        extraAdultCharge: overrideForm.extraAdultCharge ? Number(overrideForm.extraAdultCharge) : null,
        extraChildCharge: overrideForm.extraChildCharge ? Number(overrideForm.extraChildCharge) : null,
        minStayNights: overrideForm.minStayNights ? Number(overrideForm.minStayNights) : null,
        maxStayNights: overrideForm.maxStayNights ? Number(overrideForm.maxStayNights) : null,
        isClosed: overrideForm.isClosed,
        note: overrideForm.note.trim() || null,
      });
      toast.success(`Saved ${res.data.count} date override(s)`);
      setOverrideModal(false);
      loadAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't save date overrides");
    }
  };

  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: policyForm.name.trim(),
        description: policyForm.description.trim() || null,
        isRefundable: policyForm.isRefundable,
        freeCancelHours: Number(policyForm.freeCancelHours || 0),
        penaltyType: policyForm.penaltyType,
        penaltyValue: Number(policyForm.penaltyValue || 0),
        isDefault: policyForm.isDefault,
        isActive: policyForm.isActive,
      };
      if (editingPolicy) {
        await rateService.updatePolicy(editingPolicy.id, payload);
        toast.success('Policy updated');
      } else {
        await rateService.createPolicy(payload);
        toast.success('Policy created');
      }
      setPolicyModal(false);
      loadAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't save policy");
    }
  };

  const handleReleaseHold = async (token: string) => {
    try {
      await rateService.releaseHold(token);
      toast.success('Hold released');
      loadAll();
    } catch {
      toast.error("Couldn't release hold");
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-primary-dark">Rates, Restrictions & Policies</h1>
        <p className="mt-1.5 text-sm text-neutral-text-secondary">
          Manage rate plans, seasonal date pricing, occupancy charges, min/max stays, cancellation policies, and live checkout holds.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 rounded-3xl border border-neutral-border/40 bg-white p-2 shadow-sm">
        {[
          { key: 'plans', label: 'Rate Plans', icon: BadgePercent },
          { key: 'overrides', label: 'Date Pricing & Rules', icon: CalendarDays },
          { key: 'policies', label: 'Cancellation Policies', icon: ShieldAlert },
          { key: 'holds', label: `Active Holds (${holds.length})`, icon: Clock },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key as Tab)}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black uppercase tracking-wider transition-all ${
                active ? 'bg-[#14532D] text-white' : 'text-gray-500 hover:bg-neutral-light'
              }`}
            >
              <Icon size={15} /> {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs font-bold text-gray-400">Loading pricing engine...</div>
      ) : (
        <>
          {tab === 'plans' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <Button onClick={openNewPlan}>
                  <Plus size={15} /> New Rate Plan
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {plans.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-[28px] border border-neutral-border/40 bg-white p-6 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-primary-gold">
                            {p.code} · {p.mealPlan.replace('_', ' ')}
                          </span>
                          <h3 className="text-lg font-black text-[#111827] mt-0.5">{p.name}</h3>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase ${
                            p.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {p.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">{p.description || '—'}</p>

                      <div className="mt-4 space-y-1.5 text-xs font-semibold text-gray-600">
                        <div>
                          Adjustment:{' '}
                          <span className="font-black text-[#111827]">
                            {p.priceAdjustmentType === 'percentage'
                              ? `${Number(p.priceAdjustmentValue) >= 0 ? '+' : ''}${p.priceAdjustmentValue}%`
                              : p.priceAdjustmentType === 'fixed_delta'
                              ? `${Number(p.priceAdjustmentValue) >= 0 ? '+' : ''}${fmtMoney(p.priceAdjustmentValue)}/night`
                              : `${fmtMoney(p.priceAdjustmentValue)} fixed`}
                          </span>
                        </div>
                        <div>
                          Stay rule: {p.minStayNights}–{p.maxStayNights ?? '∞'} nights · Base {p.baseAdults}A/{p.baseChildren}C
                        </div>
                        <div>Policy: {p.cancellationPolicy?.name || 'Property Default'}</div>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-neutral-border/20 flex justify-end gap-2">
                      <button
                        onClick={() => openEditPlan(p)}
                        className="p-2 rounded-xl hover:bg-neutral-light text-gray-500"
                        title="Edit"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={async () => {
                          if (!confirm(`Delete rate plan "${p.name}"?`)) return;
                          await rateService.deleteRatePlan(p.id);
                          toast.success('Rate plan deleted');
                          loadAll();
                        }}
                        className="p-2 rounded-xl hover:bg-rose-50 text-gray-400 hover:text-rose-600"
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'overrides' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <Button
                  onClick={() => {
                    setOverrideForm((f) => ({
                      ...f,
                      roomTypeId: f.roomTypeId || (roomTypes[0]?.id ? String(roomTypes[0].id) : ''),
                    }));
                    setOverrideModal(true);
                  }}
                >
                  <Plus size={15} /> Set Date Pricing / Blackout
                </Button>
              </div>
              <div className="overflow-hidden rounded-[28px] border border-neutral-border/40 bg-white shadow-sm">
                {overrides.length === 0 ? (
                  <p className="p-12 text-center text-xs font-bold text-gray-400">
                    No date-specific overrides configured yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-neutral-light/40 text-[10px] font-black uppercase tracking-wider text-gray-400">
                        <tr>
                          <th className="px-6 py-4">Date</th>
                          <th className="px-6 py-4">Room Type</th>
                          <th className="px-6 py-4">Rate Plan</th>
                          <th className="px-6 py-4">Nightly Price</th>
                          <th className="px-6 py-4">Min/Max Stay</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-border/20 text-xs font-bold">
                        {overrides.map((o) => (
                          <tr key={o.id}>
                            <td className="px-6 py-4">{new Date(o.date).toISOString().slice(0, 10)}</td>
                            <td className="px-6 py-4">{o.roomType?.name || o.roomTypeId}</td>
                            <td className="px-6 py-4">{o.ratePlan ? `${o.ratePlan.code}` : 'All Plans'}</td>
                            <td className="px-6 py-4">{o.price != null ? fmtMoney(o.price) : 'Base/Plan'}</td>
                            <td className="px-6 py-4">
                              {o.minStayNights ?? '—'} / {o.maxStayNights ?? '—'}
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase ${
                                  o.isClosed ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
                                }`}
                              >
                                {o.isClosed ? 'Closed / Blackout' : 'Open'}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button
                                onClick={async () => {
                                  await rateService.deleteDateOverride(o.id);
                                  toast.success('Override removed');
                                  loadAll();
                                }}
                                className="text-gray-400 hover:text-rose-600"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'policies' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <Button
                  onClick={() => {
                    setEditingPolicy(null);
                    setPolicyForm({
                      name: '',
                      description: '',
                      isRefundable: true,
                      freeCancelHours: '24',
                      penaltyType: 'first_night',
                      penaltyValue: '0',
                      isDefault: false,
                      isActive: true,
                    });
                    setPolicyModal(true);
                  }}
                >
                  <Plus size={15} /> New Cancellation Policy
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {policies.map((pol) => (
                  <div
                    key={pol.id}
                    className="rounded-[28px] border border-neutral-border/40 bg-white p-6 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-black text-[#111827]">{pol.name}</h3>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase ${
                            pol.isRefundable ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'
                          }`}
                        >
                          {pol.isRefundable ? 'Refundable' : 'Non-Refundable'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">{pol.description || '—'}</p>
                      <p className="text-xs font-bold text-gray-700 mt-3">
                        Free cutoff: {pol.freeCancelHours}h · Penalty: {pol.penaltyType.replace('_', ' ')} (
                        {pol.penaltyValue})
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-neutral-border/20 flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditingPolicy(pol);
                          setPolicyForm({
                            name: pol.name,
                            description: pol.description ?? '',
                            isRefundable: pol.isRefundable,
                            freeCancelHours: String(pol.freeCancelHours),
                            penaltyType: pol.penaltyType,
                            penaltyValue: String(pol.penaltyValue),
                            isDefault: pol.isDefault,
                            isActive: pol.isActive,
                          });
                          setPolicyModal(true);
                        }}
                        className="p-2 rounded-xl hover:bg-neutral-light text-gray-500"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={async () => {
                          if (!confirm(`Delete policy "${pol.name}"?`)) return;
                          await rateService.deletePolicy(pol.id);
                          toast.success('Policy deleted');
                          loadAll();
                        }}
                        className="p-2 rounded-xl hover:bg-rose-50 text-gray-400 hover:text-rose-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'holds' && (
            <div className="overflow-hidden rounded-[28px] border border-neutral-border/40 bg-white shadow-sm">
              {holds.length === 0 ? (
                <p className="p-12 text-center text-xs font-bold text-gray-400">
                  No active temporary checkout holds right now.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-neutral-light/40 text-[10px] font-black uppercase tracking-wider text-gray-400">
                      <tr>
                        <th className="px-6 py-4">Room</th>
                        <th className="px-6 py-4">Dates</th>
                        <th className="px-6 py-4">Quoted Total</th>
                        <th className="px-6 py-4">Expires At</th>
                        <th className="px-6 py-4 text-right">Release</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-border/20 text-xs font-bold">
                      {holds.map((h) => (
                        <tr key={h.id}>
                          <td className="px-6 py-4">
                            Room #{h.room?.roomNumber || h.roomId} ({h.room?.roomType?.name || ''})
                          </td>
                          <td className="px-6 py-4">
                            {new Date(h.checkIn).toLocaleDateString()} → {new Date(h.checkOut).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-emerald-600">{fmtMoney(h.quotedTotal)}</td>
                          <td className="px-6 py-4">{new Date(h.expiresAt).toLocaleTimeString()}</td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => handleReleaseHold(h.holdToken)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-black"
                            >
                              <Unlock size={12} /> Release
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Rate Plan Modal */}
      <Modal
        isOpen={planModal}
        onClose={() => setPlanModal(false)}
        title={editingPlan ? 'Edit Rate Plan' : 'New Rate Plan'}
      >
        <form onSubmit={handleSavePlan} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Code *"
              value={planForm.code}
              onChange={(e) => setPlanForm({ ...planForm, code: e.target.value })}
              placeholder="e.g. WKND"
              required
            />
            <Input
              label="Name *"
              value={planForm.name}
              onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
              placeholder="Weekend Special"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-black uppercase text-gray-500 mb-1">Room Type</label>
              <select
                value={planForm.roomTypeId}
                onChange={(e) => setPlanForm({ ...planForm, roomTypeId: e.target.value })}
                className="w-full h-11 rounded-xl border border-neutral-border/50 px-3 text-sm font-semibold bg-white"
              >
                <option value="">All Room Types</option>
                {roomTypes.map((rt) => (
                  <option key={rt.id} value={rt.id}>
                    {rt.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-black uppercase text-gray-500 mb-1">Meal Plan</label>
              <select
                value={planForm.mealPlan}
                onChange={(e) => setPlanForm({ ...planForm, mealPlan: e.target.value as MealPlan })}
                className="w-full h-11 rounded-xl border border-neutral-border/50 px-3 text-sm font-semibold bg-white"
              >
                <option value="room_only">Room Only</option>
                <option value="breakfast">Bed & Breakfast</option>
                <option value="half_board">Half Board</option>
                <option value="full_board">Full Board</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-black uppercase text-gray-500 mb-1">Price Adjustment</label>
              <select
                value={planForm.priceAdjustmentType}
                onChange={(e) =>
                  setPlanForm({ ...planForm, priceAdjustmentType: e.target.value as RateAdjustmentType })
                }
                className="w-full h-11 rounded-xl border border-neutral-border/50 px-3 text-sm font-semibold bg-white"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed_delta">Fixed Delta (+/- Rs.)</option>
                <option value="fixed_rate">Fixed Nightly Rate (Rs.)</option>
              </select>
            </div>
            <Input
              label="Adjustment Value"
              type="number"
              step="0.01"
              value={planForm.priceAdjustmentValue}
              onChange={(e) => setPlanForm({ ...planForm, priceAdjustmentValue: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-4 gap-2">
            <Input
              label="Base Adults"
              type="number"
              value={planForm.baseAdults}
              onChange={(e) => setPlanForm({ ...planForm, baseAdults: e.target.value })}
            />
            <Input
              label="Base Child"
              type="number"
              value={planForm.baseChildren}
              onChange={(e) => setPlanForm({ ...planForm, baseChildren: e.target.value })}
            />
            <Input
              label="Min Nights"
              type="number"
              value={planForm.minStayNights}
              onChange={(e) => setPlanForm({ ...planForm, minStayNights: e.target.value })}
            />
            <Input
              label="Max Nights"
              type="number"
              value={planForm.maxStayNights}
              onChange={(e) => setPlanForm({ ...planForm, maxStayNights: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Extra Adult Fee / Night"
              type="number"
              value={planForm.extraAdultCharge}
              onChange={(e) => setPlanForm({ ...planForm, extraAdultCharge: e.target.value })}
              placeholder="Room type default"
            />
            <Input
              label="Extra Child Fee / Night"
              type="number"
              value={planForm.extraChildCharge}
              onChange={(e) => setPlanForm({ ...planForm, extraChildCharge: e.target.value })}
              placeholder="Room type default"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Early Check-In Fee"
              type="number"
              value={planForm.earlyCheckInFee}
              onChange={(e) => setPlanForm({ ...planForm, earlyCheckInFee: e.target.value })}
            />
            <Input
              label="Late Check-Out Fee"
              type="number"
              value={planForm.lateCheckOutFee}
              onChange={(e) => setPlanForm({ ...planForm, lateCheckOutFee: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-[11px] font-black uppercase text-gray-500 mb-1">Cancellation Policy</label>
            <select
              value={planForm.cancellationPolicyId}
              onChange={(e) => setPlanForm({ ...planForm, cancellationPolicyId: e.target.value })}
              className="w-full h-11 rounded-xl border border-neutral-border/50 px-3 text-sm font-semibold bg-white"
            >
              <option value="">Property Default</option>
              {policies.map((pol) => (
                <option key={pol.id} value={pol.id}>
                  {pol.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-4 text-xs font-bold">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={planForm.isActive}
                onChange={(e) => setPlanForm({ ...planForm, isActive: e.target.checked })}
              />
              Active
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={planForm.isPublic}
                onChange={(e) => setPlanForm({ ...planForm, isPublic: e.target.checked })}
              />
              Public checkout
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={planForm.isDefault}
                onChange={(e) => setPlanForm({ ...planForm, isDefault: e.target.checked })}
              />
              Default plan
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setPlanModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Rate Plan</Button>
          </div>
        </form>
      </Modal>

      {/* Date Override Modal */}
      <Modal
        isOpen={overrideModal}
        onClose={() => setOverrideModal(false)}
        title="Date-Specific Pricing & Restrictions"
      >
        <form onSubmit={handleSaveOverrides} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-black uppercase text-gray-500 mb-1">Room Type *</label>
              <select
                required
                value={overrideForm.roomTypeId}
                onChange={(e) => setOverrideForm({ ...overrideForm, roomTypeId: e.target.value })}
                className="w-full h-11 rounded-xl border border-neutral-border/50 px-3 text-sm font-semibold bg-white"
              >
                <option value="">Select Room Type</option>
                {roomTypes.map((rt) => (
                  <option key={rt.id} value={rt.id}>
                    {rt.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-black uppercase text-gray-500 mb-1">Rate Plan</label>
              <select
                value={overrideForm.ratePlanId}
                onChange={(e) => setOverrideForm({ ...overrideForm, ratePlanId: e.target.value })}
                className="w-full h-11 rounded-xl border border-neutral-border/50 px-3 text-sm font-semibold bg-white"
              >
                <option value="">All Plans</option>
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} — {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Start Date *"
              type="date"
              value={overrideForm.startDate}
              onChange={(e) => setOverrideForm({ ...overrideForm, startDate: e.target.value })}
              required
            />
            <Input
              label="End Date (inclusive)"
              type="date"
              value={overrideForm.endDate}
              onChange={(e) => setOverrideForm({ ...overrideForm, endDate: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Nightly Price (Rs.)"
              type="number"
              value={overrideForm.price}
              onChange={(e) => setOverrideForm({ ...overrideForm, price: e.target.value })}
            />
            <Input
              label="Min Nights"
              type="number"
              value={overrideForm.minStayNights}
              onChange={(e) => setOverrideForm({ ...overrideForm, minStayNights: e.target.value })}
            />
            <Input
              label="Max Nights"
              type="number"
              value={overrideForm.maxStayNights}
              onChange={(e) => setOverrideForm({ ...overrideForm, maxStayNights: e.target.value })}
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-rose-600">
            <input
              type="checkbox"
              checked={overrideForm.isClosed}
              onChange={(e) => setOverrideForm({ ...overrideForm, isClosed: e.target.checked })}
            />
            Close dates for booking (stop-sell / blackout)
          </label>
          <Input
            label="Note (e.g. New Year Peak)"
            value={overrideForm.note}
            onChange={(e) => setOverrideForm({ ...overrideForm, note: e.target.value })}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setOverrideModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Apply Date Rules</Button>
          </div>
        </form>
      </Modal>

      {/* Policy Modal */}
      <Modal
        isOpen={policyModal}
        onClose={() => setPolicyModal(false)}
        title={editingPolicy ? 'Edit Cancellation Policy' : 'New Cancellation Policy'}
      >
        <form onSubmit={handleSavePolicy} className="space-y-4">
          <Input
            label="Policy Name *"
            value={policyForm.name}
            onChange={(e) => setPolicyForm({ ...policyForm, name: e.target.value })}
            required
          />
          <Input
            label="Description"
            value={policyForm.description}
            onChange={(e) => setPolicyForm({ ...policyForm, description: e.target.value })}
          />
          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Free Cancel Hours"
              type="number"
              value={policyForm.freeCancelHours}
              onChange={(e) => setPolicyForm({ ...policyForm, freeCancelHours: e.target.value })}
            />
            <div>
              <label className="block text-[11px] font-black uppercase text-gray-500 mb-1">Penalty Type</label>
              <select
                value={policyForm.penaltyType}
                onChange={(e) => setPolicyForm({ ...policyForm, penaltyType: e.target.value as PenaltyType })}
                className="w-full h-11 rounded-xl border border-neutral-border/50 px-3 text-sm font-semibold bg-white"
              >
                <option value="first_night">First Night</option>
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount</option>
                <option value="full">Full Stay (100%)</option>
              </select>
            </div>
            <Input
              label="Penalty Value"
              type="number"
              value={policyForm.penaltyValue}
              onChange={(e) => setPolicyForm({ ...policyForm, penaltyValue: e.target.value })}
            />
          </div>
          <div className="flex gap-4 text-xs font-bold">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={policyForm.isRefundable}
                onChange={(e) => setPolicyForm({ ...policyForm, isRefundable: e.target.checked })}
              />
              Refundable
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={policyForm.isDefault}
                onChange={(e) => setPolicyForm({ ...policyForm, isDefault: e.target.checked })}
              />
              Default policy
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setPolicyModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Policy</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
