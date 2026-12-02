import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Users, 
  Search, 
  Mail,
  Phone,
  Globe,
  Hotel,
  TrendingUp,
  CreditCard,
  Plus,
  ShieldCheck,
  Eye,
  ShieldAlert,
  X,
  Crown,
  Building2,
  UserCheck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { guestService } from '../../services/guestService';
import { toast } from 'react-hot-toast';
import { AdminTableSkeleton } from '../../components/ui/skeletons/AdminSkeletons';

export default function AdminGuestsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const crmBase = location.pathname.startsWith('/frontoffice') ? '/frontoffice/crm' : '/admin/crm';
  const [guests, setGuests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [vipFilter, setVipFilter] = useState('');
  const [corporateOnly, setCorporateOnly] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<any>(null);
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newGuest, setNewGuest] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    country: '',
    city: '',
    address: '',
  });

  const fetchGuests = async () => {
    try {
      setLoading(true);
      const res = await guestService.getAllGuests({
        search: searchQuery || undefined,
        vipLevel: vipFilter || undefined,
        isCorporate: corporateOnly ? true : undefined,
        limit: 50,
      });
      if (res.success) {
        setGuests(res.data.guests);
      }
    } catch (error) {
      toast.error('Couldn\'t load guests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchGuests, searchQuery ? 400 : 0);
    return () => clearTimeout(timer);
  }, [searchQuery, vipFilter, corporateOnly]);

  const handleCreateGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await guestService.createGuest({
        firstName: newGuest.firstName.trim(),
        lastName: newGuest.lastName.trim(),
        email: newGuest.email.trim(),
        phone: newGuest.phone.trim(),
        country: newGuest.country.trim() || undefined,
        city: newGuest.city.trim() || undefined,
        address: newGuest.address.trim() || undefined,
      });
      if (res.success) {
        toast.success('Guest created');
        setIsAddModalOpen(false);
        setNewGuest({ firstName: '', lastName: '', email: '', phone: '', country: '', city: '', address: '' });
        fetchGuests();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Couldn't create guest");
    } finally {
      setCreating(false);
    }
  };

  const [imgLoaded, setImgLoaded] = useState(false);

  return (
    <div className="space-y-12 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <h1 className="text-3xl font-black text-primary-dark tracking-tight">Guests</h1>
          <p className="mt-2 text-sm text-neutral-text-secondary">Guest profiles, VIP tiers, corporate accounts and stay history.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => navigate(crmBase)}
            className="h-14 px-6 bg-white border border-neutral-border/60 text-primary-dark rounded-2xl flex items-center gap-2.5 text-[11px] font-black uppercase tracking-widest hover:bg-neutral-light transition-all"
          >
            <UserCheck size={18} /> Guest CRM
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="h-14 px-8 bg-primary-dark text-white rounded-2xl flex items-center gap-3 text-[11px] font-black uppercase tracking-widest hover:bg-primary-green transition-all shadow-2xl shadow-primary-dark/10"
          >
             <Plus size={18} /> Add guest
          </button>
        </div>
      </div>

      {/* Analytics Overlays */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
         {[
           { label: 'Total Guests', value: guests.length.toString(), icon: Users, color: 'text-amber-600', bg: 'bg-amber-50' },
           { label: 'Guests over Rs. 50,000', value: guests.filter(g => Number(g.totalSpent) > 50000).length.toString(), icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
           { label: 'Countries', value: new Set(guests.map(g => g.country)).size.toString(), icon: Globe, color: 'text-blue-600', bg: 'bg-blue-50' }
         ].map((stat, i) => (
           <div key={i} className="p-8 bg-white border border-neutral-border/40 rounded-[40px] shadow-sm flex items-center justify-between group hover:border-primary-green/30 transition-all duration-500">
              <div className="flex flex-col gap-1">
                 <span className="text-[10px] font-black uppercase tracking-widest text-neutral-text-secondary">{stat.label}</span>
                 <span className="text-3xl font-black text-primary-dark group-hover:text-primary-green transition-colors">{stat.value}</span>
              </div>
              <div className={`h-14 w-14 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center transition-transform group-hover:scale-110`}>
                 <stat.icon size={28} />
              </div>
           </div>
         ))}
      </div>

      {/* Control Surface */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-neutral-text-secondary group-focus-within:text-primary-green transition-colors" size={20} />
          <input 
            placeholder="Search guests by name, email or phone" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-16 pr-6 h-16 bg-white border border-neutral-border/50 rounded-3xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-primary-green/5 focus:border-primary-green transition-all shadow-sm"
          />
        </div>
        <select
          value={vipFilter}
          onChange={(e) => setVipFilter(e.target.value)}
          className="h-16 px-6 bg-white border border-neutral-border/50 rounded-3xl text-xs font-black uppercase tracking-wider text-neutral-text-secondary focus:outline-none focus:border-primary-green shadow-sm"
        >
          <option value="">All VIP Tiers</option>
          <option value="silver">Silver VIP</option>
          <option value="gold">Gold VIP</option>
          <option value="platinum">Platinum VIP</option>
        </select>
        <button
          onClick={() => setCorporateOnly((v) => !v)}
          className={`h-16 px-8 rounded-3xl flex items-center gap-3 text-[11px] font-black uppercase tracking-widest transition-all shadow-sm border ${
            corporateOnly
              ? 'bg-[#14532D] text-white border-[#14532D]'
              : 'bg-white text-neutral-text-secondary border-neutral-border/50 hover:bg-neutral-light'
          }`}
        >
           <Building2 size={18} /> Corporate
        </button>
      </div>

      {/* Guest table */}
      <div className="bg-white rounded-[56px] border border-neutral-border/40 shadow-soft overflow-hidden">
        {loading ? (
          <AdminTableSkeleton rows={6} cols={6} bare />
        ) : guests.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-neutral-light/50">
                  <th className="px-10 py-8 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-text-secondary">Guest</th>
                  <th className="px-10 py-8 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-text-secondary">Verified</th>
                  <th className="px-10 py-8 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-text-secondary">Contact</th>
                  <th className="px-10 py-8 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-text-secondary">Stays</th>
                  <th className="px-10 py-8 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-text-secondary">Total Spent</th>
                  <th className="px-10 py-8"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-border/10">
                {guests.map((guest, i) => (
                  <motion.tr 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    key={guest.id} 
                    className="group hover:bg-neutral-light/30 transition-all cursor-pointer"
                  >
                    <td className="px-10 py-8">
                       <div className="flex items-center gap-5">
                          <div className="h-12 w-12 rounded-2xl bg-neutral-light text-primary-dark group-hover:bg-primary-green group-hover:text-white flex items-center justify-center font-black text-[13px] shadow-sm transition-all duration-300">
                             {guest.firstName?.[0]}{guest.lastName?.[0]}
                          </div>
                          <div className="flex flex-col">
                             <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[14px] font-black text-primary-dark">{guest.firstName} {guest.lastName}</span>
                                {guest.vipLevel && guest.vipLevel !== 'none' && (
                                   <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-amber-700">
                                      <Crown size={10} /> {guest.vipLevel}
                                   </span>
                                )}
                                {guest.isCorporate && (
                                   <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-blue-700">
                                      <Building2 size={10} /> {guest.corporateProfile?.companyName || 'Corporate'}
                                   </span>
                                )}
                             </div>
                             <span className="text-[10px] font-bold text-neutral-text-secondary uppercase tracking-widest mt-0.5">ID: {guest.idNumber || '#N/A'}</span>
                             {Array.isArray(guest.tags) && guest.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1.5">
                                   {guest.tags.slice(0, 3).map((t: any) => (
                                      <span key={t.id} className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-[#14532D]">
                                         #{t.tag}
                                      </span>
                                   ))}
                                </div>
                             )}
                          </div>
                       </div>
                    </td>
                    <td className="px-10 py-8">
                        {guest.idProofImage ? (
                           <div className="flex flex-col gap-1">
                              <span className="flex items-center gap-1.5 text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                                 <ShieldCheck size={12} strokeWidth={3} /> Verified
                              </span>
                              <button 
                                 onClick={() => { setSelectedGuest(guest); setIsDocModalOpen(true); }}
                                 className="flex items-center gap-1.5 text-[9px] font-black text-primary-gold uppercase tracking-widest hover:underline"
                              >
                                 <Eye size={10} /> View ID
                              </button>
                           </div>
                        ) : (
                           <span className="flex items-center gap-1.5 text-[10px] font-black text-amber-500 uppercase tracking-widest">
                              <ShieldAlert size={12} strokeWidth={3} /> Unverified
                           </span>
                        )}
                     </td>
                    <td className="px-10 py-8">
                       <div className="flex flex-col gap-2">
                          <span className="flex items-center gap-2 text-[11px] font-black text-primary-dark">
                             <Mail size={12} className="text-primary-gold" /> {guest.email}
                          </span>
                          <span className="flex items-center gap-2 text-[11px] font-bold text-neutral-text-secondary">
                             <Phone size={12} className="text-primary-green" /> {guest.phone}
                          </span>
                       </div>
                    </td>
                    <td className="px-10 py-8">
                       <div className="flex items-center gap-3">
                          <div className="flex flex-col">
                             <span className="text-[14px] font-black text-primary-dark flex items-center gap-1.5 leading-none">
                                {guest.totalBookings || 0} <Hotel size={12} className="text-neutral-text-secondary" />
                             </span>
                             <span className="text-[9px] font-black text-neutral-text-secondary uppercase tracking-[0.2em] mt-1.5">Stays</span>
                          </div>
                       </div>
                    </td>
                    <td className="px-10 py-8">
                       <div className="flex items-center gap-2 text-[14px] font-black text-emerald-600 tracking-tight">
                          <CreditCard size={14} />
                          Rs. {Number(guest.totalSpent || 0).toLocaleString()}
                       </div>
                    </td>
                    <td className="px-10 py-8 text-right">
                       <button
                          onClick={() => navigate(`${crmBase}?tab=guest360&guestId=${guest.id}`)}
                          title="Open Guest 360 CRM"
                          className="px-4 py-2 rounded-xl bg-neutral-light hover:bg-[#14532D] text-primary-dark hover:text-white text-[10px] font-black uppercase tracking-widest transition-all"
                       >
                          Guest 360
                       </button>
                    </td>
                </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-40 flex flex-col items-center justify-center gap-6 opacity-60">
             <div className="w-24 h-24 rounded-[40px] bg-neutral-light flex items-center justify-center text-neutral-border">
                <Users size={48} />
             </div>
             <div className="text-center">
                <p className="text-[11px] font-black uppercase tracking-[0.3em] text-neutral-text-secondary">No guests found</p>
                <p className="text-sm font-bold text-neutral-text-secondary/60 mt-2">Try a different search.</p>
             </div>
          </div>
        )}
      </div>

      <AnimatePresence>
         {isAddModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
               <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsAddModalOpen(false)}
                  className="absolute inset-0 bg-primary-dark/60 backdrop-blur-md"
               />
               <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: 16 }}
                  className="relative w-full max-w-lg bg-white rounded-[32px] shadow-2xl p-8"
               >
                  <div className="flex items-center justify-between mb-6">
                     <h3 className="text-xl font-black text-primary-dark">Add New Guest</h3>
                     <button onClick={() => setIsAddModalOpen(false)} className="p-2 rounded-xl hover:bg-neutral-light">
                        <X size={18} />
                     </button>
                  </div>
                  <form onSubmit={handleCreateGuest} className="space-y-4">
                     <div className="grid grid-cols-2 gap-4">
                        <input
                           required
                           placeholder="First name *"
                           value={newGuest.firstName}
                           onChange={(e) => setNewGuest({ ...newGuest, firstName: e.target.value })}
                           className="h-12 px-4 rounded-2xl border border-neutral-border/50 text-sm font-semibold"
                        />
                        <input
                           required
                           placeholder="Last name *"
                           value={newGuest.lastName}
                           onChange={(e) => setNewGuest({ ...newGuest, lastName: e.target.value })}
                           className="h-12 px-4 rounded-2xl border border-neutral-border/50 text-sm font-semibold"
                        />
                     </div>
                     <input
                        required
                        type="email"
                        placeholder="Email address *"
                        value={newGuest.email}
                        onChange={(e) => setNewGuest({ ...newGuest, email: e.target.value })}
                        className="w-full h-12 px-4 rounded-2xl border border-neutral-border/50 text-sm font-semibold"
                     />
                     <input
                        required
                        placeholder="Phone number *"
                        value={newGuest.phone}
                        onChange={(e) => setNewGuest({ ...newGuest, phone: e.target.value })}
                        className="w-full h-12 px-4 rounded-2xl border border-neutral-border/50 text-sm font-semibold"
                     />
                     <div className="grid grid-cols-2 gap-4">
                        <input
                           placeholder="City"
                           value={newGuest.city}
                           onChange={(e) => setNewGuest({ ...newGuest, city: e.target.value })}
                           className="h-12 px-4 rounded-2xl border border-neutral-border/50 text-sm font-semibold"
                        />
                        <input
                           placeholder="Country"
                           value={newGuest.country}
                           onChange={(e) => setNewGuest({ ...newGuest, country: e.target.value })}
                           className="h-12 px-4 rounded-2xl border border-neutral-border/50 text-sm font-semibold"
                        />
                     </div>
                     <input
                        placeholder="Address"
                        value={newGuest.address}
                        onChange={(e) => setNewGuest({ ...newGuest, address: e.target.value })}
                        className="w-full h-12 px-4 rounded-2xl border border-neutral-border/50 text-sm font-semibold"
                     />
                     <div className="flex justify-end gap-3 pt-2">
                        <button
                           type="button"
                           onClick={() => setIsAddModalOpen(false)}
                           className="h-12 px-6 rounded-2xl border border-neutral-border/60 text-xs font-black uppercase tracking-wider"
                        >
                           Cancel
                        </button>
                        <button
                           type="submit"
                           disabled={creating}
                           className="h-12 px-6 rounded-2xl bg-[#14532D] text-white text-xs font-black uppercase tracking-wider hover:bg-primary-green disabled:opacity-50"
                        >
                           {creating ? 'Creating...' : 'Create Guest'}
                        </button>
                     </div>
                  </form>
               </motion.div>
            </div>
         )}

         {isDocModalOpen && selectedGuest && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
               <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsDocModalOpen(false)}
                  className="absolute inset-0 bg-primary-dark/60 backdrop-blur-md" 
               />
               <motion.div 
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden flex flex-col"
               >
                  <div className="p-8 border-b border-neutral-border/20 flex items-center justify-between bg-neutral-light/30">
                     <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                           <ShieldCheck size={20} strokeWidth={3} />
                        </div>
                        <div>
                           <h3 className="text-lg font-black text-primary-dark tracking-tight uppercase">ID Verification</h3>
                           <p className="text-[10px] font-bold text-neutral-text-secondary uppercase tracking-widest">{selectedGuest.firstName} {selectedGuest.lastName} • {selectedGuest.idType?.replace('_', ' ')}: {selectedGuest.idNumber}</p>
                        </div>
                     </div>
                     <button 
                        onClick={() => setIsDocModalOpen(false)}
                        title="Close"
                        className="h-10 w-10 rounded-xl bg-white border border-neutral-border/40 flex items-center justify-center text-neutral-text-secondary hover:text-red-500 transition-colors shadow-sm"
                     >
                        <X size={18} strokeWidth={3} />
                     </button>
                  </div>
                  <div className="p-10 flex items-center justify-center bg-white min-h-[400px]">
                     <img 
                        src={`/api/guests/${selectedGuest.id}/document`} 
                        alt="Guest ID Proof" 
                        onLoad={() => setImgLoaded(true)}
                        onError={(e) => {
                           e.currentTarget.src = 'https://placehold.co/600x400?text=Decryption+Failed+or+Unauthorized';
                        }}
                        className={`max-h-[500px] w-auto rounded-2xl shadow-xl border border-neutral-border/20 transition-opacity duration-1000 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`} 
                     />
                  </div>
                  <div className="p-8 bg-neutral-light/20 border-t border-neutral-border/10 flex justify-between items-center">
                     <p className="text-[10px] font-bold text-neutral-text-secondary uppercase tracking-widest max-w-[300px]">
                        This document is stored securely and only shown here.
                     </p>
                     <button 
                        onClick={() => setIsDocModalOpen(false)}
                        className="px-8 h-12 bg-primary-dark text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#14532D] transition-all shadow-lg"
                     >
                        Close
                     </button>
                  </div>
               </motion.div>
            </div>
         )}
      </AnimatePresence>
    </div>
  );
}
