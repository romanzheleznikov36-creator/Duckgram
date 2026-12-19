import { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  LogOut,
  MoreVertical,
  Palette,
  PanelRight,
  Phone,
  Pin,
  Search,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Chat, Message } from '../types/messenger';
import { DuckAvatar, VerifiedDuckBadge } from './DuckIcons';

interface ChatHeaderProps {
  chat: Chat;
  isTyping: boolean;
  pinnedMessage?: Message;
  searchOpen: boolean;
  searchQuery: string;
  infoOpen: boolean;
  onBackMobile: () => void;
  onToggleSearch: (open: boolean) => void;
  onSearchQueryChange: (q: string) => void;
  onOpenCall: () => void;
  onOpenThemeStudio: () => void;
  onToggleInfo: () => void;
  onToggleMute: () => void;
  onClearHistory: () => void;
  onJumpToMessage: (messageId: string) => void;
  onUnpinMessage: () => void;
  onCloseChat?: () => void;
}

export function ChatHeader({
  chat,
  isTyping,
  pinnedMessage,
  searchOpen,
  searchQuery,
  infoOpen,
  onBackMobile,
  onToggleSearch,
  onSearchQueryChange,
  onOpenCall,
  onOpenThemeStudio,
  onToggleInfo,
  onToggleMute,
  onClearHistory,
  onJumpToMessage,
  onUnpinMessage,
  onCloseChat,
}: ChatHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, []);

  const subtitle = isTyping ? (
    <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: 'var(--tg-accent)' }}>
      <span>печатает</span>
      <span className="inline-flex items-center gap-0.5">
        <span className="typing-dot h-1 w-1 rounded-full" style={{ backgroundColor: 'var(--tg-accent)' }} />
        <span className="typing-dot h-1 w-1 rounded-full" style={{ backgroundColor: 'var(--tg-accent)' }} />
        <span className="typing-dot h-1 w-1 rounded-full" style={{ backgroundColor: 'var(--tg-accent)' }} />
      </span>
    </span>
  ) : chat.type === 'saved' ? (
    'Личное облако заметок'
  ) : chat.type === 'channel' ? (
    `${(chat.membersCount ?? 0).toLocaleString('ru-RU')} подписчиков`
  ) : chat.type === 'group' ? (
    `${chat.membersCount ?? chat.members?.length ?? 0} участников`
  ) : chat.type === 'bot' ? (
    'бот · отвечает на кря'
  ) : chat.online ? (
    <span style={{ color: 'var(--tg-online)' }}>в сети</span>
  ) : (
    chat.lastSeen ?? 'был(а) недавно'
  );

  return (
    <header
      className="liquid-glass z-20 mx-2.5 mt-2.5 flex flex-col shrink-0 overflow-visible rounded-[26px] sm:mx-4"
    >
      <div className="flex h-[58px] items-center justify-between gap-2 px-3 md:px-4">
        {/* Left: back + avatar + info */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <button
            type="button"
            onClick={() => (onCloseChat ? onCloseChat() : onBackMobile())}
            title="Назад к списку чатов"
            className="liquid-glass-pill liquid-press flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-2.5 lg:px-3 text-xs font-semibold whitespace-nowrap cursor-pointer"
            style={{ color: 'var(--tg-text)' }}
            aria-label="Назад к списку чатов"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden lg:inline">Назад</span>
          </button>

          <button
            type="button"
            onClick={onToggleInfo}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-1.5 py-1 text-left transition-colors cursor-pointer"
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <DuckAvatar
              name={chat.name}
              avatarKind={chat.avatarKind}
              avatarValue={chat.avatarValue}
              avatarBg={chat.avatarBg}
              size={42}
              online={chat.online}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h2 className="truncate font-display text-[15.5px] font-semibold leading-tight">
                  {chat.name}
                </h2>
                {chat.verified && <VerifiedDuckBadge />}
              </div>
              <div className="mt-0.5 truncate text-[12.5px]" style={{ color: 'var(--tg-text-muted)' }}>
                {subtitle}
              </div>
            </div>
          </button>
        </div>

        {/* Right: action icons */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleSearch(!searchOpen)}
            title="Поиск по сообщениям"
            className="flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer"
            style={{
              backgroundColor: searchOpen ? 'var(--tg-hover)' : 'transparent',
              color: searchOpen ? 'var(--tg-accent)' : 'var(--tg-text)',
            }}
            aria-label="Поиск в чате"
          >
            <Search className="h-[19px] w-[19px]" />
          </button>

          {chat.type !== 'channel' && chat.type !== 'saved' && (
            <button
              type="button"
              onClick={onOpenCall}
              title="Позвонить"
              className="flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer"
              style={{ color: 'var(--tg-text)' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              aria-label="Аудиозвонок"
            >
              <Phone className="h-[19px] w-[19px]" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenThemeStudio}
            title="Сменить цвета и уточек"
            className="liquid-glass-pill liquid-press hidden xl:flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap cursor-pointer"
            style={{ color: 'var(--tg-text)' }}
          >
            <Palette className="h-3.5 w-3.5" style={{ color: 'var(--tg-accent)' }} />
            <span>Цвета</span>
          </button>

          <button
            type="button"
            onClick={onToggleInfo}
            title="Информация о чате"
            className="hidden lg:flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer"
            style={{
              backgroundColor: infoOpen ? 'var(--tg-hover)' : 'transparent',
              color: infoOpen ? 'var(--tg-accent)' : 'var(--tg-text)',
            }}
            aria-label="Информация о чате"
          >
            <PanelRight className="h-[19px] w-[19px]" />
          </button>

          {onCloseChat && (
            <button
              type="button"
              onClick={onCloseChat}
              title="Выйти из чата"
              aria-label="Выйти из чата"
              className="liquid-glass-pill liquid-press hidden xl:flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold whitespace-nowrap cursor-pointer"
              style={{ color: 'var(--tg-text)' }}
            >
              <LogOut className="h-3.5 w-3.5" style={{ color: 'var(--tg-text-muted)' }} />
              <span>Выйти</span>
            </button>
          )}

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer"
              style={{ color: 'var(--tg-text)' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              aria-label="Ещё действия"
            >
              <MoreVertical className="h-[19px] w-[19px]" />
            </button>

            {menuOpen && (
              <div
                className="liquid-glass-strong anim-popover absolute right-0 top-11 z-40 w-52 overflow-hidden rounded-[22px] p-1.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenThemeStudio();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors cursor-pointer"
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <Palette className="h-4 w-4" style={{ color: 'var(--tg-accent)' }} />
                  <span>Цвета и уточки</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onToggleMute();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors cursor-pointer"
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  {chat.muted ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  <span>{chat.muted ? 'Включить уведомления' : 'Отключить звук'}</span>
                </button>
                {onCloseChat && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onCloseChat();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors cursor-pointer"
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <LogOut className="h-4 w-4" style={{ color: 'var(--tg-text-muted)' }} />
                    <span>Выйти из чата</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onClearHistory();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors cursor-pointer"
                  style={{ color: 'var(--tg-danger)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Очистить историю</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable In-Chat Search */}
      {searchOpen && (
        <div
          className="flex items-center gap-2 rounded-b-[26px] px-4 py-2"
          style={{
            borderTop: '1px solid var(--lg-rim-subtle)',
          }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--tg-text-soft)' }} />
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Поиск по сообщениям в этом чате…"
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: 'var(--tg-text)' }}
          />
          <button
            type="button"
            onClick={() => {
              onSearchQueryChange('');
              onToggleSearch(false);
            }}
            className="rounded-full p-1 cursor-pointer"
            style={{ color: 'var(--tg-text-muted)' }}
            aria-label="Закрыть поиск"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Pinned Message Bar */}
      {pinnedMessage && (
        <div
          className="flex items-center justify-between gap-3 rounded-b-[26px] px-4 py-1.5"
          style={{
            borderTop: '1px solid var(--lg-rim-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => onJumpToMessage(pinnedMessage.id)}
            className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
          >
            <Pin className="h-3.5 w-3.5 shrink-0 rotate-45" style={{ color: 'var(--tg-accent)' }} />
            <div className="min-w-0 flex-1">
              <div className="text-[11.5px] font-semibold" style={{ color: 'var(--tg-accent)' }}>
                Закреплённое сообщение
              </div>
              <div className="truncate text-[12.5px]" style={{ color: 'var(--tg-text-muted)' }}>
                {pinnedMessage.kind === 'sticker'
                  ? 'Стикер с уточкой'
                  : pinnedMessage.text || 'Вложение'}
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={onUnpinMessage}
            className="rounded-full p-1 cursor-pointer"
            style={{ color: 'var(--tg-text-soft)' }}
            title="Открепить"
            aria-label="Открепить сообщение"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </header>
  );
}
