import { useState, useRef, useEffect } from 'react';
import {
  Archive,
  Check,
  CheckCheck,
  Menu,
  MessageSquarePlus,
  MoreVertical,
  Palette,
  Pin,
  Search,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  X,
  Megaphone,
  ArrowLeft,
} from 'lucide-react';
import type { Chat, DuckStory, FolderId, Message } from '../types/messenger';
import { findStickerById } from '../data/stickers';
import { DuckAvatar, VerifiedDuckBadge } from './DuckIcons';

interface SidebarProps {
  chats: Chat[];
  stories: DuckStory[];
  messages: Record<string, Message[]>;
  activeChatId: string | null;
  activeFolder: FolderId;
  searchQuery: string;
  typingChatId: string | null;
  showArchive: boolean;
  onSelectFolder: (f: FolderId) => void;
  onSearchChange: (q: string) => void;
  onSelectChat: (id: string) => void;
  onOpenStory: (storyId: string) => void;
  onToggleArchiveView: (show: boolean) => void;
  onOpenMenu: () => void;
  onOpenThemeStudio: () => void;
  onOpenCreateModal: (type: 'private' | 'group' | 'channel') => void;
  onChatAction: (chatId: string, action: 'pin' | 'mute' | 'archive' | 'read' | 'delete') => void;
  hasBottomDock?: boolean;
}

const FOLDERS: { id: FolderId; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'private', label: 'Личные' },
  { id: 'groups', label: 'Группы' },
  { id: 'channels', label: 'Каналы' },
  { id: 'ducks', label: 'Утиные' },
];

