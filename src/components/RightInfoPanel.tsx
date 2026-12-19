import { useState } from 'react';
import { Bell, BellOff, Palette, Trash2, Users, X, Image as ImageIcon, Sticker } from 'lucide-react';
import type { Chat, Message, ThemeSettings } from '../types/messenger';
import { findStickerById } from '../data/stickers';
import { DUCK_THEMES } from '../data/themes';
import { DuckAvatar, DuckSvgSticker, VerifiedDuckBadge } from './DuckIcons';

interface RightInfoPanelProps {
  chat: Chat;
  messages: Message[];
  themeSettings: ThemeSettings;
  onClose: () => void;
  onToggleMute: () => void;
  onClearHistory: () => void;
  onDeleteChat: () => void;
  onSelectThemePreset: (presetId: string) => void;
  onOpenThemeStudio: () => void;
  onPreviewImage: (url: string) => void;
}

export function RightInfoPanel({
  chat,
  messages,
  themeSettings,
  onClose,
  onToggleMute,
  onClearHistory,
  onDeleteChat,
  onSelectThemePreset,
  onOpenThemeStudio,
  onPreviewImage,
}: RightInfoPanelProps) {
  const [tab, setTab] = useState<'stickers' | 'media' | 'members'>('stickers');

  const stickerMessages = messages.filter((m) => m.kind === 'sticker' && m.stickerId);
  const mediaMessages = messages.filter((m) => m.kind === 'image' && m.imageUrl);

  return (
    <aside
      className="anim-drawer-right hidden h-full w-[310px] shrink-0 flex-col xl:flex overflow-hidden"
      style={{
        backgroundColor: 'var(--tg-sidebar)',
        borderLeft: '1px solid var(--tg-border)',
      }}
    >
      {/* Top Bar */}
      <div
        className="flex h-[62px] shrink-0 items-center justify-between px-4"
        style={{
          backgroundColor: 'var(--tg-header)',
          borderBottom: '1px solid var(--tg-border)',
        }}
      >
        <h3 className="font-display text-[15px] font-semibold">Информация</h3>
        <button
          type="button"
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-full cursor-pointer"
          style={{ color: 'var(--tg-text)' }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          aria-label="Закрыть информацию"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5 tg-scroll">
        {/* Profile Header */}
        <div className="flex flex-col items-center text-center">
          <DuckAvatar
            name={chat.name}
            avatarKind={chat.avatarKind}
            avatarValue={chat.avatarValue}
            avatarBg={chat.avatarBg}
            size={84}
            online={chat.online}
          />
          <div className="mt-3 flex items-center gap-1.5">
            <h4 className="font-display text-lg font-bold">{chat.name}</h4>
            {chat.verified && <VerifiedDuckBadge />}
          </div>
          {chat.username && (
            <div className="text-xs font-medium" style={{ color: 'var(--tg-accent)' }}>
              {chat.username}
            </div>
          )}
          <p className="mt-2 text-[13px] leading-relaxed" style={{ color: 'var(--tg-text-muted)' }}>
            {chat.bio}
          </p>
        </div>

        {/* Notifications Toggle */}
        <button
          type="button"
          onClick={onToggleMute}
          className="flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer"
          style={{
            backgroundColor: 'var(--tg-surface)',
            border: '1px solid var(--tg-border)',
          }}
        >
          <span className="flex items-center gap-2.5">
            {chat.muted ? (
              <BellOff className="h-4 w-4" style={{ color: 'var(--tg-text-soft)' }} />
            ) : (
              <Bell className="h-4 w-4" style={{ color: 'var(--tg-accent)' }} />
            )}
            <span>Уведомления</span>
          </span>
          <span className="text-xs font-semibold" style={{ color: chat.muted ? 'var(--tg-text-soft)' : 'var(--tg-accent)' }}>
            {chat.muted ? 'Выкл' : 'Вкл'}
          </span>
        </button>

        {/* Quick Color Switcher */}
        <div
          className="rounded-2xl p-3.5"
          style={{
            backgroundColor: 'var(--tg-surface)',
            border: '1px solid var(--tg-border)',
          }}
        >
          <div className="mb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
              <Palette className="h-3.5 w-3.5" style={{ color: 'var(--tg-accent)' }} />
              Цвет и уточки
            </span>
            <button
              type="button"
              onClick={onOpenThemeStudio}
              className="text-xs font-semibold cursor-pointer hover:underline"
              style={{ color: 'var(--tg-accent)' }}
            >
              Ещё
            </button>
          </div>
          <div className="grid grid-cols-6 gap-2">
            {DUCK_THEMES.map((theme) => {
              const active = themeSettings.presetId === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onSelectThemePreset(theme.id)}
                  title={theme.name}
                  className="h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer"
                  style={{
                    background: `linear-gradient(135deg, ${theme.previewSwatches[0]} 0%, ${theme.previewSwatches[2]} 100%)`,
                    borderColor: active ? 'var(--tg-text)' : 'rgba(255,255,255,0.8)',
                  }}
                  aria-label={theme.name}
                />
              );
            })}
          </div>
        </div>

        {/* Shared Tabs */}
        <div>
          <div
            className="flex items-center gap-1 pb-2"
            style={{ borderBottom: '1px solid var(--tg-border)' }}
          >
            <button
              type="button"
              onClick={() => setTab('stickers')}
              className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: tab === 'stickers' ? 'var(--tg-hover)' : 'transparent',
                color: tab === 'stickers' ? 'var(--tg-accent)' : 'var(--tg-text-muted)',
              }}
            >
              <Sticker className="h-3.5 w-3.5" />
              Стикеры
            </button>
            <button
              type="button"
              onClick={() => setTab('media')}
              className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: tab === 'media' ? 'var(--tg-hover)' : 'transparent',
                color: tab === 'media' ? 'var(--tg-accent)' : 'var(--tg-text-muted)',
              }}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Фото
            </button>
            {chat.members && chat.members.length > 0 && (
              <button
                type="button"
                onClick={() => setTab('members')}
                className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: tab === 'members' ? 'var(--tg-hover)' : 'transparent',
                  color: tab === 'members' ? 'var(--tg-accent)' : 'var(--tg-text-muted)',
                }}
              >
                <Users className="h-3.5 w-3.5" />
                Люди
              </button>
            )}
          </div>

          <div className="mt-3">
            {tab === 'stickers' &&
              (stickerMessages.length === 0 ? (
                <p className="py-6 text-center text-xs" style={{ color: 'var(--tg-text-muted)' }}>
                  В этом чате пока нет стикеров с уточками.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {stickerMessages.map((m) => {
                    const st = findStickerById(m.stickerId);
                    if (!st) return null;
                    return (
                      <div
                        key={m.id}
                        title={st.title}
                        className="flex aspect-square items-center justify-center overflow-hidden rounded-xl p-1"
                        style={{ backgroundColor: 'var(--tg-surface)', border: '1px solid var(--tg-border)' }}
                      >
                        {st.source === 'image' && st.imageUrl ? (
                          <img src={st.imageUrl} alt={st.title} className="h-full w-full rounded-lg object-cover" />
                        ) : (
                          <DuckSvgSticker variant={st.svgVariant ?? 'laugh'} size={62} />
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}

            {tab === 'media' &&
              (mediaMessages.length === 0 ? (
                <p className="py-6 text-center text-xs" style={{ color: 'var(--tg-text-muted)' }}>
                  Прикреплённых фотографий пока нет.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {mediaMessages.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onPreviewImage(m.imageUrl!)}
                      className="overflow-hidden rounded-xl cursor-pointer"
                    >
                      <img src={m.imageUrl} alt="Медиа" className="h-24 w-full object-cover" />
                    </button>
                  ))}
                </div>
              ))}

            {tab === 'members' && (
              <div className="space-y-2">
                {(chat.members ?? []).map((member) => (
                  <div
                    key={member.name}
                    className="flex items-center gap-2.5 rounded-xl px-2 py-1.5"
                  >
                    <DuckAvatar
                      name={member.name}
                      avatarKind="monogram"
                      avatarValue={member.name}
                      avatarBg="var(--tg-accent)"
                      size={36}
                      online={member.online}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-semibold">{member.name}</div>
                      <div className="text-[11px]" style={{ color: 'var(--tg-text-muted)' }}>
                        {member.role}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Danger Zone */}
        <div className="space-y-1.5 pt-2" style={{ borderTop: '1px solid var(--tg-border)' }}>
          <button
            type="button"
            onClick={onClearHistory}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors cursor-pointer"
            style={{ color: 'var(--tg-danger)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Trash2 className="h-4 w-4" />
            <span>Очистить историю</span>
          </button>
          {chat.id !== 'saved' && (
            <button
              type="button"
              onClick={onDeleteChat}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors cursor-pointer"
              style={{ color: 'var(--tg-danger)' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Trash2 className="h-4 w-4" />
              <span>Удалить чат</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
