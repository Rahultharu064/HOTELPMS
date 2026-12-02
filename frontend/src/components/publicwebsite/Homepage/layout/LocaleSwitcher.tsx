import { Globe, Coins, ChevronDown } from 'lucide-react';
import { useCurrency } from '../../../../context/CurrencyContext';
import { useLanguage } from '../../../../context/LanguageContext';
import type { CurrencyCode } from '../../../../utils/currency';
import type { LanguageCode } from '../../../../i18n/translations';

interface LocaleSwitcherProps {
  /** Visual variant — "light" for dark backgrounds, "dark" for light backgrounds. */
  variant?: 'light' | 'dark';
  className?: string;
}

const LocaleSwitcher = ({ variant = 'light', className = '' }: LocaleSwitcherProps) => {
  const { currency, setCurrency, currencies } = useCurrency();
  const { language, setLanguage, languages } = useLanguage();

  const textColor = variant === 'light' ? 'text-white/85 hover:text-white' : 'text-neutral-text-secondary hover:text-primary-dark';
  const iconColor = variant === 'light' ? 'text-primary-gold' : 'text-primary-green';

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <label className={`group flex items-center gap-1.5 text-xs font-medium ${textColor}`}>
        <Coins size={13} className={iconColor} />
        <span className="sr-only">Currency</span>
        <div className="relative flex items-center">
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className={`cursor-pointer appearance-none bg-transparent pr-4 text-xs font-semibold outline-none ${variant === 'light' ? 'text-white/90' : 'text-primary-dark'}`}
            aria-label="Select currency"
          >
            {currencies.map((c) => (
              <option key={c.code} value={c.code} className="text-neutral-text">
                {c.code}
              </option>
            ))}
          </select>
          <ChevronDown size={11} className="pointer-events-none absolute right-0 opacity-70" />
        </div>
      </label>

      <label className={`group flex items-center gap-1.5 text-xs font-medium ${textColor}`}>
        <Globe size={13} className={iconColor} />
        <span className="sr-only">Language</span>
        <div className="relative flex items-center">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            className={`cursor-pointer appearance-none bg-transparent pr-4 text-xs font-semibold outline-none ${variant === 'light' ? 'text-white/90' : 'text-primary-dark'}`}
            aria-label="Select language"
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code} className="text-neutral-text">
                {l.nativeLabel}
              </option>
            ))}
          </select>
          <ChevronDown size={11} className="pointer-events-none absolute right-0 opacity-70" />
        </div>
      </label>
    </div>
  );
};

export default LocaleSwitcher;