export function Sidebar({
  chats,
  stories,
  messages,
  activeChatId,
  activeFolder,
  searchQuery,
  typingChatId,
  showArchive,
  onSelectFolder,
  onSearchChange,
  onSelectChat,
  onOpenStory,
  onToggleArchiveView,
  onOpenMenu,
  onOpenThemeStudio,
  onOpenCreateModal,
  onChatAction,
  hasBottomDock = true,
}: SidebarProps) {
  const [fabOpen, setFabOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ chatId: string; x: number; y: number } | null>(null);
  const fabRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeAll = (e: MouseEvent) => {
      if (fabRef.current && !fabRef.current.contains(e.target as Node)) {
        setFabOpen(false);
      }
      setContextMenu(null);
    };
    window.addEventListener('click', closeAll);
    return () => window.removeEventListener('click', closeAll);
  }, []);

  const archivedCount = chats.filter((c) => c.archived).length;
  const archivedUnread = chats.filter((c) => c.archived).reduce((acc, c) => acc + c.unreadCount, 0);

  const visibleChats = chats
    .filter((c) => (showArchive ? Boolean(c.archived) : !c.archived))
    .filter((c) => (showArchive || activeFolder === 'all' ? true : c.folders.includes(activeFolder)))
    .filter((c) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.username ?? '').toLowerCase().includes(q) ||
        (messages[c.id] ?? []).some((m) => (m.text ?? '').toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return 0;
    });

  const getFolderUnread = (id: FolderId) => {
    if (id === 'all') {
      return chats.filter((c) => !c.archived).reduce((sum, c) => sum + c.unreadCount, 0);
    }
    return chats
      .filter((c) => !c.archived && c.folders.includes(id))
      .reduce((sum, c) => sum + c.unreadCount, 0);
  };

  const getPreview = (chat: Chat) => {
    if (typingChatId === chat.id) {
      return { text: 'печатает…', isTyping: true, isDraft: false, lastMsg: undefined };
    }
    if (chat.draft && chat.id !== activeChatId) {
      return { text: chat.draft, isTyping: false, isDraft: true, lastMsg: undefined };
    }
    const list = messages[chat.id] ?? [];
    const last = list[list.length - 1];
    if (!last) return { text: 'Пока нет сообщений', isTyping: false, isDraft: false, lastMsg: undefined };
    if (last.kind === 'sticker') {
      const st = findStickerById(last.stickerId);
      return {
        text: `Стикер: ${st?.title ?? 'Уточка'}`,
        isTyping: false,
        isDraft: false,
        lastMsg: last,
      };
    }
    if (last.kind === 'image') {
      return { text: last.text ? `Фото: ${last.text}` : 'Фотография', isTyping: false, isDraft: false, lastMsg: last };
    }
    if (last.kind === 'voice') {
      return { text: `Голосовое · 0:0${last.voiceDuration ?? 5}`, isTyping: false, isDraft: false, lastMsg: last };
    }
    return { text: last.text ?? '', isTyping: false, isDraft: false, lastMsg: last };
  };

  return (
    <aside
      className="liquid-glass relative flex h-full w-full flex-col select-none md:w-[340px] lg:w-[366px] shrink-0 md:rounded-[28px] overflow-hidden"
    >
      {/* Top Bar */}
      <div className="flex items-center gap-2.5 px-3 pt-2.5 pb-2">
        {showArchive ? (
          <button
            type="button"
            onClick={() => onToggleArchiveView(false)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer"
            style={{ color: 'var(--tg-text)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            aria-label="Назад к чатам"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenMenu}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer"
            style={{ color: 'var(--tg-text)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            aria-label="Открыть меню"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        {showArchive ? (
          <div className="flex-1 font-display text-lg font-semibold truncate">Архив чатов</div>
        ) : (
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--tg-text-soft)' }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Поиск в DuckGram"
              className="liquid-input h-10 w-full rounded-full pl-10 pr-9 text-sm outline-none"
              style={{
                color: 'var(--tg-text)',
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 cursor-pointer"
                style={{ color: 'var(--tg-text-muted)' }}
                aria-label="Очистить поиск"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onOpenThemeStudio}
          title="Цвета и уточки"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer"
          style={{ color: 'var(--tg-accent)' }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          aria-label="Настроить цвета и уточек"
        >
          <Palette className="h-5 w-5" />
        </button>
      </div>

      {/* Telegram Duck Stories Strip */}
      {!showArchive && !searchQuery && stories.length > 0 && (
        <div
          className="flex items-center gap-3 overflow-x-auto px-3.5 py-2 tg-scroll"
          style={{ borderBottom: '1px solid var(--tg-border)' }}
        >
          {stories.map((story) => (
            <button
              key={story.id}
              type="button"
              onClick={() => onOpenStory(story.id)}
              className="flex w-[54px] shrink-0 flex-col items-center gap-1 cursor-pointer group"
            >
              <div
                className="flex h-[50px] w-[50px] items-center justify-center rounded-full p-[2.5px] transition-transform group-hover:scale-105"
                style={{
                  background: story.viewed
                    ? 'var(--tg-border-strong)'
                    : 'linear-gradient(135deg, #FACC15 0%, #F97316 55%, #EA580C 100%)',
                }}
              >
                <div
                  className="h-full w-full overflow-hidden rounded-full border-2"
                  style={{ borderColor: 'var(--tg-sidebar)' }}
                >
                  <img
                    src={story.avatarUrl}
                    alt={story.authorName}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <span
                className="w-full truncate text-center text-[11px] font-medium leading-none"
                style={{ color: story.viewed ? 'var(--tg-text-soft)' : 'var(--tg-text)' }}
              >
                {story.authorName}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Folder Tabs */}
      {!showArchive && (
        <div
          className="flex items-center gap-1 overflow-x-auto px-2.5 pb-0.5 tg-scroll"
          style={{ borderBottom: '1px solid var(--tg-border)' }}
        >
          {FOLDERS.map((folder) => {
            const active = activeFolder === folder.id;
            const unread = getFolderUnread(folder.id);
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => onSelectFolder(folder.id)}
                className="relative flex shrink-0 items-center gap-1.5 px-3 py-2 text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer"
                style={{
                  color: active ? 'var(--tg-accent)' : 'var(--tg-text-muted)',
                }}
              >
                <span>{folder.label}</span>
                {unread > 0 && (
                  <span
                    className="inline-flex min-w-[18px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold leading-[18px] tabular-nums"
                    style={{
                      backgroundColor: active ? 'var(--tg-unread-bg)' : 'var(--tg-unread-muted-bg)',
                      color: active ? 'var(--tg-unread-text)' : 'var(--tg-text)',
                    }}
                  >
                    {unread}
                  </span>
                )}
                {active && (
                  <span
                    className="absolute bottom-0 left-2 right-2 h-[3px] rounded-t-full"
                    style={{ backgroundColor: 'var(--tg-accent)' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Chat List */}
      <div className={`flex-1 overflow-y-auto px-2 pt-1.5 tg-scroll ${hasBottomDock ? 'pb-24' : 'pb-24 md:pb-3'}`}>
        {/* Archive Row */}
        {!showArchive && !searchQuery && archivedCount > 0 && (
          <button
            type="button"
            onClick={() => onToggleArchiveView(true)}
            className="mb-1 flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors cursor-pointer"
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--tg-surface-alt)', color: 'var(--tg-accent)' }}
            >
              <Archive className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[15px] truncate">Архив</span>
                <span className="text-xs tabular-nums" style={{ color: 'var(--tg-text-soft)' }}>
                  {archivedCount}
                </span>
              </div>
              <div className="text-[13px] truncate" style={{ color: 'var(--tg-text-muted)' }}>
                {chats
                  .filter((c) => c.archived)
                  .map((c) => c.name)
                  .join(', ')}
              </div>
            </div>
            {archivedUnread > 0 && (
              <span
                className="inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-bold leading-5 tabular-nums"
                style={{ backgroundColor: 'var(--tg-unread-muted-bg)', color: 'var(--tg-text)' }}
              >
                {archivedUnread}
              </span>
            )}
          </button>
        )}

        {visibleChats.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <p className="font-display text-base font-semibold">Чаты не найдены</p>
            <p className="mt-1 text-sm" style={{ color: 'var(--tg-text-muted)' }}>
              Попробуйте другой запрос или создайте новый утиный чат.
            </p>
          </div>
        ) : (
          visibleChats.map((chat) => {
            const active = chat.id === activeChatId;
            const preview = getPreview(chat);
            const last = preview.lastMsg;
            return (
              <div
                key={chat.id}
                className="group relative mb-0.5 rounded-xl"
                onContextMenu={(e) => {
                  e.preventDefault();
                  setContextMenu({ chatId: chat.id, x: e.clientX, y: e.clientY });
                }}
              >
                <button
                  type="button"
                  onClick={() => onSelectChat(chat.id)}
                  className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--tg-active-chat)' : 'transparent',
                    color: active ? 'var(--tg-active-chat-text)' : 'var(--tg-text)',
                  }}
                  onMouseEnter={(e) => {
                    if (!active) e.currentTarget.style.backgroundColor = 'var(--tg-hover)';
                  }}
                  onMouseLeave={(e) => {
                    if (!active) e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <DuckAvatar
                    name={chat.name}
                    avatarKind={chat.avatarKind}
                    avatarValue={chat.avatarValue}
                    avatarBg={chat.avatarBg}
                    size={50}
                    online={chat.online}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1">
                        <span className="truncate text-[15px] font-semibold">{chat.name}</span>
                        {chat.verified && <VerifiedDuckBadge />}
                        {chat.muted && (
                          <VolumeX
                            className="h-3.5 w-3.5 shrink-0 opacity-60"
                            style={{ color: active ? 'var(--tg-active-chat-text)' : 'var(--tg-text-soft)' }}
                          />
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {last?.isOutgoing && !preview.isDraft && (
                          <span style={{ color: 'var(--tg-check)' }}>
                            {last.status === 'read' ? (
                              <CheckCheck className="h-3.5 w-3.5" />
                            ) : (
                              <Check className="h-3.5 w-3.5" />
                            )}
                          </span>
                        )}
                        <span
                          className="text-[12px] tabular-nums"
                          style={{ color: active ? 'var(--tg-active-chat-text)' : 'var(--tg-text-soft)' }}
                        >
                          {last?.timestamp ?? ''}
                        </span>
                      </div>
                    </div>

                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p
                        className="truncate text-[13.5px]"
                        style={{
                          color: preview.isTyping
                            ? 'var(--tg-accent)'
                            : active
                              ? 'var(--tg-active-chat-text)'
                              : 'var(--tg-text-muted)',
                          opacity: active && !preview.isTyping ? 0.85 : 1,
                        }}
                      >
                        {preview.isDraft ? (
                          <>
                            <span className="font-semibold" style={{ color: 'var(--tg-danger)' }}>
                              Черновик:{' '}
                            </span>
                            {preview.text}
                          </>
                        ) : (
                          preview.text
                        )}
                      </p>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {chat.pinned && chat.unreadCount === 0 && (
                          <Pin className="h-3.5 w-3.5 rotate-45 opacity-60" />
                        )}
                        {chat.unreadCount > 0 && (
                          <span
                            className="inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11.5px] font-bold leading-5 tabular-nums"
                            style={{
                              backgroundColor: chat.muted ? 'var(--tg-unread-muted-bg)' : 'var(--tg-unread-bg)',
                              color: chat.muted ? 'var(--tg-text)' : 'var(--tg-unread-text)',
                            }}
                          >
                            {chat.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>

                {/* Quick hover menu button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const rect = e.currentTarget.getBoundingClientRect();
                    setContextMenu({ chatId: chat.id, x: rect.left - 150, y: rect.bottom + 4 });
                  }}
                  className="absolute right-2 bottom-2 hidden h-7 w-7 items-center justify-center rounded-full opacity-0 transition-opacity group-hover:flex group-hover:opacity-100 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--tg-surface)',
                    color: 'var(--tg-text-muted)',
                    boxShadow: 'var(--tg-shadow)',
                  }}
                  aria-label="Действия с чатом"
                >
                  <MoreVertical className="h-4 w-4" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Floating Compose Button (Telegram Pencil style) */}
      <div ref={fabRef} className={`absolute right-4 z-20 ${hasBottomDock ? 'bottom-24' : 'bottom-24 md:bottom-4'}`}>
        {fabOpen && (
          <div
            className="liquid-glass-strong anim-popover absolute right-0 bottom-16 w-52 overflow-hidden rounded-[22px] p-1.5"
          >
            <button
              type="button"
              onClick={() => {
                setFabOpen(false);
                onOpenCreateModal('private');
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <MessageSquarePlus className="h-4 w-4" style={{ color: 'var(--tg-accent)' }} />
              <span>Новый чат</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFabOpen(false);
                onOpenCreateModal('group');
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Users className="h-4 w-4" style={{ color: 'var(--tg-accent)' }} />
              <span>Новая группа</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFabOpen(false);
                onOpenCreateModal('channel');
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Megaphone className="h-4 w-4" style={{ color: 'var(--tg-accent)' }} />
              <span>Новый канал</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setFabOpen((o) => !o)}
          className="liquid-btn-primary flex h-14 w-14 items-center justify-center rounded-full cursor-pointer"
          aria-label="Создать чат"
        >
          <MessageSquarePlus className="h-6 w-6" />
        </button>
      </div>

      {/* Chat Context Menu */}
      {contextMenu && (() => {
        const target = chats.find((c) => c.id === contextMenu.chatId);
        if (!target) return null;
        const left = Math.min(contextMenu.x, window.innerWidth - 210);
        const top = Math.min(contextMenu.y, window.innerHeight - 230);
        return (
          <div
            className="liquid-glass-strong anim-popover fixed z-50 w-48 overflow-hidden rounded-[22px] p-1.5"
            style={{
              left: Math.max(8, left),
              top: Math.max(8, top),
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                onChatAction(target.id, 'pin');
                setContextMenu(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors cursor-pointer"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Pin className="h-4 w-4" />
              <span>{target.pinned ? 'Открепить' : 'Закрепить'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onChatAction(target.id, 'mute');
                setContextMenu(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors cursor-pointer"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              {target.muted ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              <span>{target.muted ? 'Включить звук' : 'Без звука'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onChatAction(target.id, 'read');
                setContextMenu(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors cursor-pointer"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <CheckCheck className="h-4 w-4" />
              <span>{target.unreadCount > 0 ? 'Прочитано' : 'Непрочитано'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onChatAction(target.id, 'archive');
                setContextMenu(null);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors cursor-pointer"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Archive className="h-4 w-4" />
              <span>{target.archived ? 'Из архива' : 'В архив'}</span>
            </button>
            {target.id !== 'saved' && (
              <button
                type="button"
                onClick={() => {
                  onChatAction(target.id, 'delete');
                  setContextMenu(null);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors cursor-pointer"
                style={{ color: 'var(--tg-danger)' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <Trash2 className="h-4 w-4" />
                <span>Удалить чат</span>
              </button>
            )}
          </div>
        );
      })()}
    </aside>
  );
}
