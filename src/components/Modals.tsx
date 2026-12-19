import { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Heart,
  Loader2,
  LogOut,
  Megaphone,
  MessageSquarePlus,
  Mic,
  MicOff,
  Moon,
  Palette,
  PhoneOff,
  Settings,
  Shield,
  Sticker,
  Sun,
  User,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Chat, DuckStory, Message, UserProfile } from '../types/messenger';
import { STICKER_IMAGES } from '../data/stickers';
import { validateTelegramUsername } from '../utils/links';
import { DuckAvatar, TakGramLogo } from './DuckIcons';

/* ---------- Hamburger Navigation Drawer ---------- */
export function NavigationDrawer({
  profile,
  isDark,
  quackSound,
  onClose,
  onOpenSaved,
  onOpenCreate,
  onOpenThemeStudio,
  onOpenStickerPacks,
  onOpenProfileEdit,
  onOpenSettings,
  onOpenTelegramAuth,
  onToggleDark,
  onToggleSound,
  onLogout,
  tgConnected = false,
}: {
  profile: UserProfile;
  isDark: boolean;
  quackSound: boolean;
  onClose: () => void;
  onOpenSaved: () => void;
  onOpenCreate: (t: 'private' | 'group' | 'channel') => void;
  onOpenThemeStudio: () => void;
  onOpenStickerPacks: () => void;
  onOpenProfileEdit: () => void;
  onOpenSettings: () => void;
  onOpenTelegramAuth: () => void;
  onToggleDark: () => void;
  onToggleSound: () => void;
  onLogout?: () => void;
  tgConnected?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex bg-black/30 backdrop-blur-sm" onClick={onClose}>
      <nav
        className="liquid-glass-strong anim-drawer-left flex h-full w-[290px] flex-col overflow-hidden rounded-r-[30px]"
        style={{ color: 'var(--tg-text)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* User Header */}
        <div
          className="p-5"
          style={{
            backgroundColor: 'var(--tg-header)',
            borderBottom: '1px solid var(--tg-border)',
          }}
        >
          <div className="flex items-start justify-between">
            <DuckAvatar
              name={profile.name}
              avatarKind={profile.avatarKind}
              avatarValue={profile.avatarValue}
              size={60}
            />
            <button
              type="button"
              onClick={onToggleDark}
              title={isDark ? 'Светлая жёлтая уточка' : 'Ночная уточка'}
              className="flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--tg-surface)',
                color: 'var(--tg-accent)',
                border: '1px solid var(--tg-border)',
              }}
              aria-label="Сменить светлую/тёмную тему"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
          <div className="mt-3 font-display text-[17px] font-bold">{profile.name}</div>
          <div className="text-xs font-medium" style={{ color: 'var(--tg-text-muted)' }}>
            {profile.username} · {profile.phone}
          </div>
        </div>

        {/* Menu Items */}
        <div className="flex-1 overflow-y-auto p-2.5 space-y-0.5 tg-scroll">
          {[
            { icon: User, label: 'Мой профиль', action: onOpenProfileEdit },
            { icon: Bookmark, label: 'Избранное', action: onOpenSaved },
            { icon: MessageSquarePlus, label: 'Новый чат', action: () => onOpenCreate('private') },
            { icon: Users, label: 'Новая группа', action: () => onOpenCreate('group') },
            { icon: Megaphone, label: 'Новый канал', action: () => onOpenCreate('channel') },
            { icon: Sticker, label: 'Стикерпаки с уточками', action: onOpenStickerPacks, accent: true },
            { icon: Palette, label: 'Цвета и уточки', action: onOpenThemeStudio, accent: true },
            { icon: Shield, label: 'Войти в настоящий Telegram', action: onOpenTelegramAuth },
            { icon: Settings, label: 'Настройки DuckGram', action: onOpenSettings },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  onClose();
                  item.action();
                }}
                className="flex w-full items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer"
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <Icon
                  className="h-[19px] w-[19px]"
                  style={{ color: item.accent ? 'var(--tg-accent)' : 'var(--tg-text-muted)' }}
                />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="my-2 border-t" style={{ borderColor: 'var(--tg-border)' }} />

          <button
            type="button"
            onClick={onToggleSound}
            className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer"
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <span className="flex items-center gap-3.5">
              {quackSound ? (
                <Volume2 className="h-[19px] w-[19px]" style={{ color: 'var(--tg-accent)' }} />
              ) : (
                <VolumeX className="h-[19px] w-[19px]" style={{ color: 'var(--tg-text-muted)' }} />
              )}
              <span>Звук «кря»</span>
            </span>
            <span className="text-xs font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
              {quackSound ? 'Вкл' : 'Выкл'}
            </span>
          </button>

          {onLogout && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onLogout();
              }}
              className="flex w-full items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors cursor-pointer"
              style={{ color: 'var(--tg-danger)' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <LogOut className="h-[19px] w-[19px]" />
              <span>Выйти из аккаунта</span>
            </button>
          )}
        </div>

        {/* Footer Brand */}
        <div
          className="flex items-center gap-2.5 px-5 py-3.5"
          style={{ borderTop: '1px solid var(--tg-border)' }}
        >
          <TakGramLogo size={28} />
          <div>
            <div className="font-display text-sm font-bold leading-none">DuckGram Web</div>
            <div className="mt-0.5 text-[11px]" style={{ color: 'var(--tg-text-muted)' }}>
              {tgConnected ? 'Подключён к Telegram MTProto' : 'Войдите в аккаунт Telegram'}
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
}

