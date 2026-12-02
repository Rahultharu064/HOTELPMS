import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  UserCheck,
  Building2,
  Filter,
  Megaphone,
  Workflow,
  MessageSquare,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import OverviewSection from './sections/OverviewSection';
import Guest360Section from './sections/Guest360Section';
import CorporateSection from './sections/CorporateSection';
import SegmentsSection from './sections/SegmentsSection';
import CampaignsSection from './sections/CampaignsSection';
import JourneySection from './sections/JourneySection';
import CommunicationsSection from './sections/CommunicationsSection';

type TabKey =
  | 'overview'
  | 'guest360'
  | 'corporate'
  | 'segments'
  | 'campaigns'
  | 'journey'
  | 'communications';

const TABS: Array<{ key: TabKey; label: string; icon: LucideIcon }> = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'guest360', label: 'Guest 360', icon: UserCheck },
  { key: 'corporate', label: 'Corporate', icon: Building2 },
  { key: 'segments', label: 'Segments', icon: Filter },
  { key: 'campaigns', label: 'Campaigns', icon: Megaphone },
  { key: 'journey', label: 'Guest Journey', icon: Workflow },
  { key: 'communications', label: 'Logs & Reviews', icon: MessageSquare },
];

export default function GuestCrmPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as TabKey) || 'overview';
  const initialGuestId = searchParams.get('guestId') ? Number(searchParams.get('guestId')) : null;

  const [activeTab, setActiveTab] = useState<TabKey>(
    TABS.some((t) => t.key === initialTab) ? initialTab : 'overview'
  );
  const [selectedGuestId, setSelectedGuestId] = useState<number | null>(initialGuestId);

  useEffect(() => {
    const t = searchParams.get('tab') as TabKey | null;
    const g = searchParams.get('guestId');
    if (t && TABS.some((tab) => tab.key === t)) {
      setActiveTab(t);
    }
    if (g) {
      setSelectedGuestId(Number(g));
    }
  }, [searchParams]);

  const openGuest360 = (guestId: number) => {
    setSelectedGuestId(guestId);
    setActiveTab('guest360');
    setSearchParams({ tab: 'guest360', guestId: String(guestId) });
  };

  const handleTabChange = (tab: TabKey) => {
    setActiveTab(tab);
    if (tab === 'guest360' && selectedGuestId) {
      setSearchParams({ tab, guestId: String(selectedGuestId) });
    } else {
      setSearchParams({ tab });
    }
  };

  const renderSection = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewSection onOpenGuest={openGuest360} />;
      case 'guest360':
        return (
          <Guest360Section
            selectedGuestId={selectedGuestId}
            onSelectGuest={(id) => openGuest360(id)}
          />
        );
      case 'corporate':
        return <CorporateSection />;
      case 'segments':
        return <SegmentsSection onOpenGuest={openGuest360} />;
      case 'campaigns':
        return <CampaignsSection />;
      case 'journey':
        return <JourneySection />;
      case 'communications':
        return <CommunicationsSection onOpenGuest={openGuest360} />;
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-primary-dark">Guest CRM & Marketing</h1>
        <p className="mt-1.5 text-sm text-neutral-text-secondary">
          VIP tiers, corporate accounts, guest preferences, dynamic segments, campaigns and automated stay journeys.
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 rounded-3xl border border-neutral-border/40 bg-white p-2 shadow-sm">
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key)}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black uppercase tracking-wider transition-all ${
                active
                  ? 'bg-[#14532D] text-white shadow-sm'
                  : 'text-gray-500 hover:bg-neutral-light hover:text-[#111827]'
              }`}
            >
              <Icon size={15} />
              {tab.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {renderSection()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
