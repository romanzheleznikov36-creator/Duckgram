import { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { STICKER_PACKS } from '../data/stickers';
import type { StickerItem } from '../types/messenger';
import { DuckSvgSticker } from './DuckIcons';

interface StickerPacksModalProps {
  installedPackIds: string[];
  onToggleInstallPack: (packId: string) => void;
  onSendSticker: (sticker: StickerItem) => void;
  onClose: () => void;
}

export function StickerPacksModal({
  installedPackIds,
  onToggleInstallPack,
  onSendSticker,
  onClose,
}: StickerPacksModalProps) {
  const [selectedPackId, setSelectedPackId] = useState<string>(STICKER_PACKS[0].id);
  const selectedPack = STICKER_PACKS.find((p) => p.id === selectedPackId) ?? STICKER_PACKS[0];
  const isInstalled = installedPackIds.includes(selectedPack.id);

  return (
    <>
      {/* Transparent outside click-catcher so bottom dock stays crisp and interactive */}
      <div className="fixed inset-0 z-[24]" onClick={onClose} aria-hidden="true" />

      <div className="ios-dock-popover-wrap">
        <div
          className="liquid-glass-strong ios-dock-popover anim-dock-popover"
          style={{ color: 'var(--tg-text)' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Compact Pinned Header */}
          <div
            className="flex shrink-0 items-center justify-between px-4 py-3"
            style={{ borderBottom: '1px solid var(--lg-rim-subtle)' }}
          >
            <div className="min-w-0">
              <h2 className="font-display text-[15px] font-bold leading-tight truncate">
                Стикерпаки с уточками
              </h2>
              <p className="text-[11px]" style={{ color: 'var(--tg-text-muted)' }}>
                {STICKER_PACKS.length} набора · {STICKER_PACKS.reduce((sum, p) => sum + p.stickers.length, 0)} шт.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full cursor-pointer"
              style={{ color: 'var(--tg-text)' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              aria-label="Закрыть стикерпаки"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Compact Pack Tabs */}
          <div
            className="flex shrink-0 gap-1.5 overflow-x-auto px-3 py-2 tg-scroll"
            style={{ borderBottom: '1px solid var(--lg-rim-subtle)' }}
          >
            {STICKER_PACKS.map((pack) => {
              const active = pack.id === selectedPack.id;
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => setSelectedPackId(pack.id)}
                  className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: active ? 'var(--tg-active-chat)' : 'var(--lg-surface-input)',
                    color: active ? 'var(--tg-active-chat-text)' : 'var(--tg-text)',
                    border: '1px solid var(--lg-rim-subtle)',
                  }}
                >
                  <span className="text-sm leading-none">{pack.iconEmoji}</span>
                  <span>{pack.name}</span>
                </button>
              );
            })}
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 tg-scroll">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="truncate text-[13px] font-bold">{selectedPack.name}</div>
                <div className="truncate text-[11px]" style={{ color: 'var(--tg-text-muted)' }}>
                  {selectedPack.subtitle}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleInstallPack(selectedPack.id)}
                className="flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold whitespace-nowrap transition-transform active:scale-95 cursor-pointer"
                style={{
                  backgroundColor: isInstalled ? 'var(--lg-surface-input)' : 'var(--tg-accent)',
                  color: isInstalled ? 'var(--tg-text)' : 'var(--tg-accent-text)',
                  border: '1px solid var(--lg-rim-subtle)',
                }}
              >
                {isInstalled ? (
                  <>
                    <Check className="h-3 w-3" />
                    <span>Добавлен</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3 w-3" />
                    <span>Добавить</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {selectedPack.stickers.map((sticker) => (
                <button
                  key={sticker.id}
                  type="button"
                  onClick={() => {
                    onSendSticker(sticker);
                    onClose();
                  }}
                  className="group flex flex-col items-center rounded-2xl p-2 transition-transform hover:scale-[1.04] active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--lg-surface-input)',
                    border: '1px solid var(--lg-rim-subtle)',
                  }}
                >
                  {sticker.source === 'image' && sticker.imageUrl ? (
                    <div className="h-[74px] w-[74px] overflow-hidden rounded-xl bg-[#FFF5C2] shadow-sm">
                      <img
                        src={sticker.imageUrl}
                        alt={sticker.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-[74px] w-[74px] items-center justify-center">
                      <DuckSvgSticker variant={sticker.svgVariant ?? 'laugh'} size={68} />
                    </div>
                  )}
                  <span className="mt-1.5 w-full truncate text-center text-[10.5px] font-semibold">
                    {sticker.emoji} {sticker.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
