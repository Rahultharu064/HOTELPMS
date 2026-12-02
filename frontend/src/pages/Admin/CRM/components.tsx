import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import type { VipLevel } from '../../../services/crmService';

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, delay, ease: [0.22, 1, 0.36, 1] as const },
});

type Tone = 'green' | 'gold' | 'rose' | 'slate' | 'blue';

const toneStyles: Record<Tone, { bg: string; text: string }> = {
  green: { bg: 'bg-emerald-50', text: 'text-emerald-600' },
  gold: { bg: 'bg-amber-50', text: 'text-amber-600' },
  rose: { bg: 'bg-rose-50', text: 'text-rose-600' },
  slate: { bg: 'bg-slate-100', text: 'text-slate-600' },
  blue: { bg: 'bg-blue-50', text: 'text-blue-600' },
};

export const StatCard = ({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'green',
  delay = 0,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone?: Tone;
  delay?: number;
}) => {
  const style = toneStyles[tone];
  return (
    <motion.div
      {...fadeUp(delay)}
      className="rounded-[32px] border border-neutral-border/40 bg-white p-6 shadow-sm"
    >
      <div className="flex items-start justify-between gap-4">
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${style.bg} ${style.text}`}>
          <Icon size={20} strokeWidth={2.2} />
        </div>
      </div>
      <p className="mt-5 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">{label}</p>
      <p className="mt-1 text-2xl font-black tracking-tight text-[#111827]">{value}</p>
      {hint && <p className="mt-1 text-[11px] font-semibold text-gray-400">{hint}</p>}
    </motion.div>
  );
};

const pillTones: Record<string, string> = {
  green: 'bg-emerald-50 text-emerald-600',
  gold: 'bg-amber-50 text-amber-600',
  rose: 'bg-rose-50 text-rose-600',
  slate: 'bg-gray-100 text-gray-500',
  blue: 'bg-blue-50 text-blue-600',
};

export const Pill = ({ tone = 'slate', children }: { tone?: keyof typeof pillTones; children: ReactNode }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[9px] font-black uppercase tracking-widest ${pillTones[tone]}`}
  >
    {children}
  </span>
);

export const VipBadge = ({ level }: { level?: VipLevel | string | null }) => {
  if (!level || level === 'none') return null;
  const toneMap: Record<string, keyof typeof pillTones> = {
    silver: 'slate',
    gold: 'gold',
    platinum: 'blue',
  };
  return <Pill tone={toneMap[level] ?? 'gold'}>{level} VIP</Pill>;
};

export const EmptyState = ({ icon: Icon, label }: { icon: LucideIcon; label: string }) => (
  <div className="flex flex-col items-center justify-center gap-5 py-20 opacity-40">
    <Icon size={48} strokeWidth={1.2} />
    <p className="text-[11px] font-black uppercase tracking-[0.25em]">{label}</p>
  </div>
);

export const Th = ({ children, right = false }: { children: ReactNode; right?: boolean }) => (
  <th
    className={`px-6 py-4 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400 ${
      right ? 'text-right' : 'text-left'
    }`}
  >
    {children}
  </th>
);

export const Td = ({ children, right = false }: { children: ReactNode; right?: boolean }) => (
  <td className={`px-6 py-4 text-[13px] font-bold text-[#111827] ${right ? 'text-right' : 'text-left'}`}>
    {children}
  </td>
);

export const Panel = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`overflow-hidden rounded-[32px] border border-neutral-border/40 bg-white shadow-sm ${className}`}>
    {children}
  </div>
);

export const fmtDate = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString() : '—';

export const fmtDateTime = (value?: string | null) =>
  value ? new Date(value).toLocaleString() : '—';

export const fmtMoney = (value: number | string | null | undefined) =>
  `Rs. ${Number(value ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
