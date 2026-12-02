import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { authService } from '../../../services/authService';
import { useAuth } from '../../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Camera,
  Calendar,
  Settings,
  LogOut,
  Mail,
  Phone,
  MapPin,
  Globe,
  Building2,
  Shield,
  CheckCircle2,
  Clock,
  KeyRound,
  Edit3,
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { getImageUrl } from '../../../services/api';
import { PageLoader } from '../../../components/ui/PageLoader';

const GuestBookingsPanel = lazy(() =>
  import('../../../components/publicwebsite/Guest/GuestBookingsPanel').then((m) => ({
    default: m.GuestBookingsPanel,
  }))
);

type Tab = 'profile' | 'bookings' | 'settings';

/* ── Tiny reusable icon-prefixed input ─────────────────────────────── */
const IconField: React.FC<{
  name?: string;
  defaultValue?: string;
  placeholder?: string;
  icon: React.ReactNode;
  disabled?: boolean;
  type?: string;
}> = ({ name, defaultValue, placeholder, icon, disabled, type = 'text' }) => (
  <div
    className={`flex min-h-12 items-stretch overflow-hidden rounded-xl border border-neutral-border bg-white transition-all focus-within:border-primary-green focus-within:ring-2 focus-within:ring-primary-green/15 ${
      disabled ? 'bg-neutral-light/60 opacity-75' : ''
    }`}
  >
    <div className="flex items-center justify-center border-r border-neutral-border bg-primary-green/5 px-3.5 text-primary-green">
      {icon}
    </div>
    <input
      type={type}
      name={name}
      defaultValue={defaultValue}
      placeholder={placeholder}
      disabled={disabled}
      className="w-full bg-transparent px-4 py-3 text-sm text-neutral-text-primary outline-none placeholder:text-neutral-text-secondary disabled:cursor-not-allowed"
    />
  </div>
);

