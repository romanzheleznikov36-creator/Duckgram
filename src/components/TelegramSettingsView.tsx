import { useState } from 'react';
import {
  Bell,
  ChevronRight,
  Database,
  Globe,
  Lock,
  LogOut,
  Moon,
  Palette,
  Shield,
  Sticker,
  Sun,
  User,
  Volume2,
  X,
} from 'lucide-react';
import type { ThemeSettings, UserProfile } from '../types/messenger';
import { DUCK_THEMES, PATTERN_OPTIONS } from '../data/themes';
import { STICKER_PACKS } from '../data/stickers';
import { DuckAvatar, DuckSvgSticker } from './DuckIcons';

type SettingsSection = 'main' | 'notifications' | 'privacy' | 'appearance' | 'data' | 'language';

interface TelegramSettingsViewProps {
  profile: UserProfile;
  themeSettings: ThemeSettings;
  isDark: boolean;
  tgConnected: boolean;
  messageFontSize: number;
  notificationsEnabled: boolean;
  messagePreview: boolean;
  language: string;
  installedPackIds?: string[];
  onChangeTheme: (next: ThemeSettings) => void;
  onChangeFontSize: (px: number) => void;
  onToggleNotifications: () => void;
  onToggleMessagePreview: () => void;
  onChangeLanguage: (lang: string) => void;
  onOpenProfileEdit: () => void;
  onOpenStickerPacks: () => void;
  onOpenFullThemeStudio: () => void;
  onOpenTelegramAuth: () => void;
  onOpenLink?: (url: string, title?: string) => void;
  onResetDemoData: () => void;
  onLogout: () => void;
  onClose: () => void;
}