/* ---------- Create Chat / Group / Channel Modal ---------- */
const AVATAR_CHOICES = [
  STICKER_IMAGES.wave,
  STICKER_IMAGES.cool,
  STICKER_IMAGES.love,
  STICKER_IMAGES.coffee,
  STICKER_IMAGES.party,
  STICKER_IMAGES.crown,
];

export function CreateChatModal({
  initialType,
  onCreate,
  onClose,
}: {
  initialType: 'private' | 'group' | 'channel';
  onCreate: (payload: { name: string; username: string; bio: string; type: 'private' | 'group' | 'channel'; avatarUrl: string }) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState(AVATAR_CHOICES[0]);

  const title =
    initialType === 'group' ? 'Новая группа' : initialType === 'channel' ? 'Новый канал' : 'Новый чат';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3" onClick={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          onCreate({
            name: name.trim(),
            username: username.trim() ? (username.startsWith('@') ? username.trim() : `@${username.trim()}`) : '@duck_chat',
            bio: bio.trim() || 'Уютный диалог в DuckGram',
            type: initialType,
            avatarUrl,
          });
        }}
        className="anim-modal w-full max-w-md overflow-hidden rounded-3xl"
        style={{
          backgroundColor: 'var(--tg-surface)',
          border: '1px solid var(--tg-border)',
          boxShadow: 'var(--tg-shadow-lg)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ backgroundColor: 'var(--tg-header)', borderBottom: '1px solid var(--tg-border)' }}
        >
          <h3 className="font-display text-base font-bold">{title}</h3>
          <button type="button" onClick={onClose} className="rounded-full p-1 cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <div className="mb-2 text-xs font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
              Выберите утиную аватарку
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {AVATAR_CHOICES.map((url) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setAvatarUrl(url)}
                  className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 transition-transform cursor-pointer"
                  style={{
                    borderColor: avatarUrl === url ? 'var(--tg-accent)' : 'transparent',
                    transform: avatarUrl === url ? 'scale(1.08)' : 'scale(1)',
                  }}
                >
                  <img src={url} alt="Аватар" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={initialType === 'channel' ? 'Название канала' : 'Имя или название'}
            className="h-11 w-full rounded-xl px-3.5 text-sm outline-none"
            style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)' }}
          />
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="@username (необязательно)"
            className="h-11 w-full rounded-xl px-3.5 text-sm outline-none"
            style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)' }}
          />
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Описание…"
            className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none resize-none"
            style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)' }}
          />

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer"
              style={{ color: 'var(--tg-text-muted)' }}
            >
              Отмена
            </button>
            <button
              type="submit"
              className="rounded-xl px-5 py-2 text-sm font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--tg-accent)', color: 'var(--tg-accent-text)' }}
            >
              Создать
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

