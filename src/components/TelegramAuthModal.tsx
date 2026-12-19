import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, LogOut, RefreshCw, Shield, X } from 'lucide-react';
import { ALL_COUNTRIES, type CountryDialItem } from '../data/countries';
import { CountryPhoneField } from './CountryPhoneField';
import { TakGramLogo } from './DuckIcons';

interface TelegramAuthModalProps {
  configured: boolean;
  connected: boolean;
  connectedName?: string;
  onRefreshStatus: () => Promise<void>;
  onConnected: (sessionToken: string) => Promise<void>;
  onDisconnect: () => Promise<void>;
  onClose: () => void;
}

type Step = 'phone' | 'code' | 'password';

export function TelegramAuthModal({
  configured,
  connected,
  connectedName,
  onRefreshStatus,
  onConnected,
  onDisconnect,
  onClose,
}: TelegramAuthModalProps) {
  const [step, setStep] = useState<Step>('phone');
  const [country, setCountry] = useState<CountryDialItem>(ALL_COUNTRIES[0]);
  const [dialDigits, setDialDigits] = useState('7');
  const [localNumber, setLocalNumber] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [pendingToken, setPendingToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formattedDisplayPhone = `+${dialDigits}${localNumber ? ` ${localNumber}` : ''}`;
  const fullE164Phone = `+${dialDigits.replace(/\D/g, '')}${localNumber.replace(/\D/g, '')}`;

  useEffect(() => {
    onRefreshStatus().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!dialDigits.replace(/\D/g, '') || localNumber.replace(/\D/g, '').length < 4) {
      setError('Введите корректный код страны и номер телефона.');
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
        setError(data.error || 'Не удалось отправить код.');
        return;
      }
      setPendingToken(data.sessionToken);
      setStep('code');
    } catch {
      setError('Ошибка сети при обращении к серверу.');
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
        onClose();
      }
    } catch {
      setError('Ошибка сети при проверке кода.');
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
        setError(data.error || 'Неверный пароль.');
        return;
      }
      if (data.authenticated) {
        await onConnected(pendingToken);
        onClose();
      }
    } catch {
      setError('Ошибка сети при проверке пароля.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-3 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="liquid-glass-strong anim-modal w-full max-w-[430px] overflow-hidden rounded-[32px]"
        style={{ color: 'var(--tg-text)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: '1px solid var(--lg-rim-subtle)' }}
        >
          <div className="flex items-center gap-2.5">
            <TakGramLogo size={28} />
            <h2 className="font-display text-base font-bold">Подключение к Telegram</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-1 cursor-pointer" aria-label="Закрыть">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* State 1: Already Connected */}
          {connected ? (
            <div className="space-y-4 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12" style={{ color: '#15803D' }} />
              <div>
                <div className="font-display text-lg font-bold">Telegram подключён</div>
                <p className="mt-1 text-sm" style={{ color: 'var(--tg-text-muted)' }}>
                  Аккаунт: <strong>{connectedName || 'Активная сессия'}</strong>
                </p>
                <p className="mt-1 text-xs" style={{ color: 'var(--tg-text-muted)' }}>
                  Вы видите и отправляете настоящие сообщения Telegram внутри жёлтого интерфейса DuckGram.
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  setLoading(true);
                  await onDisconnect();
                  setLoading(false);
                  onClose();
                }}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--tg-danger)', color: '#FFFFFF' }}
              >
                <LogOut className="h-4 w-4" />
                <span>Выйти из аккаунта</span>
              </button>
            </div>
          ) : !configured ? (
            /* State 2: Server env vars not configured yet */
            <div className="space-y-4">
              <div
                className="flex items-start gap-3 rounded-2xl p-3.5 text-sm"
                style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)' }}
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--tg-accent)' }} />
                <div className="space-y-1.5">
                  <div className="font-bold">Нужны ключи Telegram API на сервере</div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--tg-text-muted)' }}>
                    Для настоящего подключения к серверам Telegram (MTProto) добавьте два секрета в{' '}
                    <strong>Настройки → Secrets</strong> среды запуска:
                  </p>
                </div>
              </div>

              <ol className="space-y-2 text-xs leading-relaxed" style={{ color: 'var(--tg-text-muted)' }}>
                <li>
                  1. Откройте <strong>my.telegram.org</strong> → раздел <em>API development tools</em> и создайте приложение.
                </li>
                <li>
                  2. Добавьте переменные окружения на сервере:
                  <div
                    className="mt-1.5 rounded-xl px-3 py-2 font-mono text-[11.5px]"
                    style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)', color: 'var(--tg-text)' }}
                  >
                    <div>TELEGRAM_API_ID=ваш_api_id</div>
                    <div>TELEGRAM_API_HASH=ваш_api_hash</div>
                  </div>
                </li>
                <li>
                  3. Перезапустите сервер и нажмите кнопку ниже — откроется настоящий вход по номеру телефона и коду из Telegram.
                </li>
              </ol>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer"
                  style={{ color: 'var(--tg-text-muted)' }}
                >
                  Остаться в локальном DuckGram
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setLoading(true);
                    await onRefreshStatus();
                    setLoading(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--tg-accent)', color: 'var(--tg-accent-text)' }}
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                  <span>Проверить</span>
                </button>
              </div>
            </div>
          ) : (
            /* State 3: Real Telegram MTProto Login Form */
            <div className="space-y-4">
              {step === 'phone' && (
                <form onSubmit={handleSendCode} className="space-y-3.5">
                  <p className="text-sm" style={{ color: 'var(--tg-text-muted)' }}>
                    Введите номер телефона вашего аккаунта Telegram — код придёт прямо в приложение Telegram.
                  </p>
                  <CountryPhoneField
                    country={country}
                    dialDigits={dialDigits}
                    localNumber={localNumber}
                    onChangeCountry={setCountry}
                    onChangeDialDigits={setDialDigits}
                    onChangeLocalNumber={setLocalNumber}
                    compact
                  />
                  {error && <p className="text-xs font-medium" style={{ color: 'var(--tg-danger)' }}>{error}</p>}
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-60"
                    style={{ backgroundColor: 'var(--tg-accent)', color: 'var(--tg-accent-text)' }}
                  >
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>Получить код</span>
                  </button>
                </form>
              )}

              {step === 'code' && (
                <form onSubmit={handleVerifyCode} className="space-y-3.5">
                  <p className="text-sm" style={{ color: 'var(--tg-text-muted)' }}>
                    Мы отправили код подтверждения на <strong>{formattedDisplayPhone}</strong> в Telegram.
                  </p>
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
                    className="h-11 w-full rounded-xl px-3.5 text-center text-lg font-bold tracking-[0.35em] outline-none tabular-nums"
                    style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)' }}
                  />
                  {error && <p className="text-xs font-medium" style={{ color: 'var(--tg-danger)' }}>{error}</p>}
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-60"
                    style={{ backgroundColor: 'var(--tg-accent)', color: 'var(--tg-accent-text)' }}
                  >
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>Войти в Telegram</span>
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
              )}

              {step === 'password' && (
                <form onSubmit={handleVerifyPassword} className="space-y-3.5">
                  <p className="text-sm" style={{ color: 'var(--tg-text-muted)' }}>
                    На вашем аккаунте включена двухфакторная аутентификация. Введите облачный пароль.
                  </p>
                  <input
                    type="password"
                    required
                    autoFocus
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Облачный пароль"
                    className="h-11 w-full rounded-xl px-3.5 text-sm outline-none"
                    style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)' }}
                  />
                  {error && <p className="text-xs font-medium" style={{ color: 'var(--tg-danger)' }}>{error}</p>}
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-60"
                    style={{ backgroundColor: 'var(--tg-accent)', color: 'var(--tg-accent-text)' }}
                  >
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>Подтвердить</span>
                  </button>
                </form>
              )}

              <div className="flex items-start gap-2 pt-1 text-[11px] leading-snug" style={{ color: 'var(--tg-text-soft)' }}>
                <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Ключи Telegram API хранятся только на сервере. Сессия авторизации держится в оперативной памяти и не записывается в localStorage.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