export function TelegramSettingsView({
  profile,
  themeSettings,
  isDark,
  tgConnected,
  messageFontSize,
  notificationsEnabled,
  messagePreview,
  language,
  installedPackIds = ['duck-premium', 'duck-emotions', 'duck-daily'],
  onChangeTheme,
  onChangeFontSize,
  onToggleNotifications,
  onToggleMessagePreview,
  onChangeLanguage,
  onOpenProfileEdit,
  onOpenStickerPacks,
  onOpenFullThemeStudio,
  onOpenTelegramAuth,
  onOpenLink,
  onResetDemoData,
  onLogout,
  onClose,
}: TelegramSettingsViewProps) {
  const [section, setSection] = useState<SettingsSection>('main');
  const [lastSeen, setLastSeen] = useState<'all' | 'contacts' | 'nobody'>('all');
  const [photoVisibility, setPhotoVisibility] = useState<'all' | 'contacts'>('all');

  const totalInstalledStickers = STICKER_PACKS.filter((p) => installedPackIds.includes(p.id)).reduce(
    (sum, p) => sum + p.stickers.length,
    0
  );
  const totalStickers = STICKER_PACKS.reduce((sum, p) => sum + p.stickers.length, 0);

  const sectionTitle: Record<SettingsSection, string> = {
    main: 'Настройки',
    notifications: 'Уведомления и звуки',
    privacy: 'Конфиденциальность',
    appearance: 'Оформление и уточки',
    data: 'Данные и память',
    language: 'Язык',
  };

  return (
    <>
      <div className="fixed inset-0 z-[24]" onClick={onClose} aria-hidden="true" />

      <div className="ios-dock-popover-wrap">
        <div
          className="liquid-glass-strong ios-dock-popover anim-dock-popover"
          style={{ color: 'var(--tg-text)' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Compact Pinned Header */}
          <div
            className="flex h-[50px] shrink-0 items-center justify-between px-4"
            style={{ borderBottom: '1px solid var(--lg-rim-subtle)' }}
          >
            <div className="flex items-center gap-2 min-w-0">
              {section !== 'main' && (
                <button
                  type="button"
                  onClick={() => setSection('main')}
                  className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--lg-surface-input)', color: 'var(--tg-text)' }}
                >
                  ← Назад
                </button>
              )}
              <h3 className="font-display text-[15px] font-bold truncate">{sectionTitle[section]}</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full cursor-pointer"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              aria-label="Закрыть настройки"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 tg-scroll">
          {section === 'main' && (
            <>
              {/* Profile Card (Telegram style) */}
              <div
                className="rounded-2xl p-3.5"
                style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)' }}
              >
                <div className="flex items-center gap-3.5">
                  <DuckAvatar
                    name={profile.name || 'DuckGram'}
                    avatarKind={profile.avatarKind}
                    avatarValue={profile.avatarValue}
                    size={60}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-display text-[17px] font-bold">
                      {profile.name || 'Аккаунт DuckGram'}
                    </div>
                    {profile.phone && (
                      <div className="truncate text-xs font-medium tabular-nums" style={{ color: 'var(--tg-text-muted)' }}>
                        {profile.phone}
                      </div>
                    )}
                    {profile.username && (
                      <button
                        type="button"
                        onClick={() => {
                          const clean = profile.username.replace(/^@+/, '');
                          onOpenLink?.(`https://t.me/${clean}`, `@${clean}`);
                        }}
                        className="truncate text-xs font-semibold hover:underline cursor-pointer"
                        style={{ color: 'var(--tg-accent)' }}
                      >
                        {profile.username}
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenProfileEdit();
                    }}
                    title="Редактировать профиль"
                    className="shrink-0 flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--tg-surface)',
                      border: '1px solid var(--tg-border)',
                    }}
                  >
                    <User className="h-3.5 w-3.5" />
                    <span>Изм.</span>
                  </button>
                </div>
                {profile.bio && (
                  <p
                    className="mt-2.5 border-t pt-2 text-xs leading-relaxed"
                    style={{ borderColor: 'var(--tg-border)', color: 'var(--tg-text-muted)' }}
                  >
                    {profile.bio}
                  </p>
                )}
              </div>

              {/* Linked Duck Sticker Packs Card */}
              <div
                className="rounded-2xl p-3.5"
                style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)' }}
              >
                <div className="mb-2.5 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold" style={{ color: 'var(--tg-text)' }}>
                      Стикерпаки аккаунта
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--tg-text-muted)' }}>
                      Подключено {installedPackIds.length} из {STICKER_PACKS.length} паков ({totalInstalledStickers}/{totalStickers} шт.)
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenStickerPacks();
                    }}
                    className="rounded-full px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                    style={{ backgroundColor: 'var(--tg-accent)', color: 'var(--tg-accent-text)' }}
                  >
                    Открыть
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {STICKER_PACKS.map((pack) => {
                    const cover = pack.stickers.find((s) => s.id === pack.coverStickerId) ?? pack.stickers[0];
                    const installed = installedPackIds.includes(pack.id);
                    return (
                      <button
                        key={pack.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenStickerPacks();
                        }}
                        className="flex flex-col items-center gap-1 rounded-xl p-2 text-center transition-colors cursor-pointer"
                        style={{
                          backgroundColor: 'var(--tg-surface)',
                          border: installed ? '1.5px solid var(--tg-accent)' : '1px solid var(--tg-border)',
                          opacity: installed ? 1 : 0.65,
                        }}
                      >
                        <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-lg">
                          {cover?.source === 'image' && cover.imageUrl ? (
                            <img src={cover.imageUrl} alt={pack.name} className="h-full w-full object-cover" />
                          ) : cover?.svgVariant ? (
                            <DuckSvgSticker variant={cover.svgVariant} size={42} />
                          ) : (
                            <span className="text-2xl">{pack.iconEmoji}</span>
                          )}
                        </div>
                        <span className="line-clamp-1 w-full text-[11px] font-bold leading-tight">
                          {pack.name}
                        </span>
                        <span className="text-[10px]" style={{ color: installed ? 'var(--tg-accent)' : 'var(--tg-text-muted)' }}>
                          {installed ? `${pack.stickers.length} шт.` : 'Отключён'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Menu Rows */}
              <div className="space-y-0.5">
                {[
                  {
                    icon: Bell,
                    label: 'Уведомления и звуки',
                    meta: notificationsEnabled ? 'Вкл' : 'Выкл',
                    action: () => setSection('notifications'),
                  },
                  {
                    icon: Lock,
                    label: 'Конфиденциальность',
                    meta: tgConnected ? 'MTProto' : 'Локально',
                    action: () => setSection('privacy'),
                  },
                  {
                    icon: Palette,
                    label: 'Оформление и уточки',
                    meta: `${messageFontSize} px`,
                    action: () => setSection('appearance'),
                    accent: true,
                  },
                  {
                    icon: Sticker,
                    label: 'Стикерпаки и эмодзи',
                    meta: `${installedPackIds.length} ${installedPackIds.length === 1 ? 'пак' : installedPackIds.length < 5 ? 'пака' : 'паков'} · ${totalInstalledStickers} шт.`,
                    action: () => {
                      onClose();
                      onOpenStickerPacks();
                    },
                  },
                  {
                    icon: Database,
                    label: 'Данные и память',
                    meta: 'Браузер',
                    action: () => setSection('data'),
                  },
                  {
                    icon: Globe,
                    label: 'Язык',
                    meta: language,
                    action: () => setSection('language'),
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={item.action}
                      className="flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium transition-colors cursor-pointer"
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <span className="flex items-center gap-3">
                        <Icon
                          className="h-[18px] w-[18px]"
                          style={{ color: item.accent ? 'var(--tg-accent)' : 'var(--tg-text-muted)' }}
                        />
                        <span>{item.label}</span>
                      </span>
                      <span className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--tg-text-muted)' }}>
                        <span>{item.meta}</span>
                        <ChevronRight className="h-4 w-4 opacity-50" />
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Telegram Connection Row */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTelegramAuth();
                }}
                className="flex w-full items-center justify-between rounded-2xl p-3.5 text-left text-xs transition-colors cursor-pointer"
                style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)' }}
              >
                <span className="flex items-center gap-3">
                  <Shield className="h-4 w-4 shrink-0" style={{ color: tgConnected ? '#15803D' : 'var(--tg-accent)' }} />
                  <span>
                    <strong className="block text-[13px]">
                      {tgConnected ? 'Telegram аккаунт подключён' : 'Подключить реальный Telegram'}
                    </strong>
                    <span style={{ color: 'var(--tg-text-muted)' }}>
                      {tgConnected
                        ? 'Диалоги и сообщения синхронизируются через MTProto.'
                        : 'Войдите по номеру телефона и коду подтверждения.'}
                    </span>
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 opacity-50" />
              </button>

              {/* Official Telegram Rules & Documentation Links (open in built-in browser) */}
              <div
                className="rounded-2xl p-3 space-y-1.5"
                style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)' }}
              >
                <div className="px-1 text-[11px] font-bold" style={{ color: 'var(--tg-text-muted)' }}>
                  Правила и справка Telegram
                </div>
                <div className="grid grid-cols-1 gap-0.5">
                  {[
                    { label: 'Условия использования Telegram', url: 'https://telegram.org/tos' },
                    { label: 'Политика конфиденциальности', url: 'https://telegram.org/privacy' },
                    { label: 'Вопросы и ответы (FAQ)', url: 'https://telegram.org/faq' },
                  ].map((doc) => (
                    <button
                      key={doc.url}
                      type="button"
                      onClick={() => onOpenLink?.(doc.url, doc.label)}
                      className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors cursor-pointer"
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <span>{doc.label}</span>
                      <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Logout back to Login screen */}
              <button
                type="button"
                onClick={onLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-colors cursor-pointer"
                style={{ color: 'var(--tg-danger)' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <LogOut className="h-4 w-4" />
                <span>Выйти и очистить данные</span>
              </button>
            </>
          )}

          {section === 'notifications' && (
            <div className="space-y-2">
              {[
                {
                  label: 'Уведомления о сообщениях',
                  desc: 'Показывать новые сообщения в окне DuckGram',
                  value: notificationsEnabled,
                  toggle: onToggleNotifications,
                },
                {
                  label: 'Текст сообщения в уведомлении',
                  desc: 'Отображать превью текста и стикеров',
                  value: messagePreview,
                  toggle: onToggleMessagePreview,
                },
                {
                  label: 'Утиный звук «кря»',
                  desc: 'Лёгкий звуковой сигнал при отправке',
                  value: themeSettings.quackSound,
                  toggle: () => onChangeTheme({ ...themeSettings, quackSound: !themeSettings.quackSound }),
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-3 rounded-2xl px-4 py-3"
                  style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)' }}
                >
                  <div>
                    <div className="text-sm font-semibold">{row.label}</div>
                    <div className="text-xs" style={{ color: 'var(--tg-text-muted)' }}>
                      {row.desc}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={row.toggle}
                    className="relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer"
                    style={{
                      backgroundColor: row.value ? 'var(--tg-accent)' : 'var(--tg-border-strong)',
                    }}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        row.value ? 'left-[22px]' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>
              ))}
              <div className="flex items-center gap-2 pt-2 text-xs" style={{ color: 'var(--tg-text-muted)' }}>
                <Volume2 className="h-4 w-4" />
                <span>Настройки сохраняются автоматически.</span>
              </div>
            </div>
          )}

          {section === 'privacy' && (
            <div className="space-y-4">
              <div
                className="rounded-2xl p-4 space-y-2.5"
                style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)' }}
              >
                <div className="text-sm font-semibold">Кто видит время последнего визита</div>
                <div className="flex gap-1.5">
                  {[
                    { id: 'all' as const, label: 'Все' },
                    { id: 'contacts' as const, label: 'Контакты' },
                    { id: 'nobody' as const, label: 'Никто' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLastSeen(opt.id)}
                      className="flex-1 rounded-xl py-2 text-xs font-semibold cursor-pointer"
                      style={{
                        backgroundColor: lastSeen === opt.id ? 'var(--tg-accent)' : 'var(--tg-surface)',
                        color: lastSeen === opt.id ? 'var(--tg-accent-text)' : 'var(--tg-text)',
                        border: '1px solid var(--tg-border)',
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className="rounded-2xl p-4 space-y-2.5"
                style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)' }}
              >
                <div className="text-sm font-semibold">Фотография профиля</div>
                <div className="flex gap-1.5">
                  {[
                    { id: 'all' as const, label: 'Все' },
                    { id: 'contacts' as const, label: 'Только контакты' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPhotoVisibility(opt.id)}
                      className="flex-1 rounded-xl py-2 text-xs font-semibold cursor-pointer"
                      style={{
                        backgroundColor: photoVisibility === opt.id ? 'var(--tg-accent)' : 'var(--tg-surface)',
                        color: photoVisibility === opt.id ? 'var(--tg-accent-text)' : 'var(--tg-text)',
                        border: '1px solid var(--tg-border)',
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className="rounded-2xl p-4 text-xs leading-relaxed space-y-1.5"
                style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)', color: 'var(--tg-text-muted)' }}
              >
                <div className="font-bold" style={{ color: 'var(--tg-text)' }}>
                  Активная сессия и правила Telegram
                </div>
                <p>
                  {tgConnected
                    ? 'Подключён официальный протокол MTProto 2.0. Токен сессии хранится только в оперативной памяти.'
                    : 'Для синхронизации чатов и изменения реального @username выполните вход по номеру телефона Telegram.'}
                </p>
                <p>
                  Лимиты Telegram: имя — 1–64 символа, фамилия — до 64, «О себе» — до 70, @username — 5–32 латинских символа, цифры и _.
                </p>
              </div>
            </div>
          )}

          {section === 'appearance' && (
            <div className="space-y-4">
              {/* Message Font Size Slider */}
              <div
                className="rounded-2xl p-4"
                style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)' }}
              >
                <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                  <span>Размер текста сообщений</span>
                  <span className="tabular-nums">{messageFontSize} px</span>
                </div>
                <input
                  type="range"
                  min={13}
                  max={18}
                  step={1}
                  value={messageFontSize}
                  onChange={(e) => onChangeFontSize(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>

              {/* Light / Dark Mode Switch */}
              <button
                type="button"
                onClick={() =>
                  onChangeTheme({
                    ...themeSettings,
                    presetId: isDark ? 'classic-duck' : 'night-duck',
                    customAccent: undefined,
                    customWallpaperBg: undefined,
                    customBubbleOut: undefined,
                  })
                }
                className="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)' }}
              >
                <span className="flex items-center gap-2.5">
                  {isDark ? <Sun className="h-4 w-4" style={{ color: 'var(--tg-accent)' }} /> : <Moon className="h-4 w-4" style={{ color: 'var(--tg-accent)' }} />}
                  <span>{isDark ? 'Включить светлую тему' : 'Включить ночной режим'}</span>
                </span>
              </button>

              {/* Quick Color Themes */}
              <div>
                <div className="mb-2 text-xs font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
                  Цветовые темы с уточками
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {DUCK_THEMES.map((t) => {
                    const active = themeSettings.presetId === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() =>
                          onChangeTheme({
                            ...themeSettings,
                            presetId: t.id,
                            customAccent: undefined,
                            customWallpaperBg: undefined,
                            customBubbleOut: undefined,
                          })
                        }
                        className="flex items-center gap-2.5 rounded-xl p-2.5 text-left text-xs font-bold cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--tg-hover)' : 'var(--tg-bg)',
                          border: active ? `2px solid ${t.vars.accent}` : '1px solid var(--tg-border)',
                        }}
                      >
                        <span
                          className="h-6 w-6 shrink-0 rounded-full border border-white"
                          style={{
                            background: `linear-gradient(135deg, ${t.previewSwatches[0]} 0%, ${t.previewSwatches[2]} 100%)`,
                          }}
                        />
                        <span className="truncate">{t.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Wallpaper Pattern */}
              <div>
                <div className="mb-2 text-xs font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
                  Узор обоев с уточками
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {PATTERN_OPTIONS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onChangeTheme({ ...themeSettings, patternStyle: p.id })}
                      className="rounded-xl px-3 py-2 text-left text-xs font-semibold cursor-pointer"
                      style={{
                        backgroundColor: themeSettings.patternStyle === p.id ? 'var(--tg-active-chat)' : 'var(--tg-bg)',
                        color: themeSettings.patternStyle === p.id ? 'var(--tg-active-chat-text)' : 'var(--tg-text)',
                        border: '1px solid var(--tg-border)',
                      }}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullThemeStudio();
                }}
                className="w-full rounded-xl py-2.5 text-sm font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--tg-accent)', color: 'var(--tg-accent-text)' }}
              >
                Открыть полную студию цветов
              </button>
            </div>
          )}

          {section === 'data' && (
            <div className="space-y-3">
              <div
                className="rounded-2xl p-4 text-xs leading-relaxed"
                style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)', color: 'var(--tg-text-muted)' }}
              >
                <div className="mb-1 text-sm font-bold" style={{ color: 'var(--tg-text)' }}>
                  Локальное хранилище браузера
                </div>
                Здесь сохраняются ваши стикерпаки, выбранные темы уточек, размер шрифта и локальные переписки.
              </div>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  onClose();
                }}
                className="w-full rounded-xl py-2.5 text-sm font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--tg-bg)',
                  color: 'var(--tg-danger)',
                  border: '1px solid var(--tg-border)',
                }}
              >
                Сбросить локальные чаты и кэш
              </button>
            </div>
          )}

          {section === 'language' && (
            <div className="space-y-1.5">
              {['Русский', 'English', 'Українська'].map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onChangeLanguage(lang)}
                  className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold cursor-pointer"
                  style={{
                    backgroundColor: language === lang ? 'var(--tg-active-chat)' : 'var(--tg-bg)',
                    color: language === lang ? 'var(--tg-active-chat-text)' : 'var(--tg-text)',
                    border: '1px solid var(--tg-border)',
                  }}
                >
                  <span>{lang}</span>
                  {language === lang && <span className="text-xs">Выбран</span>}
                </button>
              ))}
            </div>
          )}
        </div>
        </div>
      </div>
    </>
  );
}
