import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { MessageSquare, Star, Copy, Send } from 'lucide-react';
import { crmService } from '../../../../services/crmService';
import type {
  CommChannel,
  CommunicationLog,
  ReviewRequest,
} from '../../../../services/crmService';
import { Panel, Pill, Th, Td, EmptyState, fmtDateTime } from '../components';

const commTone: Record<string, 'green' | 'gold' | 'rose' | 'slate'> = {
  sent: 'green',
  queued: 'gold',
  failed: 'rose',
  skipped: 'slate',
};

const reviewTone: Record<string, 'green' | 'gold' | 'blue' | 'slate'> = {
  completed: 'green',
  clicked: 'blue',
  sent: 'gold',
  expired: 'slate',
};

export default function CommunicationsSection({ onOpenGuest }: { onOpenGuest: (guestId: number) => void }) {
  const [logs, setLogs] = useState<CommunicationLog[]>([]);
  const [reviews, setReviews] = useState<ReviewRequest[]>([]);
  const [channelFilter, setChannelFilter] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [cRes, rRes] = await Promise.all([
        crmService.listCommunications({
          channel: (channelFilter || undefined) as CommChannel | undefined,
          limit: 50,
        }),
        crmService.listReviewRequests({ limit: 50 }),
      ]);
      if (cRes.success) setLogs(cRes.data.logs);
      if (rRes.success) setReviews(rRes.data.requests);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't load communications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [channelFilter]);

  const copyReviewLink = (token: string) => {
    const url = `${window.location.origin}/review-request/${token}`;
    navigator.clipboard.writeText(url);
    toast.success('Review link copied to clipboard');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-[#111827]">
            Communication Logs & Review Requests
          </h3>
          <p className="text-xs text-gray-400">Audit trail of all guest messages and post-stay review invitations</p>
        </div>
        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          className="h-11 rounded-2xl border border-neutral-border/50 bg-white px-4 text-xs font-bold"
        >
          <option value="">All Channels</option>
          <option value="email">Email</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="sms">SMS</option>
        </select>
      </div>

      {/* Communication Log Table */}
      <Panel>
        <div className="px-6 py-4 border-b border-neutral-border/30 flex items-center gap-2">
          <Send size={15} className="text-primary-green" />
          <h4 className="text-xs font-black uppercase tracking-wider text-[#111827]">Message History</h4>
        </div>
        {loading ? (
          <div className="p-10 text-center text-xs font-bold text-gray-400">Loading logs...</div>
        ) : logs.length === 0 ? (
          <EmptyState icon={MessageSquare} label="No messages logged yet" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-light/40">
                <tr>
                  <Th>Guest</Th>
                  <Th>Channel</Th>
                  <Th>Subject / Stage</Th>
                  <Th>Status</Th>
                  <Th>Details</Th>
                  <Th right>Sent At</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-border/20">
                {logs.map((l) => (
                  <tr
                    key={l.id}
                    onClick={() => l.guestId && onOpenGuest(l.guestId)}
                    className="hover:bg-neutral-light/30 cursor-pointer"
                  >
                    <Td>
                      {l.guest ? `${l.guest.firstName} ${l.guest.lastName}` : '—'}
                    </Td>
                    <Td>
                      <Pill tone="blue">{l.channel}</Pill>
                    </Td>
                    <Td>
                      <div className="max-w-xs truncate">
                        {l.subject || l.journeyStage || l.campaign?.name || l.category || 'Message'}
                      </div>
                    </Td>
                    <Td>
                      <Pill tone={commTone[l.status] ?? 'slate'}>{l.status}</Pill>
                    </Td>
                    <Td>
                      <span className="text-xs text-gray-500">{l.errorMessage || l.sentBy || '—'}</span>
                    </Td>
                    <Td right>
                      <span className="text-xs text-gray-400">{fmtDateTime(l.sentAt)}</span>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {/* Review Requests Table */}
      <Panel>
        <div className="px-6 py-4 border-b border-neutral-border/30 flex items-center gap-2">
          <Star size={15} className="text-amber-500" />
          <h4 className="text-xs font-black uppercase tracking-wider text-[#111827]">
            Post-Stay Review Requests
          </h4>
        </div>
        {reviews.length === 0 ? (
          <EmptyState icon={Star} label="No review requests sent yet" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-light/40">
                <tr>
                  <Th>Guest</Th>
                  <Th>Channel</Th>
                  <Th>Status</Th>
                  <Th>Rating</Th>
                  <Th>Sent At</Th>
                  <Th right>Link</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-border/20">
                {reviews.map((r) => (
                  <tr key={r.id} className="hover:bg-neutral-light/20">
                    <Td>
                      <button
                        onClick={() => onOpenGuest(r.guestId)}
                        className="font-black hover:text-primary-green text-left"
                      >
                        {r.guest ? `${r.guest.firstName} ${r.guest.lastName}` : `Guest #${r.guestId}`}
                      </button>
                    </Td>
                    <Td>
                      <Pill tone="blue">{r.channel}</Pill>
                    </Td>
                    <Td>
                      <Pill tone={reviewTone[r.status] ?? 'slate'}>{r.status}</Pill>
                    </Td>
                    <Td>{r.rating ? `${r.rating} / 5 ★` : '—'}</Td>
                    <Td>
                      <span className="text-xs text-gray-400">{fmtDateTime(r.sentAt)}</span>
                    </Td>
                    <Td right>
                      <button
                        onClick={() => copyReviewLink(r.token)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-light hover:bg-emerald-50 text-xs font-bold text-[#111827]"
                      >
                        <Copy size={12} /> Copy Link
                      </button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