/* ---------- Edit Profile Modal (Real Telegram Rules & MTProto Sync) ---------- */
export function ProfileEditModal({
  profile,
  tgConnected = false,
  tgSessionToken = null,
  onSave,
  onOpenTelegramAuth,
  onOpenLink,
  onClose,
}: {
  profile: UserProfile;
  tgConnected?: boolean;
  tgSessionToken?: string | null;
  onSave: (next: UserProfile) => void;
  onOpenTelegramAuth?: () => void;
  onOpenLink?: (url: string, title?: string) => void;
  onClose: () => void;
}) {
  const initialSplit = (profile.name || '').trim().split(/\s+/);
  const [firstName, setFirstName] = useState(profile.firstName ?? initialSplit[0] ?? '');
  const [lastName, setLastName] = useState(
    profile.lastName ?? (initialSplit.length > 1 ? initialSplit.slice(1).join(' ') : '')
  );
  const [usernameInput, setUsernameInput] = useState((profile.username || '').replace(/^@+/, ''));
  const [bio, setBio] = useState(profile.bio || '');
  const [avatarValue, setAvatarValue] = useState(profile.avatarValue);

  const [checking, setChecking] = useState(false);
  const [availability, setAvailability] = useState<'idle' | 'available' | 'taken' | 'unchanged' | 'invalid'>('idle');
  const [availabilityMsg, setAvailabilityMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const usernameCheck = validateTelegramUsername(usernameInput);
  const originalUsername = (profile.username || '').replace(/^@+/, '').toLowerCase();
  const isUnchangedUsername = usernameCheck.cleaned.toLowerCase() === originalUsername;

  // Live real Telegram username availability check (debounced)
  useEffect(() => {
    setSubmitError(null);
    if (!usernameCheck.valid) {
      setChecking(false);
      setAvailability('invalid');
      setAvailabilityMsg(usernameCheck.error ?? 'Неверный формат @username.');
      return;
    }
    if (!usernameCheck.cleaned) {
      setChecking(false);
      setAvailability('idle');
      setAvailabilityMsg(null);
      return;
    }
    if (isUnchangedUsername) {
      setChecking(false);
      setAvailability('unchanged');
      setAvailabilityMsg('Текущий никнейм вашего аккаунта.');
      return;
    }
    if (!tgConnected || !tgSessionToken) {
      setChecking(false);
      setAvailability('idle');
      setAvailabilityMsg('Для проверки и смены @username в реальности войдите в Telegram.');
      return;
    }

    let cancelled = false;
    setChecking(true);
    setAvailabilityMsg(null);
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/telegram/username/check?username=${encodeURIComponent(usernameCheck.cleaned)}`,
          { headers: { Authorization: `Bearer ${tgSessionToken}` } }
        );
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setAvailability('invalid');
          setAvailabilityMsg(data.error || 'Не удалось проверить никнейм.');
        } else if (data.unchanged) {
          setAvailability('unchanged');
          setAvailabilityMsg('Текущий никнейм вашего аккаунта.');
        } else if (data.available) {
          setAvailability('available');
          setAvailabilityMsg(`@${usernameCheck.cleaned} свободен в Telegram.`);
        } else {
          setAvailability('taken');
          setAvailabilityMsg(`@${usernameCheck.cleaned} уже занят в Telegram.`);
        }
      } catch {
        if (!cancelled) {
          setAvailability('idle');
          setAvailabilityMsg('Не удалось связаться с сервером.');
        }
      } finally {
        if (!cancelled) setChecking(false);
      }
    }, 450);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [usernameInput, usernameCheck.valid, usernameCheck.cleaned, isUnchangedUsername, tgConnected, tgSessionToken]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedBio = bio.trim();

    if (!trimmedFirst || trimmedFirst.length > 64) {
      setSubmitError('Укажите имя от 1 до 64 символов (по правилам Telegram).');
      return;
    }
    if (trimmedLast.length > 64) {
      setSubmitError('Фамилия не может быть длиннее 64 символов.');
      return;
    }
    if (trimmedBio.length > 70) {
      setSubmitError('Поле «О себе» ограничено 70 символами в Telegram.');
      return;
    }
    if (!usernameCheck.valid) {
      setSubmitError(usernameCheck.error ?? 'Проверьте формат @username.');
      return;
    }

    if (!tgConnected || !tgSessionToken) {
      setSubmitError('Войдите в свой аккаунт Telegram, чтобы изменить имя, описание и @username по-настоящему.');
      return;
    }

    if (availability === 'taken') {
      setSubmitError('Этот @username уже занят. Выберите другой.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/telegram/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tgSessionToken}`,
        },
        body: JSON.stringify({
          firstName: trimmedFirst,
          lastName: trimmedLast,
          about: trimmedBio,
          username: usernameCheck.cleaned,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || 'Не удалось обновить профиль в Telegram.');
        return;
      }
      const p = data.profile;
      onSave({
        ...profile,
        firstName: p.firstName ?? trimmedFirst,
        lastName: p.lastName ?? trimmedLast,
        name: p.name ?? `${trimmedFirst} ${trimmedLast}`.trim(),
        username: p.username ?? (usernameCheck.cleaned ? `@${usernameCheck.cleaned}` : ''),
        phone: p.phone ?? profile.phone,
        bio: p.bio ?? trimmedBio,
        avatarValue,
      });
    } catch {
      setSubmitError('Ошибка связи с сервером при обновлении профиля.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-[24]" onClick={onClose} aria-hidden="true" />

      <div className="ios-dock-popover-wrap">
        <form
          onSubmit={handleSubmit}
          className="liquid-glass-strong ios-dock-popover anim-dock-popover"
          style={{ color: 'var(--tg-text)' }}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className="flex h-[50px] shrink-0 items-center justify-between px-4"
            style={{ borderBottom: '1px solid var(--lg-rim-subtle)' }}
          >
            <div className="min-w-0">
              <h3 className="font-display text-[15px] font-bold leading-tight truncate">
                Профиль Telegram
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full cursor-pointer"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              aria-label="Закрыть профиль"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 tg-scroll">
            {!tgConnected && (
              <div
                className="rounded-2xl p-3 text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--lg-surface-input)',
                  border: '1px solid var(--lg-rim-subtle)',
                  color: 'var(--tg-text-muted)',
                }}
              >
                <div className="font-bold" style={{ color: 'var(--tg-text)' }}>
                  Требуется вход в реальный Telegram
                </div>
                <p className="mt-1">
                  Чтобы менять настоящий @username, имя и «О себе» на серверах Telegram, сначала подключите свой аккаунт.
                </p>
                {onOpenTelegramAuth && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenTelegramAuth();
                    }}
                    className="liquid-btn-primary mt-2.5 flex h-9 w-full items-center justify-center rounded-full text-xs font-bold cursor-pointer"
                  >
                    Войти в Telegram
                  </button>
                )}
              </div>
            )}

            <div>
              <div className="mb-1.5 text-[11px] font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
                Аватарка в интерфейсе DuckGram
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 tg-scroll">
                {AVATAR_CHOICES.map((url) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setAvatarValue(url)}
                    className="h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 transition-transform cursor-pointer"
                    style={{
                      borderColor: avatarValue === url ? 'var(--tg-accent)' : 'transparent',
                      transform: avatarValue === url ? 'scale(1.06)' : 'scale(1)',
                    }}
                  >
                    <img src={url} alt="Аватар" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
                  Имя (обязательно)
                </label>
                <input
                  type="text"
                  maxLength={64}
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Имя"
                  className="liquid-input h-10 w-full rounded-2xl px-3 text-sm outline-none"
                  style={{ color: 'var(--tg-text)' }}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
                  Фамилия
                </label>
                <input
                  type="text"
                  maxLength={64}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Необязательно"
                  className="liquid-input h-10 w-full rounded-2xl px-3 text-sm outline-none"
                  style={{ color: 'var(--tg-text)' }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-[11px] font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
                <label htmlFor="tg-username-input">Имя пользователя (@username)</label>
                <span className="tabular-nums">{usernameCheck.cleaned.length}/32</span>
              </div>
              <div className="liquid-input flex h-10 items-center rounded-2xl px-3">
                <span className="mr-1 text-sm font-bold" style={{ color: 'var(--tg-accent)' }}>
                  @
                </span>
                <input
                  id="tg-username-input"
                  type="text"
                  maxLength={32}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value.replace(/^@+/, '').replace(/[^a-zA-Z0-9_]/g, ''))}
                  placeholder="your_username"
                  className="w-full bg-transparent text-sm outline-none"
                  style={{ color: 'var(--tg-text)' }}
                />
                {checking && <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin opacity-70" />}
                {!checking && availability === 'available' && (
                  <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                )}
              </div>

              {availabilityMsg && (
                <p
                  className="mt-1 text-[11px] font-semibold"
                  style={{
                    color:
                      availability === 'available'
                        ? '#15803D'
                        : availability === 'taken' || availability === 'invalid'
                          ? 'var(--tg-danger)'
                          : 'var(--tg-text-muted)',
                  }}
                >
                  {availabilityMsg}
                </p>
              )}

              {usernameCheck.valid && usernameCheck.cleaned && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenLink?.(`https://t.me/${usernameCheck.cleaned}`, `@${usernameCheck.cleaned}`)
                  }
                  className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold hover:underline cursor-pointer"
                  style={{ color: 'var(--tg-accent)' }}
                >
                  <span>t.me/{usernameCheck.cleaned}</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              )}

              <p className="mt-1 text-[10.5px] leading-snug" style={{ color: 'var(--tg-text-soft)' }}>
                Правила Telegram: от 5 до 32 символов (a–z, 0–9 и _), начинается с буквы, без «__» и без «_» в конце.
              </p>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-[11px] font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
                <label htmlFor="tg-bio-input">О себе</label>
                <span className="tabular-nums">{bio.length}/70</span>
              </div>
              <textarea
                id="tg-bio-input"
                rows={2}
                maxLength={70}
                value={bio}
                onChange={(e) => setBio(e.target.value.slice(0, 70))}
                placeholder="Пара слов о себе…"
                className="liquid-input w-full rounded-2xl px-3.5 py-2 text-sm outline-none resize-none"
                style={{ color: 'var(--tg-text)' }}
              />
            </div>

            {submitError && (
              <p className="text-xs font-semibold" style={{ color: 'var(--tg-danger)' }}>
                {submitError}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="liquid-glass-pill liquid-press rounded-full px-4 py-2 text-xs font-semibold cursor-pointer"
                style={{ color: 'var(--tg-text-muted)' }}
              >
                Отмена
              </button>
              <button
                type="submit"
                disabled={saving || !tgConnected || !usernameCheck.valid || availability === 'taken'}
                className="liquid-btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Сохранить в Telegram</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}

/* ---------- Forward Message Picker ---------- */
export function ForwardModal({
  message,
  chats,
  onForward,
  onClose,
}: {
  message: Message;
  chats: Chat[];
  onForward: (targetChatId: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3" onClick={onClose}>
      <div
        className="anim-modal w-full max-w-sm overflow-hidden rounded-3xl"
        style={{
          backgroundColor: 'var(--tg-surface)',
          border: '1px solid var(--tg-border)',
          boxShadow: 'var(--tg-shadow-lg)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between px-4 py-3.5"
          style={{ backgroundColor: 'var(--tg-header)', borderBottom: '1px solid var(--tg-border)' }}
        >
          <h3 className="font-display text-sm font-bold">Переслать сообщение</h3>
          <button type="button" onClick={onClose} className="rounded-full p-1 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-72 overflow-y-auto p-2 tg-scroll">
          {chats.map((chat) => (
            <button
              key={chat.id}
              type="button"
              onClick={() => onForward(chat.id)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors cursor-pointer"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <DuckAvatar
                name={chat.name}
                avatarKind={chat.avatarKind}
                avatarValue={chat.avatarValue}
                avatarBg={chat.avatarBg}
                size={40}
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{chat.name}</div>
                <div className="truncate text-xs" style={{ color: 'var(--tg-text-muted)' }}>
                  {message.kind === 'sticker' ? 'Стикер с уточкой' : message.text}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Cozy Duck Audio Call Modal ---------- */
export function DuckCallModal({
  chat,
  onEnd,
  onQuack,
}: {
  chat: Chat;
  onEnd: () => void;
  onQuack: () => void;
}) {
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
      <div
        className="anim-modal flex w-full max-w-xs flex-col items-center rounded-[32px] p-8 text-center"
        style={{
          background: 'linear-gradient(160deg, #FFE873 0%, #F59E0B 100%)',
          color: '#2B2004',
          boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
        }}
      >
        <DuckAvatar
          name={chat.name}
          avatarKind={chat.avatarKind}
          avatarValue={chat.avatarValue}
          avatarBg={chat.avatarBg}
          size={96}
        />
        <h3 className="mt-4 font-display text-xl font-bold">{chat.name}</h3>
        <p className="mt-1 text-sm font-semibold opacity-80 tabular-nums">
          {seconds < 2 ? 'Соединение…' : `Разговор · ${mm}:${ss}`}
        </p>

        <div className="mt-8 flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white/80 text-[#2B2004] shadow cursor-pointer"
            aria-label="Микрофон"
          >
            {muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={onQuack}
            className="flex h-12 items-center justify-center rounded-full bg-white/90 px-4 text-sm font-bold text-[#2B2004] shadow cursor-pointer"
          >
            Кря!
          </button>
          <button
            type="button"
            onClick={onEnd}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white shadow cursor-pointer"
            aria-label="Завершить звонок"
          >
            <PhoneOff className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Image Lightbox ---------- */
export function ImageLightbox({ url, onClose }: { url: string; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white cursor-pointer"
        aria-label="Закрыть фото"
      >
        <X className="h-5 w-5" />
      </button>
      <img
        src={url}
        alt="Просмотр фото"
        className="max-h-[88vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}

/* ---------- Telegram-style Duck Story Viewer ---------- */
export function StoryViewerModal({
  stories,
  activeStoryId,
  onSelectStory,
  onClose,
  onQuack,
}: {
  stories: DuckStory[];
  activeStoryId: string;
  onSelectStory: (id: string) => void;
  onClose: () => void;
  onQuack: () => void;
}) {
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const idx = stories.findIndex((s) => s.id === activeStoryId);
  const story = stories[idx] ?? stories[0];
  if (!story) return null;

  const hasPrev = idx > 0;
  const hasNext = idx < stories.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="anim-modal relative flex h-[540px] w-full max-w-[360px] flex-col overflow-hidden rounded-[28px] text-[#2B2004] shadow-2xl"
        style={{ background: story.bgGradient }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Progress Bars */}
        <div className="flex gap-1 px-3 pt-3">
          {stories.map((s, i) => (
            <div key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-black/20">
              <div
                className="h-full rounded-full bg-white transition-all"
                style={{ width: i <= idx ? '100%' : '0%' }}
              />
            </div>
          ))}
        </div>

        {/* Author Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <img
              src={story.avatarUrl}
              alt={story.authorName}
              className="h-9 w-9 rounded-full border-2 border-white object-cover"
            />
            <div>
              <div className="text-sm font-bold leading-tight text-[#2B2004]">{story.authorName}</div>
              <div className="text-[11px] font-medium text-[#2B2004]/75">{story.timeAgo}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/15 text-[#2B2004] cursor-pointer"
            aria-label="Закрыть историю"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Story Body */}
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="overflow-hidden rounded-[32px] border-4 border-white/85 bg-[#FFF6C7] shadow-2xl">
            <img
              src={story.stickerUrl}
              alt={story.authorName}
              className="h-56 w-56 object-cover"
            />
          </div>
          <p className="mt-6 rounded-2xl bg-white/80 px-4 py-2.5 text-sm font-semibold leading-snug text-[#2B2004] shadow-sm backdrop-blur-sm">
            {story.caption}
          </p>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between px-4 pb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => hasPrev && onSelectStory(stories[idx - 1].id)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/75 text-[#2B2004] disabled:opacity-35 cursor-pointer"
              aria-label="Предыдущая история"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              disabled={!hasNext}
              onClick={() => hasNext && onSelectStory(stories[idx + 1].id)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/75 text-[#2B2004] disabled:opacity-35 cursor-pointer"
              aria-label="Следующая история"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setLiked((prev) => ({ ...prev, [story.id]: !prev[story.id] }));
              onQuack();
            }}
            className="flex h-10 items-center gap-1.5 rounded-full bg-white/85 px-4 text-sm font-bold text-[#2B2004] shadow cursor-pointer"
          >
            <Heart
              className={`h-4 w-4 ${liked[story.id] ? 'fill-red-500 text-red-500' : ''}`}
            />
            <span>{liked[story.id] ? 'Нравится' : 'Кря!'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Telegram-style DuckGram Settings Modal ---------- */
export function TelegramSettingsModal({
  profile,
  quackSound,
  isDark,
  tgConnected,
  onClose,
  onOpenProfileEdit,
  onOpenThemeStudio,
  onOpenTelegramAuth,
  onToggleSound,
  onToggleDark,
}: {
  profile: UserProfile;
  quackSound: boolean;
  isDark: boolean;
  tgConnected: boolean;
  onClose: () => void;
  onOpenProfileEdit: () => void;
  onOpenThemeStudio: () => void;
  onOpenTelegramAuth: () => void;
  onToggleSound: () => void;
  onToggleDark: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="anim-modal flex w-full max-w-[420px] flex-col overflow-hidden rounded-3xl"
        style={{
          backgroundColor: 'var(--tg-surface)',
          border: '1px solid var(--tg-border)',
          boxShadow: 'var(--tg-shadow-lg)',
          color: 'var(--tg-text)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ backgroundColor: 'var(--tg-header)', borderBottom: '1px solid var(--tg-border)' }}
        >
          <h3 className="font-display text-base font-bold">Настройки DuckGram</h3>
          <button type="button" onClick={onClose} className="rounded-full p-1 cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          {/* Profile Preview Card */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenProfileEdit();
            }}
            className="flex w-full items-center gap-3.5 rounded-2xl p-3 text-left transition-colors cursor-pointer"
            style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)' }}
          >
            <DuckAvatar
              name={profile.name}
              avatarKind={profile.avatarKind}
              avatarValue={profile.avatarValue}
              size={54}
            />
            <div className="min-w-0 flex-1">
              <div className="truncate font-display text-base font-bold">{profile.name}</div>
              <div className="text-xs font-medium" style={{ color: 'var(--tg-text-muted)' }}>
                {profile.phone} · {profile.username}
              </div>
            </div>
            <span className="text-xs font-semibold" style={{ color: 'var(--tg-accent)' }}>
              Изм.
            </span>
          </button>

          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenThemeStudio();
              }}
              className="flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium transition-colors cursor-pointer"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <span className="flex items-center gap-3">
                <Palette className="h-[18px] w-[18px]" style={{ color: 'var(--tg-accent)' }} />
                <span>Цвета, темы и обои с уточками</span>
              </span>
              <ChevronRight className="h-4 w-4 opacity-50" />
            </button>

            <button
              type="button"
              onClick={onToggleDark}
              className="flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium transition-colors cursor-pointer"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <span className="flex items-center gap-3">
                {isDark ? (
                  <Sun className="h-[18px] w-[18px]" style={{ color: 'var(--tg-accent)' }} />
                ) : (
                  <Moon className="h-[18px] w-[18px]" style={{ color: 'var(--tg-accent)' }} />
                )}
                <span>Ночной режим DuckGram</span>
              </span>
              <span className="text-xs font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
                {isDark ? 'Вкл' : 'Выкл'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className="flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium transition-colors cursor-pointer"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <span className="flex items-center gap-3">
                {quackSound ? (
                  <Volume2 className="h-[18px] w-[18px]" style={{ color: 'var(--tg-accent)' }} />
                ) : (
                  <VolumeX className="h-[18px] w-[18px]" style={{ color: 'var(--tg-text-muted)' }} />
                )}
                <span>Звуки уведомлений и «кря»</span>
              </span>
              <span className="text-xs font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
                {quackSound ? 'Вкл' : 'Выкл'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTelegramAuth();
              }}
              className="mt-2 flex w-full items-center justify-between rounded-2xl p-3.5 text-left text-xs leading-relaxed transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--tg-bg)',
                border: '1px solid var(--tg-border)',
                color: 'var(--tg-text)',
              }}
            >
              <span className="flex items-start gap-3">
                <Shield className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--tg-accent)' }} />
                <span>
                  <strong>{tgConnected ? 'Telegram подключён' : 'Подключить реальный Telegram'}</strong>
                  <span className="mt-0.5 block" style={{ color: 'var(--tg-text-muted)' }}>
                    {tgConnected
                      ? 'Вы общаетесь через официальный протокол MTProto.'
                      : 'Войдите по номеру телефона (требуются TELEGRAM_API_ID и TELEGRAM_API_HASH на сервере).'}
                  </span>
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 opacity-50" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
