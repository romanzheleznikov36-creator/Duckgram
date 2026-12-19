import { useState } from 'react';
import { ArrowRight, Loader2, QrCode, Smartphone, ShieldCheck } from 'lucide-react';
import { ALL_COUNTRIES, type CountryDialItem } from '../data/countries';
import { CountryPhoneField } from './CountryPhoneField';
import { TakGramLogo } from './DuckIcons';

interface TelegramLoginScreenProps {
  configured: boolean;
  onRefreshStatus: () => Promise<void>;
  onConnected: (sessionToken: string) => Promise<void>;
}

type AuthStep = 'phone' | 'code' | 'password';

export function TelegramLoginScreen({
  configured,
  onRefreshStatus,
  onConnected,
}: TelegramLoginScreenProps) {
  const [mode, setMode] = useState<'phone' | 'qr'>('phone');
  const [step, setStep] = useState<AuthStep>('phone');
  const [country, setCountry] = useState<CountryDialItem>(ALL_COUNTRIES[0]);
  const [dialDigits, setDialDigits] = useState('7');
  const [localNumber, setLocalNumber] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [pendingToken, setPendingToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [serverHint, setServerHint] = useState(false);

  const formattedDisplayPhone = `+${dialDigits}${localNumber ? ` ${localNumber}` : ''}`;
  const fullE164Phone = `+${dialDigits.replace(/\D/g, '')}${localNumber.replace(/\D/g, '')}`;

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setServerHint(false);

    if (!dialDigits.replace(/\D/g, '') || localNumber.replace(/\D/g, '').length < 4) {
      setError('Введите корректный код страны и номер телефона.');
      return;
    }

    if (!configured) {
      await onRefreshStatus();
      setServerHint(true);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/telegram/auth/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: fullE164Phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Не удалось отправить код подтверждения.');
        return;
      }
      setPendingToken(data.sessionToken);
      setStep('code');
    } catch {
      setError('Не удалось связаться с сервером.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingToken) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/telegram/auth/sign-in', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${pendingToken}`,
        },
        body: JSON.stringify({ code: code.replace(/\D/g, '') }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Неверный код.');
        return;
      }
      if (data.needsPassword) {
        setStep('password');
        return;
      }
      if (data.authenticated) {
        await onConnected(pendingToken);
      }
    } catch {
      setError('Ошибка проверки кода.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingToken) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/telegram/auth/password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${pendingToken}`,
        },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Неверный облачный пароль.');
        return;
      }
      if (data.authenticated) {
        await onConnected(pendingToken);
      }
    } catch {
      setError('Ошибка проверки пароля.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative flex min-h-screen w-screen flex-col items-center justify-center overflow-hidden p-4"
      style={{
        backgroundColor: 'var(--tg-bg)',
        color: 'var(--tg-text)',
      }}
    >
      {/* Ambient Liquid Glass Drifting Orbs */}
      <div
        className="liquid-orb anim-orb-a -left-24 -top-24 h-[380px] w-[380px]"
        style={{ background: 'var(--lg-orb-1)' }}
      />
      <div
        className="liquid-orb anim-orb-b -bottom-28 -right-20 h-[420px] w-[420px]"
        style={{ background: 'var(--lg-orb-2)' }}
      />
      <div
        className="liquid-orb anim-orb-c left-[42%] top-[18%] h-[300px] w-[300px]"
        style={{ background: 'var(--lg-orb-3)' }}
      />

      {/* Centered Liquid Glass Login Card */}
      <div className="liquid-glass-strong liquid-card-sheen anim-modal relative z-10 w-full max-w-[424px] rounded-[36px] px-7 py-8 text-center">
        <div className="relative z-10">
          <div className="anim-logo-float mx-auto mb-3.5 flex justify-center">
            <TakGramLogo size={92} />
          </div>

          <h1 className="font-display text-[25px] font-bold tracking-tight">
            Вход в DuckGram
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--tg-text-muted)' }}>
            {mode === 'qr'
              ? 'Отсканируйте код для входа через Telegram.'
              : step === 'phone'
                ? 'Войдите в свой аккаунт Telegram по номеру телефона.'
                : step === 'code'
                  ? `Мы отправили код подтверждения на ${formattedDisplayPhone}.`
                  : 'Введите облачный пароль (2FA).'}
          </p>

          {mode === 'qr' ? (
            <div className="mt-5 space-y-4">
              <div
                className="mx-auto flex h-44 w-44 flex-col items-center justify-center rounded-3xl"
                style={{
                  backgroundColor: 'var(--lg-surface-input)',
                  border: '2px dashed var(--tg-border-strong)',
                }}
              >
                <QrCode className="h-20 w-20 opacity-75" style={{ color: 'var(--tg-accent)' }} />
                <span className="mt-2 text-[11px] font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
                  QR-вход Telegram
                </span>
              </div>

              <button
                type="button"
                onClick={() => setMode('phone')}
                className="liquid-btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold cursor-pointer"
              >
                <Smartphone className="h-4 w-4" />
                <span>Войти по номеру телефона</span>
              </button>
            </div>
          ) : step === 'phone' ? (
            <form onSubmit={handleSendCode} className="mt-5 space-y-3.5 text-left">
              <CountryPhoneField
                country={country}
                dialDigits={dialDigits}
                localNumber={localNumber}
                onChangeCountry={setCountry}
                onChangeDialDigits={setDialDigits}
                onChangeLocalNumber={setLocalNumber}
              />

              <label className="flex items-center gap-2.5 pt-0.5 text-xs font-medium cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={keepSignedIn}
                  onChange={(e) => setKeepSignedIn(e.target.checked)}
                  className="h-4 w-4 accent-amber-600 rounded"
                />
                <span style={{ color: 'var(--tg-text-muted)' }}>Оставаться в системе</span>
              </label>

              {error && (
                <p className="text-xs font-semibold" style={{ color: 'var(--tg-danger)' }}>
                  {error}
                </p>
              )}

              {serverHint && !configured && (
                <div
                  className="rounded-2xl p-3 text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--lg-surface-input)',
                    border: '1px solid var(--lg-rim-subtle)',
                    color: 'var(--tg-text-muted)',
                  }}
                >
                  <div className="flex items-center gap-1.5 font-bold" style={{ color: 'var(--tg-text)' }}>
                    <ShieldCheck className="h-4 w-4" style={{ color: 'var(--tg-accent)' }} />
                    Для входа через реальный Telegram
                  </div>
                  <p className="mt-1">
                    Добавьте <code className="font-mono">TELEGRAM_API_ID</code> и{' '}
                    <code className="font-mono">TELEGRAM_API_HASH</code> в{' '}
                    <strong>Settings → Secrets</strong>.
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="liquid-btn-primary mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold tracking-wide uppercase cursor-pointer disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <span>Далее</span>}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => setMode('qr')}
                className="w-full pt-1 text-center text-xs font-semibold cursor-pointer hover:underline"
                style={{ color: 'var(--tg-accent)' }}
              >
                Вход по QR-коду
              </button>
            </form>
          ) : step === 'code' ? (
            <form onSubmit={handleVerifyCode} className="mt-5 space-y-4">
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                required
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="• • • • •"
                className="liquid-input h-12 w-full rounded-2xl px-4 text-center text-xl font-bold tracking-[0.35em] outline-none tabular-nums"
                style={{ color: 'var(--tg-text)' }}
              />
              {error && (
                <p className="text-xs font-semibold" style={{ color: 'var(--tg-danger)' }}>
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="liquid-btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Войти</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep('phone');
                  setCode('');
                  setError(null);
                }}
                className="w-full text-xs font-semibold cursor-pointer"
                style={{ color: 'var(--tg-text-muted)' }}
              >
                Изменить номер телефона
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyPassword} className="mt-5 space-y-4">
              <input
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Облачный пароль"
                className="liquid-input h-12 w-full rounded-2xl px-4 text-sm outline-none"
                style={{ color: 'var(--tg-text)' }}
              />
              {error && (
                <p className="text-xs font-semibold" style={{ color: 'var(--tg-danger)' }}>
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="liquid-btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Подтвердить</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
