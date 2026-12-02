import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Edit2, Search, Ticket, CheckCircle2, XCircle, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { couponService } from "../../services/couponService";
import type { Coupon, CouponCreateData, CouponDiscountType } from "../../services/couponService";
import { Modal } from "../../components/ui/Modal";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { AdminTableSkeleton } from "../../components/ui/skeletons/AdminSkeletons";

type CouponFormState = {
  code: string;
  title: string;
  description: string;
  discountType: CouponDiscountType;
  discountValue: string;
  minBookingAmount: string;
  maxDiscount: string;
  usageLimit: string;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
};

const emptyForm: CouponFormState = {
  code: "",
  title: "",
  description: "",
  discountType: "percentage",
  discountValue: "",
  minBookingAmount: "",
  maxDiscount: "",
  usageLimit: "",
  startsAt: "",
  expiresAt: "",
  isActive: true,
};

const toDateInput = (value?: string | null) => (value ? new Date(value).toISOString().slice(0, 10) : "");

const formatDiscount = (coupon: Coupon) =>
  coupon.discountType === "percentage"
    ? `${coupon.discountValue}%`
    : `Rs. ${Number(coupon.discountValue).toLocaleString()}`;

const formatValidity = (coupon: Coupon) => {
  const start = coupon.startsAt ? new Date(coupon.startsAt).toLocaleDateString() : "—";
  const end = coupon.expiresAt ? new Date(coupon.expiresAt).toLocaleDateString() : "No expiry";
  return `${start} → ${end}`;
};

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [form, setForm] = useState<CouponFormState>(emptyForm);

  const fetchCoupons = async () => {
    setIsLoading(true);
    try {
      const response = await couponService.getAllCoupons();
      if (response.success && response.data) {
        setCoupons(response.data);
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || "Couldn't load promo codes");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleOpenModal = (coupon?: Coupon) => {
    setEditingCoupon(coupon);
    setForm(
      coupon
        ? {
            code: coupon.code,
            title: coupon.title,
            description: coupon.description || "",
            discountType: coupon.discountType,
            discountValue: coupon.discountValue?.toString() || "",
            minBookingAmount: coupon.minBookingAmount?.toString() || "",
            maxDiscount: coupon.maxDiscount?.toString() || "",
            usageLimit: coupon.usageLimit?.toString() || "",
            startsAt: toDateInput(coupon.startsAt),
            expiresAt: toDateInput(coupon.expiresAt),
            isActive: coupon.isActive,
          }
        : emptyForm
    );
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCoupon(undefined);
    setForm(emptyForm);
  };

  const buildPayload = (): CouponCreateData => ({
    code: form.code.trim().toUpperCase(),
    title: form.title.trim(),
    description: form.description.trim() || undefined,
    discountType: form.discountType,
    discountValue: Number(form.discountValue),
    minBookingAmount: form.minBookingAmount ? Number(form.minBookingAmount) : null,
    maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
    usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
    startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null,
    expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
    isActive: form.isActive,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim() || !form.title.trim() || !form.discountValue) {
      toast.error("Please fill in the code, title and discount value");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = buildPayload();
      const response = editingCoupon
        ? await couponService.updateCoupon(editingCoupon.id, payload)
        : await couponService.createCoupon(payload);

      if (response.success) {
        toast.success(editingCoupon ? "Promo code updated" : "Promo code created");
        fetchCoupons();
        handleCloseModal();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || "Couldn't save promo code");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (coupon: Coupon) => {
    try {
      const response = await couponService.updateCoupon(coupon.id, { isActive: !coupon.isActive });
      if (response.success) {
        toast.success(coupon.isActive ? "Promo code turned off" : "Promo code turned on");
        fetchCoupons();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || "Couldn't update status");
    }
  };

  const handleDelete = async (coupon: Coupon) => {
    if (!window.confirm(`Delete promo code "${coupon.code}" permanently?`)) return;
    try {
      const response = await couponService.deleteCoupon(coupon.id);
      if (response.success) {
        toast.success("Promo code deleted");
        fetchCoupons();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || "Couldn't delete promo code");
    }
  };

  const filteredCoupons = coupons.filter(
    (c) =>
      c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const update = (field: keyof CouponFormState, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="space-y-12 animate-fade-in pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <h1 className="text-3xl font-black text-[#111827] tracking-tight uppercase flex items-center gap-4">
            <div className="w-2 h-8 bg-[#14532D] rounded-full" />
            Promo Codes
          </h1>
          <p className="text-neutral-text-secondary text-[11px] font-black uppercase tracking-[0.2em] mt-2 ml-6">
            Create and manage discount offers for guests
          </p>
        </div>
        <Button
          onClick={() => handleOpenModal()}
          className="bg-[#14532D] hover:bg-[#111827] text-white px-8 h-14 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all shadow-xl shadow-[#14532D]/10 flex items-center gap-3"
        >
          <Plus size={20} strokeWidth={3} /> New Coupon
        </Button>
      </div>

      {/* Search */}
      <Card className="p-4 border-none shadow-soft bg-white/60 backdrop-blur-md rounded-3xl">
        <div className="relative w-full md:w-[400px] group">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Search size={18} className="text-neutral-text-secondary" />
          </div>
          <input
            type="text"
            placeholder="Search by code or title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-12 pl-12 pr-4 rounded-2xl border border-neutral-border/50 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#14532D]/20"
          />
        </div>
      </Card>

      {/* List */}
      <Card className="rounded-[40px] border-none shadow-soft overflow-hidden bg-white">
        {isLoading ? (
          <AdminTableSkeleton rows={6} cols={6} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50">
                    <th className="px-10 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Code</th>
                    <th className="px-10 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Discount</th>
                    <th className="px-10 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Min Booking</th>
                    <th className="px-10 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Usage</th>
                    <th className="px-10 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Validity</th>
                    <th className="px-10 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Status</th>
                    <th className="px-10 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredCoupons.map((coupon, i) => (
                    <motion.tr
                      key={coupon.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="hover:bg-gray-50/50 transition-all group"
                    >
                      <td className="px-10 py-8">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#14532D] to-[#111827] flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
                            <Ticket size={18} strokeWidth={2.5} />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-black text-[14px] text-[#111827] tracking-tight uppercase">{coupon.code}</span>
                            <span className="text-[11px] font-bold text-gray-400">{coupon.title}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-8">
                        <span className="text-sm font-black text-primary-green">{formatDiscount(coupon)}</span>
                        {coupon.maxDiscount ? (
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                            Max Rs. {Number(coupon.maxDiscount).toLocaleString()}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-10 py-8 text-[13px] font-bold text-[#111827]">
                        {coupon.minBookingAmount ? `Rs. ${Number(coupon.minBookingAmount).toLocaleString()}` : "—"}
                      </td>
                      <td className="px-10 py-8 text-[13px] font-bold text-[#111827]">
                        {coupon.usageLimit ? `${coupon.usedCount}/${coupon.usageLimit}` : `${coupon.usedCount} · Unlimited`}
                      </td>
                      <td className="px-10 py-8 text-[11px] font-bold text-gray-400">{formatValidity(coupon)}</td>
                      <td className="px-10 py-8">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                            coupon.isActive ? "bg-emerald-50 text-emerald-600" : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {coupon.isActive ? <CheckCircle2 size={10} /> : <XCircle size={10} />}
                          {coupon.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-10 py-8 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            onClick={() => handleToggleActive(coupon)}
                            title={coupon.isActive ? "Turn off" : "Turn on"}
                            className={`w-10 h-10 rounded-xl transition-all flex items-center justify-center ${
                              coupon.isActive
                                ? "bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white"
                                : "bg-emerald-50 text-emerald-500 hover:bg-emerald-500 hover:text-white"
                            }`}
                          >
                            {coupon.isActive ? <XCircle size={16} strokeWidth={2.5} /> : <CheckCircle2 size={16} strokeWidth={2.5} />}
                          </Button>
                          <Button
                            onClick={() => handleOpenModal(coupon)}
                            title="Edit promo code"
                            className="w-10 h-10 rounded-xl bg-gray-50 text-gray-400 hover:bg-[#111827] hover:text-white transition-all flex items-center justify-center"
                          >
                            <Edit2 size={16} strokeWidth={2.5} />
                          </Button>
                          <Button
                            onClick={() => handleDelete(coupon)}
                            title="Delete promo code"
                            className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center"
                          >
                            <Trash2 size={16} strokeWidth={2.5} />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredCoupons.length === 0 && (
              <div className="py-32 flex flex-col items-center justify-center gap-6 opacity-30">
                <Ticket size={64} strokeWidth={1} />
                <p className="text-[11px] font-black uppercase tracking-[0.3em]">No promo codes found</p>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingCoupon ? "Edit Promo Code" : "New Promo Code"}
        size="md"
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Promo Code</label>
              <Input
                value={form.code}
                onChange={(e) => update("code", e.target.value.toUpperCase())}
                placeholder="e.g. WELCOME10"
                required
                className="h-12 rounded-xl border-none bg-neutral-light shadow-inner font-bold uppercase"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Title</label>
              <Input
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
                placeholder="e.g. Welcome Offer"
                required
                className="h-12 rounded-xl border-none bg-neutral-light shadow-inner font-bold"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              rows={3}
              placeholder="Shown to guests on the offers page..."
              className="w-full p-4 rounded-xl border-none bg-neutral-light shadow-inner font-bold focus:ring-2 focus:ring-primary-green outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Discount Type</label>
              <Select
                value={form.discountType}
                onChange={(e) => update("discountType", e.target.value)}
                className="w-full h-12 px-4 rounded-xl border-none bg-neutral-light shadow-inner font-bold focus:ring-2 focus:ring-primary-green outline-none"
                options={[
                  { value: "percentage", label: "Percentage (%)" },
                  { value: "fixed", label: "Fixed amount (Rs.)" },
                ]}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">
                {form.discountType === "percentage" ? "Discount (%)" : "Discount (Rs.)"}
              </label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={form.discountValue}
                onChange={(e) => update("discountValue", e.target.value)}
                placeholder={form.discountType === "percentage" ? "10" : "500"}
                required
                className="h-12 rounded-xl border-none bg-neutral-light shadow-inner font-bold"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Max Discount (Rs.)</label>
              <Input
                type="number"
                min="0"
                value={form.maxDiscount}
                onChange={(e) => update("maxDiscount", e.target.value)}
                placeholder="Optional"
                disabled={form.discountType === "fixed"}
                className="h-12 rounded-xl border-none bg-neutral-light shadow-inner font-bold disabled:opacity-50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Min Booking (Rs.)</label>
              <Input
                type="number"
                min="0"
                value={form.minBookingAmount}
                onChange={(e) => update("minBookingAmount", e.target.value)}
                placeholder="Optional"
                className="h-12 rounded-xl border-none bg-neutral-light shadow-inner font-bold"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Usage Limit</label>
              <Input
                type="number"
                min="0"
                value={form.usageLimit}
                onChange={(e) => update("usageLimit", e.target.value)}
                placeholder="Unlimited"
                className="h-12 rounded-xl border-none bg-neutral-light shadow-inner font-bold"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Starts On</label>
              <Input
                type="date"
                value={form.startsAt}
                onChange={(e) => update("startsAt", e.target.value)}
                className="h-12 rounded-xl border-none bg-neutral-light shadow-inner font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Expires On</label>
              <Input
                type="date"
                value={form.expiresAt}
                onChange={(e) => update("expiresAt", e.target.value)}
                className="h-12 rounded-xl border-none bg-neutral-light shadow-inner font-bold"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Status</label>
              <Select
                value={form.isActive ? "true" : "false"}
                onChange={(e) => update("isActive", e.target.value === "true")}
                className="w-full h-12 px-4 rounded-xl border-none bg-neutral-light shadow-inner font-bold focus:ring-2 focus:ring-primary-green outline-none"
                options={[
                  { value: "true", label: "Active" },
                  { value: "false", label: "Inactive" },
                ]}
              />
            </div>
          </div>

          <div className="pt-2 flex gap-4">
            <Button
              type="button"
              onClick={handleCloseModal}
              variant="ghost"
              className="flex-1 h-14 rounded-2xl text-[11px] font-black uppercase tracking-widest text-neutral-text-secondary hover:bg-neutral-light transition-all"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={isSubmitting}
              className="flex-[2] h-14 rounded-2xl bg-[#14532D] text-white text-[11px] font-black uppercase tracking-widest hover:bg-[#111827] shadow-xl shadow-[#14532D]/20 transition-all"
            >
              {editingCoupon ? "Save Changes" : "Create Coupon"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
