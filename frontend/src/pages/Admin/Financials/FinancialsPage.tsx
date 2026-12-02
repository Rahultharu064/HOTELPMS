import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  LayoutDashboard,
  BookOpen,
  GitCompareArrows,
  Undo2,
  PiggyBank,
  FileText,
  Receipt,
  Percent,
  Wallet,
  CalendarCheck,
  Download,
  ChevronDown,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { financialService } from '../../../services/financialService';
import type { DateRange, ExportType } from '../../../services/financialService';
import { monthStartInput, todayInput } from './utils';
import OverviewSection from './sections/OverviewSection';
import LedgerSection from './sections/LedgerSection';
import ReconciliationSection from './sections/ReconciliationSection';
import RefundsSection from './sections/RefundsSection';
import DepositsSection from './sections/DepositsSection';
import InvoicesSection from './sections/InvoicesSection';
import ExpensesSection from './sections/ExpensesSection';
import TaxRatesSection from './sections/TaxRatesSection';
import CashDrawerSection from './sections/CashDrawerSection';
import DailyCloseSection from './sections/DailyCloseSection';

type TabKey =
  | 'overview'
  | 'ledger'
  | 'reconciliation'
  | 'refunds'
  | 'deposits'
  | 'invoices'
  | 'expenses'
  | 'tax'
  | 'cash'
  | 'closing';

const TABS: Array<{ key: TabKey; label: string; icon: LucideIcon; usesRange?: boolean }> = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard, usesRange: true },
  { key: 'ledger', label: 'Ledger', icon: BookOpen, usesRange: true },
  { key: 'reconciliation', label: 'Reconciliation', icon: GitCompareArrows, usesRange: true },
  { key: 'refunds', label: 'Refunds', icon: Undo2, usesRange: true },
  { key: 'deposits', label: 'Deposits', icon: PiggyBank },
  { key: 'invoices', label: 'Invoices', icon: FileText },
  { key: 'expenses', label: 'Expenses', icon: Receipt, usesRange: true },
  { key: 'tax', label: 'Tax rules', icon: Percent },
  { key: 'cash', label: 'Cash drawer', icon: Wallet },
  { key: 'closing', label: 'Daily close', icon: CalendarCheck },
];

const EXPORTS: Array<{ type: ExportType; label: string }> = [
  { type: 'payments', label: 'Payments' },
  { type: 'refunds', label: 'Refunds' },
  { type: 'expenses', label: 'Expenses' },
  { type: 'invoices', label: 'Invoices' },
  { type: 'ledger', label: 'Ledger (journal)' },
];

export default function FinancialsPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [range, setRange] = useState<DateRange>({ startDate: monthStartInput(), endDate: todayInput() });
  const [exportOpen, setExportOpen] = useState(false);
  const [exporting, setExporting] = useState<ExportType | null>(null);

  const activeMeta = TABS.find((t) => t.key === activeTab);

  const handleExport = async (type: ExportType) => {
    setExporting(type);
    setExportOpen(false);
    try {
      await financialService.downloadReport(type, range);
      toast.success('Export downloaded');
    } catch (error: any) {
      toast.error(error?.message || "Couldn't export report");
    } finally {
      setExporting(null);
    }
  };

  const renderSection = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewSection range={range} />;
      case 'ledger':
        return <LedgerSection range={range} />;
      case 'reconciliation':
        return <ReconciliationSection range={range} />;
      case 'refunds':
        return <RefundsSection range={range} />;
      case 'deposits':
        return <DepositsSection />;
      case 'invoices':
        return <InvoicesSection />;
      case 'expenses':
        return <ExpensesSection range={range} />;
      case 'tax':
        return <TaxRatesSection />;
      case 'cash':
        return <CashDrawerSection />;
      case 'closing':
        return <DailyCloseSection />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-10 pb-20">
      {/* Header */}
      <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="flex items-center gap-4 text-3xl font-black uppercase tracking-tight text-[#111827]">
            <div className="h-8 w-2 rounded-full bg-[#14532D]" />
            Financials
          </h1>
          <p className="mt-2 ml-6 text-[11px] font-black uppercase tracking-[0.2em] text-neutral-text-secondary">
            Ledger, reconciliation, invoices and daily cash in one place
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex items-end gap-3">
            <div className="space-y-1">
              <label className="ml-2 text-[9px] font-black uppercase tracking-widest text-gray-400">From</label>
              <input
                type="date"
                value={range.startDate}
                onChange={(e) => setRange((r) => ({ ...r, startDate: e.target.value }))}
                className="h-12 rounded-2xl border border-neutral-border/50 bg-white px-4 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#14532D]/20"
              />
            </div>
            <div className="space-y-1">
              <label className="ml-2 text-[9px] font-black uppercase tracking-widest text-gray-400">To</label>
              <input
                type="date"
                value={range.endDate}
                onChange={(e) => setRange((r) => ({ ...r, endDate: e.target.value }))}
                className="h-12 rounded-2xl border border-neutral-border/50 bg-white px-4 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#14532D]/20"
              />
            </div>
          </div>

          {/* Export dropdown */}
          <div className="relative">
            <button
              onClick={() => setExportOpen((o) => !o)}
              disabled={!!exporting}
              className="flex h-12 items-center gap-2 rounded-2xl bg-[#14532D] px-5 text-[10px] font-black uppercase tracking-widest text-white transition-all hover:bg-[#111827] disabled:opacity-60"
            >
              <Download size={15} strokeWidth={2.5} />
              {exporting ? 'Exporting…' : 'Export CSV'}
              <ChevronDown size={14} className={`transition-transform ${exportOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {exportOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setExportOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="absolute right-0 z-20 mt-2 w-52 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl"
                  >
                    {EXPORTS.map((item) => (
                      <button
                        key={item.type}
                        onClick={() => handleExport(item.type)}
                        className="flex w-full items-center px-5 py-3 text-left text-[11px] font-black uppercase tracking-widest text-gray-500 transition-colors hover:bg-neutral-light/70 hover:text-[#111827]"
                      >
                        {item.label}
                      </button>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const isActive = tab.key === activeTab;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all ${
                isActive
                  ? 'bg-[#14532D] text-white shadow-lg shadow-[#14532D]/20'
                  : 'bg-white text-gray-400 hover:text-[#111827]'
              }`}
            >
              <tab.icon size={14} strokeWidth={2.5} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Range hint */}
      {activeMeta?.usesRange && (
        <p className="-mt-4 ml-2 text-[10px] font-black uppercase tracking-widest text-gray-300">
          Showing {range.startDate} → {range.endDate}
        </p>
      )}

      {/* Section body */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] as const }}
        >
          {renderSection()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
