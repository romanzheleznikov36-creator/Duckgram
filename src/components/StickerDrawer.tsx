import { useState } from 'react';
import { Clock, Plus, Search, Smile, Sticker, X } from 'lucide-react';
import { EMOJI_GROUPS, STICKER_PACKS } from '../data/stickers';
import type { StickerItem } from '../types/messenger';
import { DuckSvgSticker } from './DuckIcons';

interface StickerDrawerProps {
  recentStickerIds: string[];
  installedPackIds: string[];
  onSendSticker: (sticker: StickerItem) => void;
  onInsertEmoji: (emoji: string) => void;
  onOpenStickerPacks: () => void;
  onClose: () => void;
}

export function StickerDrawer({
  recentStickerIds,
  installedPackIds,
  onSendSticker,
  onInsertEmoji,
  onOpenStickerPacks,
  onClose,
}: StickerDrawerProps) {
  const [tab, setTab] = useState<'stickers' | 'emoji'>('stickers');
  const visiblePacks = STICKER_PACKS.filter((p) => installedPackIds.includes(p.id));
  const [activePackId, setActivePackId] = useState<string>(visiblePacks[0]?.id ?? 'duck-premium');
  const [query, setQuery] = useState('');

  const allStickers = STICKER_PACKS.flatMap((p) => p.stickers);
  const recentStickers = recentStickerIds
    .map((id) => allStickers.find((s) => s.id === id))
    .filter((s): s is StickerItem => Boolean(s));

  const filteredStickers = query.trim()
    ? allStickers.filter(
        (s) =>
          s.title.toLowerCase().includes(query.trim().toLowerCase()) ||
          s.emoji.includes(query.trim())
      )
    : activePackId === 'recent'
      ? recentStickers
      : STICKER_PACKS.find((p) => p.id === activePackId)?.stickers ?? [];

  return (
    <div
      className="anim-popover absolute bottom-[72px] left-2 right-2 z-40 flex h-[380px] flex-col overflow-hidden rounded-2xl sm:left-3 sm:right-auto sm:w-[368px]"
      style={{
        backgroundColor: 'var(--tg-surface)',
        border: '1px solid var(--tg-border)',
        boxShadow: 'var(--tg-shadow-lg)',
      }}
    >
      {/* Tabs Header */}
      <div
        className="flex items-center justify-between px-3 pt-2 pb-1"
        style={{ borderBottom: '1px solid var(--tg-border)' }}
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTab('stickers')}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors cursor-pointer"
            style={{
              backgroundColor: tab === 'stickers' ? 'var(--tg-hover)' : 'transparent',
              color: tab === 'stickers' ? 'var(--tg-accent)' : 'var(--tg-text-muted)',
            }}
          >
            <Sticker className="h-4 w-4" />
            <span>Стикеры</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('emoji')}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors cursor-pointer"
            style={{
              backgroundColor: tab === 'emoji' ? 'var(--tg-hover)' : 'transparent',
              color: tab === 'emoji' ? 'var(--tg-accent)' : 'var(--tg-text-muted)',
            }}
          >
            <Smile className="h-4 w-4" />
            <span>Эмодзи</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="flex h-7 w-7 items-center justify-center rounded-full cursor-pointer"
          style={{ color: 'var(--tg-text-muted)' }}
          aria-label="Закрыть панель"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {tab === 'stickers' ? (
        <>
          {/* Search + Pack selector */}
          <div className="px-3 pt-2 pb-1.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                style={{ color: 'var(--tg-text-soft)' }}
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Найти уточку…"
                className="h-8 w-full rounded-full pl-8 pr-3 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--tg-bg)',
                  color: 'var(--tg-text)',
                  border: '1px solid var(--tg-border)',
                }}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 pb-3 tg-scroll">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
              <span>
                {query.trim()
                  ? `Найдено: ${filteredStickers.length}`
                  : activePackId === 'recent'
                    ? 'Недавние уточки'
                    : STICKER_PACKS.find((p) => p.id === activePackId)?.name}
              </span>
              {!query.trim() && activePackId !== 'recent' && (
                <span className="font-normal opacity-75">
                  {filteredStickers.length} шт.
                </span>
              )}
            </div>

            {filteredStickers.length === 0 ? (
              <div className="flex h-40 items-center justify-center text-center text-xs" style={{ color: 'var(--tg-text-muted)' }}>
                Пока пусто — отправьте стикер из пака «Утята Премиум»!
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {filteredStickers.map((sticker) => (
                  <button
                    key={sticker.id}
                    type="button"
                    onClick={() => onSendSticker(sticker)}
                    title={sticker.title}
                    className="group flex flex-col items-center justify-center rounded-2xl p-1.5 transition-all hover:scale-105 cursor-pointer"
                    style={{ backgroundColor: 'var(--tg-hover)' }}
                  >
                    {sticker.source === 'image' && sticker.imageUrl ? (
                      <div className="h-[88px] w-[88px] overflow-hidden rounded-xl bg-[#FFF5C2]">
                        <img
                          src={sticker.imageUrl}
                          alt={sticker.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-[88px] w-[88px] items-center justify-center">
                        <DuckSvgSticker variant={sticker.svgVariant ?? 'laugh'} size={82} />
                      </div>
                    )}
                    <span className="mt-1 w-full truncate text-center text-[10.5px] font-medium" style={{ color: 'var(--tg-text-muted)' }}>
                      {sticker.title}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Pack Strip */}
          <div
            className="flex items-center gap-1.5 px-3 py-2"
            style={{
              backgroundColor: 'var(--tg-sidebar)',
              borderTop: '1px solid var(--tg-border)',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActivePackId('recent');
              }}
              title="Недавние"
              className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors cursor-pointer"
              style={{
                backgroundColor: activePackId === 'recent' && !query ? 'var(--tg-active-chat)' : 'transparent',
                color: 'var(--tg-text)',
              }}
            >
              <Clock className="h-4 w-4" />
            </button>
            {visiblePacks.map((pack) => {
              const active = activePackId === pack.id && !query;
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActivePackId(pack.id);
                  }}
                  title={pack.name}
                  className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-2 text-xs font-semibold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--tg-active-chat)' : 'transparent',
                    color: 'var(--tg-text)',
                  }}
                >
                  <span className="text-base">{pack.iconEmoji}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenStickerPacks();
              }}
              title="Все стикерпаки с уточками"
              className="ml-auto flex h-9 shrink-0 items-center gap-1 rounded-xl px-2.5 text-xs font-bold transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--tg-surface)',
                color: 'var(--tg-accent)',
                border: '1px solid var(--tg-border)',
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Паки</span>
            </button>
          </div>
        </>
      ) : (
        <div className="flex-1 overflow-y-auto px-3 py-2.5 tg-scroll">
          {EMOJI_GROUPS.map((group) => (
            <div key={group.name} className="mb-3">
              <div className="mb-1.5 text-xs font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
                {group.name}
              </div>
              <div className="grid grid-cols-6 gap-1">
                {group.emojis.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => onInsertEmoji(emoji)}
                    className="flex h-10 items-center justify-center rounded-xl text-2xl transition-transform hover:scale-125 cursor-pointer"
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
