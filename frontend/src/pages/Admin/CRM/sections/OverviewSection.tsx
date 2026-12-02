import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  Users,
  Crown,
  Building2,
  MailCheck,
  Send,
  Star,
  Cake,
  Heart,
  MessageSquare,
} from 'lucide-react';
import { crmService } from '../../../../services/crmService';
import type { CrmOverview } from '../../../../services/crmService';
import { StatCard, Panel, Pill, VipBadge, EmptyState, Th, Td, fmtDate, fmtDateTime } from '../components';

const statusTone: Record<string, 'green' | 'gold' | 'rose' | 'slate'> = {
  sent: 'green',
  queued: 'gold',
  failed: 'rose',
  skipped: 'slate',
};

export default function OverviewSection({ onOpenGuest }: { onOpenGuest: (guestId: number) => void }) {
  const [data, setData] = useState<CrmOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await crmService.getOverview();
        if (res.success) setData(res.data);
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Couldn't load CRM overview");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-36 rounded-[32px] bg-white border border-neutral-border/40 animate-pulse" />
        ))}
      </div>
    );
  }

  if (!data) return null;
  const { kpis, upcomingMilestones, recentCommunications } = data;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          label="Total Guests"
          value={kpis.totalGuests.toLocaleString()}
          hint={`${kpis.vipGuests} VIP · ${kpis.corporateGuests} Corporate`}
          icon={Users}
          tone="green"
          delay={0}
        />
        <StatCard
          label="VIP & Corporate"
          value={`${kpis.vipGuests} VIP`}
          hint={`${kpis.corporateProfiles} active corporate accounts`}
          icon={Crown}
          tone="gold"
          delay={0.04}
        />
        <StatCard
          label="Marketing Consent"
          value={`${kpis.marketingOptInCount} Email`}
          hint={`${kpis.whatsappOptInCount} WhatsApp opted-in`}
          icon={MailCheck}
          tone="blue"
          delay={0.08}
        />
        <StatCard
          label="Messages Delivered"
          value={kpis.sentMessagesCount.toLocaleString()}
          hint={`${kpis.activeCampaigns} active/scheduled campaigns`}
          icon={Send}
          tone="green"
          delay={0.12}
        />
        <StatCard
          label="Guest Rating"
          value={kpis.averageReviewRating ? `${kpis.averageReviewRating} / 5` : '—'}
          hint={`${kpis.completedReviewRequests} completed · ${kpis.pendingReviewRequests} pending`}
          icon={Star}
          tone="gold"
          delay={0.16}
        />
        <StatCard
          label="Corporate Accounts"
          value={kpis.corporateProfiles.toString()}
          hint={`${kpis.corporateGuests} linked corporate guests`}
          icon={Building2}
          tone="slate"
          delay={0.2}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Panel>
          <div className="px-6 py-5 border-b border-neutral-border/30 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-[#111827]">
                Upcoming Milestones (Next 30 Days)
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">Birthdays and anniversaries for personal outreach</p>
            </div>
          </div>
          {upcomingMilestones.length === 0 ? (
            <EmptyState icon={Cake} label="No upcoming milestones" />
          ) : (
            <div className="divide-y divide-neutral-border/20">
              {upcomingMilestones.map((m, idx) => (
                <div
                  key={`${m.guestId}-${m.type}-${idx}`}
                  onClick={() => onOpenGuest(m.guestId)}
                  className="px-6 py-4 flex items-center justify-between hover:bg-neutral-light/40 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                        m.type === 'birthday' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
                      }`}
                    >
                      {m.type === 'birthday' ? <Cake size={18} /> : <Heart size={18} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-[#111827]">{m.guestName}</span>
                        <VipBadge level={m.vipLevel} />
                      </div>
                      <p className="text-xs text-gray-400">{m.email}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Pill tone={m.type === 'birthday' ? 'gold' : 'rose'}>{m.type}</Pill>
                    <p className="text-[11px] font-semibold text-gray-400 mt-1">{fmtDate(m.date)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel>
          <div className="px-6 py-5 border-b border-neutral-border/30">
            <h3 className="text-sm font-black uppercase tracking-wider text-[#111827]">
              Recent Communications
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">Latest emails, WhatsApp messages & journey sends</p>
          </div>
          {recentCommunications.length === 0 ? (
            <EmptyState icon={MessageSquare} label="No communications logged yet" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-neutral-light/40">
                  <tr>
                    <Th>Guest</Th>
                    <Th>Channel</Th>
                    <Th>Status</Th>
                    <Th right>Sent</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-border/20">
                  {recentCommunications.map((log) => (
                    <tr
                      key={log.id}
                      onClick={() => log.guestId && onOpenGuest(log.guestId)}
                      className="hover:bg-neutral-light/30 cursor-pointer"
                    >
                      <Td>
                        <div className="font-bold">
                          {log.guest ? `${log.guest.firstName} ${log.guest.lastName}` : 'System'}
                        </div>
                        <div className="text-[11px] text-gray-400 truncate max-w-[180px]">
                          {log.subject || log.journeyStage || log.category || 'Message'}
                        </div>
                      </Td>
                      <Td>
                        <Pill tone="blue">{log.channel}</Pill>
                      </Td>
                      <Td>
                        <Pill tone={statusTone[log.status] ?? 'slate'}>{log.status}</Pill>
                      </Td>
                      <Td right>
                        <span className="text-[11px] text-gray-400">{fmtDateTime(log.sentAt)}</span>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
