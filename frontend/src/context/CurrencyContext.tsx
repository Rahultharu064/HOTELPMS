import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_CURRENCY,
  SUPPORTED_CURRENCIES,
  convertFromNPR,
  formatMoney,
  isCurrencyCode,
  type CurrencyCode,
  type CurrencyMeta,
} from '../utils/currency';

const STORAGE_KEY = 'hotel_currency';

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  /** Convert + format an NPR amount for display in the active currency. */
  format: (amountNPR: number | string) => string;
  /** Raw converted numeric value in the active currency. */
  convert: (amountNPR: number | string) => number;
  currencies: CurrencyMeta[];
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

const readStoredCurrency = (): CurrencyCode => {
  if (typeof window === 'undefined') return DEFAULT_CURRENCY;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return isCurrencyCode(stored) ? stored : DEFAULT_CURRENCY;
};

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const [currency, setCurrencyState] = useState<CurrencyCode>(readStoredCurrency);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, currency);
    document.documentElement.setAttribute('data-currency', currency);
  }, [currency]);

  const setCurrency = useCallback((code: CurrencyCode) => {
    if (isCurrencyCode(code)) setCurrencyState(code);
  }, []);

  const format = useCallback((amountNPR: number | string) => formatMoney(amountNPR, currency), [currency]);

  const value = useMemo<CurrencyContextValue>(
    () => ({
      currency,
      setCurrency,
      format,
      convert: (amountNPR: number | string) => convertFromNPR(amountNPR, currency),
      currencies: SUPPORTED_CURRENCIES,
    }),
    [currency, setCurrency, format]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCurrency = (): CurrencyContextValue => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return ctx;
};
