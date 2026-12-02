// Multi-currency support.
// All prices across the application are stored and computed in NPR (base currency).
// Display conversion uses these static reference rates. Override at build time via
// VITE_RATE_USD / VITE_RATE_EUR (value = how many NPR per 1 unit of the currency).

export type CurrencyCode = 'NPR' | 'USD' | 'EUR';

export interface CurrencyMeta {
  code: CurrencyCode;
  label: string;
  symbol: string;
  /** How many NPR equal 1 unit of this currency. */
  nprPerUnit: number;
  /** Locale used for digit grouping. */
  locale: string;
}

const envNum = (value: unknown, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  NPR: { code: 'NPR', label: 'Nepali Rupee', symbol: 'Rs.', nprPerUnit: 1, locale: 'en-IN' },
  USD: {
    code: 'USD',
    label: 'US Dollar',
    symbol: '$',
    nprPerUnit: envNum(import.meta.env.VITE_RATE_USD, 133),
    locale: 'en-US',
  },
  EUR: {
    code: 'EUR',
    label: 'Euro',
    symbol: '€',
    nprPerUnit: envNum(import.meta.env.VITE_RATE_EUR, 145),
    locale: 'de-DE',
  },
};

export const SUPPORTED_CURRENCIES: CurrencyMeta[] = Object.values(CURRENCIES);

export const DEFAULT_CURRENCY: CurrencyCode = 'NPR';

export const isCurrencyCode = (value: unknown): value is CurrencyCode =>
  typeof value === 'string' && value in CURRENCIES;

/** Convert an amount stored in NPR to the given currency. */
export const convertFromNPR = (amountNPR: number | string, currency: CurrencyCode): number => {
  const value = Number(amountNPR);
  if (!Number.isFinite(value)) return 0;
  return value / CURRENCIES[currency].nprPerUnit;
};

/** Format an NPR amount into the target currency, e.g. "Rs. 3,000" or "$22.56". */
export const formatMoney = (amountNPR: number | string, currency: CurrencyCode): string => {
  const meta = CURRENCIES[currency];
  const converted = convertFromNPR(amountNPR, currency);
  const isBase = currency === 'NPR';
  const formatted = new Intl.NumberFormat(meta.locale, {
    minimumFractionDigits: isBase ? 0 : 2,
    maximumFractionDigits: isBase ? 0 : 2,
  }).format(converted);
  return isBase ? `${meta.symbol} ${formatted}` : `${meta.symbol}${formatted}`;
};
