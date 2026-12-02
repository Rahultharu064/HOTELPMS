import type { Money } from '../../../services/financialService';

/** Formats a Prisma money value (string or number) as Nepali rupees. */
export const money = (value: Money | null | undefined): string => {
  const amount = Number(value ?? 0);
  return `Rs. ${amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

export const num = (value: Money | null | undefined): number => Number(value ?? 0);

export const dateLabel = (value?: string | null): string =>
  value ? new Date(value).toLocaleDateString() : '—';

export const dateTimeLabel = (value?: string | null): string =>
  value ? new Date(value).toLocaleString() : '—';

/** yyyy-mm-dd for a date input, defaulting to today. */
export const todayInput = (): string => new Date().toISOString().slice(0, 10);

export const monthStartInput = (): string => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
};

export const CATEGORY_LABELS: Record<string, string> = {
  salaries: 'Salaries',
  utilities: 'Utilities',
  supplies: 'Supplies',
  maintenance: 'Maintenance',
  marketing: 'Marketing',
  food_beverage: 'Food & Beverage',
  rent: 'Rent',
  transportation: 'Transportation',
  miscellaneous: 'Miscellaneous',
};

export const titleCase = (value?: string | null): string =>
  value ? value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : '—';
