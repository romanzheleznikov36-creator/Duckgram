import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import {
  ALL_COUNTRIES,
  filterCountries,
  findCountryByDialDigits,
  type CountryDialItem,
} from '../data/countries';

interface CountryPhoneFieldProps {
  country: CountryDialItem;
  dialDigits: string;
  localNumber: string;
  onChangeCountry: (country: CountryDialItem) => void;
  onChangeDialDigits: (digits: string) => void;
  onChangeLocalNumber: (value: string) => void;
  showLabels?: boolean;
  compact?: boolean;
}

export function CountryPhoneField({
  country,
  dialDigits,
  localNumber,
  onChangeCountry,
  onChangeDialDigits,
  onChangeLocalNumber,
  showLabels = true,
  compact = false,
}: CountryPhoneFieldProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => filterCountries(query), [query]);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => searchInputRef.current?.focus(), 20);
    const onOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const handleDialInput = (raw: string) => {
    const clean = raw.replace(/\D/g, '').slice(0, 4);
    onChangeDialDigits(clean);
    const match = ALL_COUNTRIES.find((c) => c.dialCode.slice(1) === clean);
    if (match) {
      onChangeCountry(match);
    } else {
      const prefix = findCountryByDialDigits(clean);
      if (prefix && clean.length >= prefix.dialCode.length - 1) {
        onChangeCountry(prefix);
      }
    }
  };

  const handleLocalInput = (raw: string) => {
    // Support pasting full international number like +49 151 23456789
    if (raw.trim().startsWith('+')) {
      const allDigits = raw.replace(/\D/g, '');
      const matched = findCountryByDialDigits(allDigits);
      if (matched) {
        const codeDigits = matched.dialCode.slice(1);
        onChangeCountry(matched);
        onChangeDialDigits(codeDigits);
        onChangeLocalNumber(allDigits.slice(codeDigits.length).slice(0, 15));
        return;
      }
    }
    const sanitized = raw.replace(/[^\d\s-]/g, '').slice(0, 18);
    onChangeLocalNumber(sanitized);
  };

  const inputHeight = compact ? 'h-10' : 'h-11';
  const matchedByDigits = Boolean(ALL_COUNTRIES.find((c) => c.dialCode.slice(1) === dialDigits));

  return (
    <div ref={wrapperRef} className="space-y-3 text-left">
      {/* Searchable Country Picker */}
      <div className="relative">
        {showLabels && (
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
            Страна
          </label>
        )}
        <button
          type="button"
          onClick={() => {
            setQuery('');
            setOpen((v) => !v);
          }}
          className={`liquid-input liquid-press flex ${inputHeight} w-full items-center justify-between gap-2 rounded-2xl px-3.5 text-sm outline-none cursor-pointer`}
          style={{
            color: 'var(--tg-text)',
            borderColor: open ? 'var(--tg-accent)' : undefined,
          }}
          aria-expanded={open}
          aria-haspopup="listbox"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <span className="text-lg leading-none" aria-hidden="true">
              {matchedByDigits || dialDigits === '' ? country.flag : '🌐'}
            </span>
            <span className="truncate font-medium">
              {matchedByDigits
                ? country.name
                : dialDigits
                  ? `Код +${dialDigits}`
                  : 'Выберите страну'}
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-1.5">
            <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--tg-text-muted)' }}>
              {dialDigits ? `+${dialDigits}` : country.dialCode}
            </span>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
              style={{ color: 'var(--tg-text-muted)' }}
            />
          </span>
        </button>

        {open && (
          <div
            className="liquid-glass-strong anim-popover absolute left-0 right-0 z-40 mt-2 overflow-hidden rounded-[22px]"
          >
            <div
              className="flex items-center gap-2 px-3 py-2"
              style={{ borderBottom: '1px solid var(--tg-border)' }}
            >
              <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--tg-text-muted)' }} />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Поиск страны или кода (напр. 49, Германия)..."
                className="w-full bg-transparent text-xs outline-none"
                style={{ color: 'var(--tg-text)' }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="rounded-full p-0.5 cursor-pointer"
                  style={{ color: 'var(--tg-text-muted)' }}
                  aria-label="Очистить поиск"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="max-h-56 overflow-y-auto py-1 tg-scroll" role="listbox">
              {filtered.length === 0 ? (
                <div className="px-4 py-4 text-center text-xs" style={{ color: 'var(--tg-text-muted)' }}>
                  Страна не найдена
                </div>
              ) : (
                filtered.map((item) => {
                  const selected = item.iso === country.iso;
                  return (
                    <button
                      key={item.iso}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        onChangeCountry(item);
                        onChangeDialDigits(item.dialCode.slice(1));
                        setOpen(false);
                        setQuery('');
                        setTimeout(() => phoneInputRef.current?.focus(), 20);
                      }}
                      className="flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-xs transition-colors cursor-pointer"
                      style={{
                        backgroundColor: selected ? 'var(--tg-active-chat)' : 'transparent',
                        color: selected ? 'var(--tg-active-chat-text)' : 'var(--tg-text)',
                      }}
                      onMouseEnter={(e) => {
                        if (!selected) e.currentTarget.style.backgroundColor = 'var(--tg-hover)';
                      }}
                      onMouseLeave={(e) => {
                        if (!selected) e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="text-base leading-none" aria-hidden="true">
                          {item.flag}
                        </span>
                        <span className="truncate font-medium">{item.name}</span>
                      </span>
                      <span
                        className="shrink-0 font-bold tabular-nums"
                        style={{ color: selected ? 'var(--tg-active-chat-text)' : 'var(--tg-text-muted)' }}
                      >
                        {item.dialCode}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Country Code Digits + Phone Number Digits */}
      <div>
        {showLabels && (
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
            Номер телефона
          </label>
        )}
        <div className="flex items-center gap-2">
          <div
            className={`liquid-input flex ${inputHeight} w-[88px] shrink-0 items-center rounded-2xl px-3`}
          >
            <span className="text-sm font-bold" style={{ color: 'var(--tg-text-muted)' }}>
              +
            </span>
            <input
              type="text"
              inputMode="numeric"
              required
              value={dialDigits}
              onChange={(e) => handleDialInput(e.target.value)}
              placeholder="7"
              maxLength={4}
              aria-label="Код страны (цифры)"
              className="w-full bg-transparent pl-0.5 text-sm font-bold outline-none tabular-nums"
              style={{ color: 'var(--tg-text)' }}
            />
          </div>
          <input
            ref={phoneInputRef}
            type="tel"
            inputMode="tel"
            required
            value={localNumber}
            onChange={(e) => handleLocalInput(e.target.value)}
            placeholder="900 123 45 67"
            aria-label="Номер телефона"
            className={`liquid-input ${inputHeight} min-w-0 flex-1 rounded-2xl px-3.5 text-sm font-medium outline-none tabular-nums`}
            style={{
              color: 'var(--tg-text)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
