import React, { useState } from 'react';
import {
  Calendar,
  ChevronRight,
  History,
  Package,
  X,
  Users,
  Tag,
  AlertTriangle,
  Loader2,
  Ban,
  CalendarClock,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../../ui/Button';
import { Input } from '../../ui/Input';
import { Select } from '../../ui/Select';
import { getImageUrl } from '../../../services/api';
import { bookingService } from '../../../services/bookingService';
import { toast } from 'react-hot-toast';
import { useCurrency } from '../../../context/CurrencyContext';

interface GuestBookingsPanelProps {
  bookings: any[];
  onRefresh?: () => void;
}

const STATUS_STYLES: Record<string, string> = {
  confirmed: 'bg-green-100 text-green-700',
  pending: 'bg-amber-100 text-amber-700',
  checked_in: 'bg-blue-100 text-blue-700',
  checked_out: 'bg-gray-100 text-gray-600',
  cancelled: 'bg-red-100 text-red-600',
  no_show: 'bg-gray-100 text-gray-600',
};

const statusClasses = (status: string) => STATUS_STYLES[status] || 'bg-gray-100 text-gray-600';

const statusLabel = (status?: string) => (status || 'unknown').replace(/_/g, ' ');

const canManage = (status?: string) => status === 'pending' || status === 'confirmed';

const toDateInputValue = (value?: string) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

/* ── Lightweight centered modal for the public site ───────────────── */
const ModalShell: React.FC<{ open: boolean; onClose: () => void; children: React.ReactNode }> = ({
  open,
  onClose,
  children,
}) => (
  <AnimatePresence>
    {open && (
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-primary-dark/40 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ type: 'spring', stiffness: 380, damping: 34 }}
          className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl"
        >
          <button
            type="button"
            onClick={onClose}
            title="Close"
            className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-neutral-text-secondary shadow-sm transition-colors hover:bg-neutral-light hover:text-primary-dark"
          >
            <X size={16} />
          </button>
          {children}
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

export const GuestBookingsPanel: React.FC<GuestBookingsPanelProps> = ({ bookings, onRefresh }) => {
  const { format } = useCurrency();
  const [detailsBooking, setDetailsBooking] = useState<any | null>(null);

  const [cancelTarget, setCancelTarget] = useState<any | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const [modifyTarget, setModifyTarget] = useState<any | null>(null);
  const [form, setForm] = useState({
    checkIn: '',
    checkOut: '',
    adults: 1,
    children: 0,
    specialRequests: '',
  });
  const [saving, setSaving] = useState(false);

  const openCancel = (booking: any) => {
    setDetailsBooking(null);
    setCancelReason('');
    setCancelTarget(booking);
  };

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await bookingService.cancelBooking(cancelTarget.id, cancelReason.trim() || undefined);
      const refund = Number(res?.data?.refundAmount || 0);
      toast.success(
        refund > 0
          ? `Booking cancelled. ${format(refund)} refund will be processed.`
          : 'Booking cancelled.'
      );
      setCancelTarget(null);
      onRefresh?.();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Could not cancel booking');
    } finally {
      setCancelling(false);
    }
  };

  const openModify = (booking: any) => {
    setDetailsBooking(null);
    setForm({
      checkIn: toDateInputValue(booking.checkIn),
      checkOut: toDateInputValue(booking.checkOut),
      adults: booking.adults ?? 1,
      children: booking.children ?? 0,
      specialRequests: booking.specialRequests ?? '',
    });
    setModifyTarget(booking);
  };

  const handleModify = async () => {
    if (!modifyTarget) return;
    if (!form.checkIn || !form.checkOut) {
      toast.error('Please choose your dates');
      return;
    }
    const start = new Date(form.checkIn);
    const end = new Date(form.checkOut);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (start < today) {
      toast.error('Check-in cannot be in the past');
      return;
    }
    if (end <= start) {
      toast.error('Check-out must be after check-in');
      return;
    }
    setSaving(true);
    try {
      await bookingService.updateBooking(modifyTarget.id, {
        checkIn: start.toISOString(),
        checkOut: end.toISOString(),
        adults: Number(form.adults),
        children: Number(form.children),
        specialRequests: form.specialRequests,
      });
      toast.success('Booking updated');
      setModifyTarget(null);
      onRefresh?.();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Could not update booking');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <h3 className="text-2xl font-bold text-gray-900 mb-6">Booking History</h3>

      {bookings?.length > 0 ? (
        <div className="space-y-4">
          {bookings.map((booking: any) => (
            <div
              key={booking.id}
              className="border border-gray-100 rounded-2xl p-6 hover:border-primary-green/30 transition-all group"
            >
              <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="flex gap-4">
                  <div className="w-20 h-20 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                    {booking.room?.images?.[0]?.url ? (
                      <img
                        src={getImageUrl(booking.room.images[0].url)}
                        alt={booking.room.name || 'Room preview'}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <Package size={24} />
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 group-hover:text-primary-green transition-colors">
                      {booking.room?.name || 'Room Details'}
                    </h4>
                    <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                      <Calendar size={14} />
                      <span>
                        {formatDate(booking.checkIn)} - {formatDate(booking.checkOut)}
                      </span>
                    </div>
                    <div className="mt-2 flex gap-2">
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-1 rounded-full ${statusClasses(booking.status)}`}
                      >
                        {statusLabel(booking.status)}
                      </span>
                      <span className="text-[10px] font-black uppercase px-2 py-1 rounded-full bg-blue-100 text-blue-600">
                        #{booking.bookingNumber}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col justify-between items-end">
                  <span className="text-xl font-black text-gray-900">{format(booking.totalAmount)}</span>
                  <button
                    onClick={() => setDetailsBooking(booking)}
                    className="flex items-center gap-1 text-xs font-bold text-primary-green hover:text-primary-dark"
                  >
                    View Details <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-gray-300 mx-auto mb-4">
            <History size={32} />
          </div>
          <h4 className="text-lg font-bold text-gray-900">No bookings yet</h4>
          <p className="text-sm text-gray-500 mb-6">
            You haven&apos;t made any reservations at Itahari Namuna yet.
          </p>
          <Button
            to="/rooms"
            asChild
            className="px-6 py-2 bg-primary-green text-white text-xs font-black uppercase tracking-widest rounded-lg hover:bg-primary-dark transition-all"
          >
            Book a Room Now
          </Button>
        </div>
      )}

      {/* ── Details modal ─────────────────────────────────────────── */}
      <ModalShell open={!!detailsBooking} onClose={() => setDetailsBooking(null)}>
        {detailsBooking && (
          <div className="p-6 sm:p-8">
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-primary-gold">Booking</p>
            <h3 className="mt-1 text-2xl font-black tracking-tight text-primary-dark">
              #{detailsBooking.bookingNumber}
            </h3>

            <div className="mt-6 flex gap-4">
              <div className="w-20 h-20 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                {detailsBooking.room?.images?.[0]?.url ? (
                  <img
                    src={getImageUrl(detailsBooking.room.images[0].url)}
                    alt={detailsBooking.room.name || 'Room preview'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <Package size={24} />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-gray-900">{detailsBooking.room?.name || 'Room Details'}</h4>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  {detailsBooking.room?.roomType?.name || 'Room Type'}
                </p>
                <span
                  className={`mt-2 inline-block text-[10px] font-black uppercase px-2 py-1 rounded-full ${statusClasses(detailsBooking.status)}`}
                >
                  {statusLabel(detailsBooking.status)}
                </span>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-3">
                <dt className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  <Calendar size={12} /> Check-in
                </dt>
                <dd className="mt-1 text-sm font-bold text-gray-900">{formatDate(detailsBooking.checkIn)}</dd>
              </div>
              <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-3">
                <dt className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  <Calendar size={12} /> Check-out
                </dt>
                <dd className="mt-1 text-sm font-bold text-gray-900">{formatDate(detailsBooking.checkOut)}</dd>
              </div>
              <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-3">
                <dt className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  <Users size={12} /> Guests
                </dt>
                <dd className="mt-1 text-sm font-bold text-gray-900">
                  {detailsBooking.adults ?? 0} adult{(detailsBooking.adults ?? 0) === 1 ? '' : 's'}
                  {detailsBooking.children ? `, ${detailsBooking.children} child${detailsBooking.children === 1 ? '' : 'ren'}` : ''}
                </dd>
              </div>
              <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-3">
                <dt className="text-[10px] font-black uppercase tracking-widest text-gray-400">Total Amount</dt>
                <dd className="mt-1 text-sm font-bold text-primary-green">
                  {format(detailsBooking.totalAmount || 0)}
                </dd>
              </div>
            </dl>

            {(detailsBooking.couponCode || detailsBooking.discountAmount) && (
              <div className="mt-3 flex items-center justify-between rounded-xl border border-primary-green/20 bg-primary-green/5 p-3">
                <span className="flex items-center gap-2 text-xs font-bold text-primary-green">
                  <Tag size={14} /> Discount
                  {detailsBooking.couponCode ? ` (${detailsBooking.couponCode})` : ''}
                </span>
                <span className="text-sm font-black text-primary-green">
                  - {format(detailsBooking.discountAmount || 0)}
                </span>
              </div>
            )}

            {detailsBooking.specialRequests && (
              <div className="mt-3 rounded-xl border border-gray-100 bg-gray-50/60 p-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Special Requests</p>
                <p className="mt-1 text-sm text-gray-700">{detailsBooking.specialRequests}</p>
              </div>
            )}

            {canManage(detailsBooking.status) && (
              <div className="mt-6 flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row">
                <Button
                  variant="outline"
                  onClick={() => openModify(detailsBooking)}
                  className="flex-1"
                >
                  <CalendarClock size={16} className="mr-2" /> Change Dates
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => openCancel(detailsBooking)}
                  className="flex-1"
                >
                  <Ban size={16} className="mr-2" /> Cancel Booking
                </Button>
              </div>
            )}
          </div>
        )}
      </ModalShell>

      {/* ── Cancel confirmation modal ─────────────────────────────── */}
      <ModalShell open={!!cancelTarget} onClose={() => !cancelling && setCancelTarget(null)}>
        {cancelTarget && (
          <div className="p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3 className="text-xl font-black tracking-tight text-primary-dark">Are you sure?</h3>
                <p className="mt-1 text-sm text-neutral-text-secondary">
                  This will cancel booking <span className="font-bold text-primary-dark">#{cancelTarget.bookingNumber}</span>.
                  Any amount already paid online will be refunded to your original payment method.
                </p>
              </div>
            </div>

            <div className="mt-6">
              <label className="mb-2 block text-xs font-black uppercase tracking-widest text-primary-dark">
                Reason for cancellation <span className="font-medium normal-case tracking-normal text-neutral-text-secondary">(optional)</span>
              </label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Tell us why you're cancelling (optional)"
                className="h-28 w-full resize-none rounded-2xl border border-neutral-border bg-neutral-light/50 p-4 text-sm font-medium outline-none transition-all focus:border-primary-green focus:ring-2 focus:ring-primary-green/20"
              />
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button
                variant="outline"
                disabled={cancelling}
                onClick={() => setCancelTarget(null)}
                className="flex-1"
              >
                Keep Booking
              </Button>
              <Button
                variant="destructive"
                disabled={cancelling}
                onClick={handleCancel}
                className="flex-1"
              >
                {cancelling ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Ban size={16} className="mr-2" />}
                Yes, Cancel
              </Button>
            </div>
          </div>
        )}
      </ModalShell>

      {/* ── Modify booking modal ──────────────────────────────────── */}
      <ModalShell open={!!modifyTarget} onClose={() => !saving && setModifyTarget(null)}>
        {modifyTarget && (
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-2">
              <CalendarClock size={18} className="text-primary-green" />
              <h3 className="text-xl font-black tracking-tight text-primary-dark">Change Dates</h3>
            </div>
            <p className="mt-1 text-sm text-neutral-text-secondary">
              Update your stay details for booking{' '}
              <span className="font-bold text-primary-dark">#{modifyTarget.bookingNumber}</span>.
            </p>

            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Check-in"
                  type="date"
                  value={form.checkIn}
                  onChange={(e) => setForm((prev) => ({ ...prev, checkIn: e.target.value }))}
                />
                <Input
                  label="Check-out"
                  type="date"
                  value={form.checkOut}
                  onChange={(e) => setForm((prev) => ({ ...prev, checkOut: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label="Adults"
                  value={form.adults}
                  onChange={(e) => setForm((prev) => ({ ...prev, adults: Number(e.target.value) }))}
                  options={[1, 2, 3, 4, 5].map((v) => ({ value: v, label: `${v} ${v === 1 ? 'Adult' : 'Adults'}` }))}
                />
                <Select
                  label="Children"
                  value={form.children}
                  onChange={(e) => setForm((prev) => ({ ...prev, children: Number(e.target.value) }))}
                  options={[0, 1, 2, 3, 4].map((v) => ({ value: v, label: `${v} ${v === 1 ? 'Child' : 'Children'}` }))}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-neutral-text-primary">
                  Special Requests <span className="font-normal text-neutral-text-secondary">(optional)</span>
                </label>
                <textarea
                  value={form.specialRequests}
                  onChange={(e) => setForm((prev) => ({ ...prev, specialRequests: e.target.value }))}
                  placeholder="Any special requests?"
                  className="h-24 w-full resize-none rounded-2xl border border-neutral-border bg-neutral-light/50 p-4 text-sm font-medium outline-none transition-all focus:border-primary-green focus:ring-2 focus:ring-primary-green/20"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button
                variant="outline"
                disabled={saving}
                onClick={() => setModifyTarget(null)}
                className="flex-1"
              >
                Keep as is
              </Button>
              <Button
                variant="primary"
                disabled={saving}
                onClick={handleModify}
                className="flex-1"
              >
                {saving ? <Loader2 size={16} className="mr-2 animate-spin" /> : null}
                Save Changes
              </Button>
            </div>
          </div>
        )}
      </ModalShell>
    </div>
  );
};