export const GuestProfilePage: React.FC = () => {
  const [guest, setGuest] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await authService.getMe();
      setGuest(data);
    } catch (error: any) {
      const status = error?.response?.data?.statusCode || error?.response?.status;
      if (status === 401) {
        logout();
        toast.error('Session expired. Please login again.');
        navigate('/login');
      } else {
        toast.error('Failed to load profile');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setUpdating(true);
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      await authService.updateProfile(data);
      toast.success('Profile updated successfully');
      fetchProfile();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Update failed');
    } finally {
      setUpdating(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      setUpdating(true);
      await authService.updateProfileImage(formData);
      toast.success('Profile image updated');
      fetchProfile();
    } catch (error: any) {
      console.error('Upload Error:', error.response?.data);
      toast.error(error.response?.data?.message || error.response?.data?.error || 'Failed to upload image');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  const fullName = `${guest?.firstName ?? ''} ${guest?.lastName ?? ''}`.trim();
  const initials = (guest?.firstName?.[0] ?? '') + (guest?.lastName?.[0] ?? '');

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Profile Details', icon: <User size={18} /> },
    { id: 'bookings', label: 'My Bookings', icon: <Calendar size={18} /> },
    { id: 'settings', label: 'Account Settings', icon: <Settings size={18} /> },
  ];

  return (
    <div className="min-h-screen bg-neutral-light pb-20">
      {/* ── Cover banner ───────────────────────────────────────────── */}
      <div className="relative h-52 overflow-hidden bg-gradient-to-br from-primary-dark via-primary-green to-primary-dark">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(212,175,55,0.22)_0%,_transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(20,83,45,0.9)_0%,_transparent_60%)]" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='40' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v40H0z' fill='none'/%3E%3Cpath d='M0 40L40 0' stroke='%23ffffff' stroke-width='1'/%3E%3C/svg%3E\")",
          }}
        />
      </div>

      <div className="mx-auto mt-20 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
          {/* ── Sidebar ──────────────────────────────────────────────── */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="overflow-hidden rounded-2xl border border-neutral-border bg-white shadow-sm"
            >
              <div className="px-6 pb-6 pt-7 text-center">
                <div className="relative mx-auto inline-block">
                  <div className="h-28 w-28 overflow-hidden rounded-full border-[3px] border-primary-gold shadow-lg ring-4 ring-white">
                    {guest?.profileImage ? (
                      <img
                        src={getImageUrl(guest.profileImage)}
                        alt="Profile"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-green to-primary-dark text-3xl font-bold text-white">
                        {initials.toUpperCase() || <User size={44} />}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-primary-green text-white shadow-md ring-2 ring-white transition-transform hover:scale-105 hover:bg-primary-dark"
                    title="Change profile photo"
                  >
                    <Camera size={15} />
                  </button>
                  <Input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageUpload}
                  />
                </div>

                <h2 className="mt-4 font-georgia text-xl font-semibold text-primary-dark">{fullName || 'Guest'}</h2>
                <p className="mt-1 break-all px-2 text-xs text-neutral-text-secondary">{guest?.email}</p>
                {guest?.phone && (
                  <p className="mt-1 text-xs text-neutral-text-secondary">{guest.phone}</p>
                )}
              </div>

              <div className="border-t border-neutral-border bg-neutral-light/40 p-3">
                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`group relative flex w-full min-h-11 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                          active
                            ? 'bg-primary-green text-white shadow-sm'
                            : 'text-neutral-text-secondary hover:bg-white hover:text-primary-dark'
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                            active ? 'bg-white/20 text-white' : 'bg-primary-green/10 text-primary-green group-hover:bg-primary-green/20'
                          }`}
                        >
                          {item.icon}
                        </span>
                        {item.label}
                      </button>
                    );
                  })}

                  <button
                    onClick={logout}
                    className="group flex w-full min-h-11 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-100 text-red-600 group-hover:bg-red-200">
                      <LogOut size={16} />
                    </span>
                    Logout
                  </button>
                </nav>
              </div>
            </motion.div>
          </div>

          {/* ── Main content ─────────────────────────────────────────── */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {activeTab === 'profile' && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-2xl border border-neutral-border bg-white p-6 shadow-sm sm:p-8"
                >
                  <div className="mb-8 flex items-start justify-between gap-4 border-b border-neutral-border pb-6">
                    <div>
                      <h3 className="font-georgia text-2xl font-semibold text-primary-dark">Profile Information</h3>
                      <p className="mt-1 text-sm text-neutral-text-secondary">
                        Update your personal details and how we can reach you.
                      </p>
                    </div>
                    <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-green/10 text-primary-green sm:flex">
                      <Edit3 size={20} />
                    </span>
                  </div>

                  <form onSubmit={handleUpdateProfile} className="space-y-8">
                    {/* Personal details */}
                    <section>
                      <div className="mb-4 flex items-center gap-2">
                        <User size={16} className="text-primary-gold" />
                        <h4 className="text-sm font-bold uppercase tracking-wider text-primary-dark">Personal Details</h4>
                      </div>
                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div className="space-y-1.5">
                          <label className="block text-sm font-bold text-primary-dark">First Name</label>
                          <IconField name="firstName" defaultValue={guest?.firstName} placeholder="First name" icon={<User size={18} />} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-sm font-bold text-primary-dark">Last Name</label>
                          <IconField name="lastName" defaultValue={guest?.lastName} placeholder="Last name" icon={<User size={18} />} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="flex items-center gap-1.5 text-sm font-bold text-primary-dark">
                            Email
                            <span className="rounded bg-neutral-light px-1.5 py-0.5 text-[10px] font-semibold uppercase text-neutral-text-secondary">Unchangeable</span>
                          </label>
                          <IconField defaultValue={guest?.email} icon={<Mail size={18} />} disabled />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-sm font-bold text-primary-dark">Phone Number</label>
                          <IconField name="phone" defaultValue={guest?.phone} placeholder="e.g. +977 9812345678" icon={<Phone size={18} />} />
                        </div>
                      </div>
                    </section>

                    {/* Address */}
                    <section>
                      <div className="mb-4 flex items-center gap-2">
                        <MapPin size={16} className="text-primary-gold" />
                        <h4 className="text-sm font-bold uppercase tracking-wider text-primary-dark">Address Information</h4>
                      </div>
                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div className="space-y-1.5 md:col-span-2">
                          <label className="block text-sm font-bold text-primary-dark">Street Address</label>
                          <IconField name="address" defaultValue={guest?.address} placeholder="e.g. 123 Main St" icon={<MapPin size={18} />} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-sm font-bold text-primary-dark">City</label>
                          <IconField name="city" defaultValue={guest?.city} placeholder="City" icon={<Building2 size={18} />} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-sm font-bold text-primary-dark">Country</label>
                          <IconField name="country" defaultValue={guest?.country} placeholder="Country" icon={<Globe size={18} />} />
                        </div>
                      </div>
                    </section>

                    <div className="flex justify-end border-t border-neutral-border pt-6">
                      <Button
                        type="submit"
                        disabled={updating}
                        size="lg"
                        className="min-w-[160px] bg-primary-green text-white hover:bg-primary-dark"
                      >
                        {updating ? 'Saving...' : 'Save Changes'}
                      </Button>
                    </div>
                  </form>
                </motion.div>
              )}

              {activeTab === 'bookings' && (
                <motion.div
                  key="bookings"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                >
                  <Suspense fallback={<PageLoader />}>
                    <GuestBookingsPanel bookings={guest?.bookings ?? []} onRefresh={fetchProfile} />
                  </Suspense>
                </motion.div>
              )}

              {activeTab === 'settings' && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  {/* Security summary */}
                  <div className="rounded-2xl border border-neutral-border bg-white p-6 shadow-sm sm:p-8">
                    <div className="mb-6 flex items-center gap-2 border-b border-neutral-border pb-4">
                      <Shield size={18} className="text-primary-gold" />
                      <h3 className="font-georgia text-xl font-semibold text-primary-dark">Security & Account</h3>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex items-start gap-3 rounded-xl border border-neutral-border bg-neutral-light/40 p-4">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-green/10 text-primary-green">
                          <Mail size={18} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-text-secondary">Email Address</p>
                          <p className="truncate text-sm font-semibold text-primary-dark">{guest?.email}</p>
                          <p className="mt-1 flex items-center gap-1 text-xs text-emerald-600">
                            <CheckCircle2 size={13} /> Verified
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 rounded-xl border border-neutral-border bg-neutral-light/40 p-4">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-green/10 text-primary-green">
                          <Phone size={18} />
                        </span>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-text-secondary">Phone Number</p>
                          <p className="text-sm font-semibold text-primary-dark">{guest?.phone || 'Not provided'}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 rounded-xl border border-neutral-border bg-neutral-light/40 p-4">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-green/10 text-primary-green">
                          <Clock size={18} />
                        </span>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-text-secondary">Member Since</p>
                          <p className="text-sm font-semibold text-primary-dark">
                            {guest?.createdAt ? new Date(guest.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 rounded-xl border border-neutral-border bg-neutral-light/40 p-4">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-green/10 text-primary-green">
                          <User size={18} />
                        </span>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-text-secondary">Account ID</p>
                          <p className="font-mono text-sm font-semibold text-primary-dark">#{guest?.id ?? '—'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Change password */}
                  <div className="rounded-2xl border border-neutral-border bg-white p-6 shadow-sm sm:p-8">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-gold/15 text-primary-gold">
                          <KeyRound size={20} />
                        </span>
                        <div>
                          <h4 className="font-georgia text-lg font-semibold text-primary-dark">Password</h4>
                          <p className="text-sm text-neutral-text-secondary">Keep your account secure by updating your password regularly.</p>
                        </div>
                      </div>
                      <Link
                        to="/forgot-password"
                        className="inline-flex items-center justify-center rounded-lg border border-primary-green px-5 py-2.5 text-sm font-semibold text-primary-green transition-colors hover:bg-primary-green hover:text-white"
                      >
                        Change Password
                      </Link>
                    </div>
                  </div>

                  {/* Danger zone */}
                  <div className="rounded-2xl border border-red-200 bg-red-50/40 p-6 shadow-sm sm:p-8">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                          <LogOut size={20} />
                        </span>
                        <div>
                          <h4 className="font-georgia text-lg font-semibold text-red-700">Sign Out</h4>
                          <p className="text-sm text-neutral-text-secondary">End your current session on this device.</p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        onClick={logout}
                        className="border-red-400 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600"
                      >
                        Logout
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};
