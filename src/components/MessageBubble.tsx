import { useState } from 'react';
import {
  Check,
  CheckCheck,
  Copy,
  Forward,
  Pause,
  Pencil,
  Pin,
  Play,
  Reply,
  SmilePlus,
  Trash2,
} from 'lucide-react';
import type { Message } from '../types/messenger';
import { findStickerById, QUICK_REACTIONS } from '../data/stickers';
import { parseMessageEntities } from '../utils/links';
import { DuckSvgSticker } from './DuckIcons';

interface MessageBubbleProps {
  message: Message;
  isGroup: boolean;
  isHighlighted: boolean;
  showSenderName: boolean;
  showTail?: boolean;
  quackSound: boolean;
  onReply: (m: Message) => void;
  onEdit: (m: Message) => void;
  onDelete: (id: string) => void;
  onPin: (id: string) => void;
  onForward: (m: Message) => void;
  onCopy: (text: string) => void;
  onReact: (messageId: string, emoji: string) => void;
  onPreviewImage: (url: string) => void;
  onPlayVoice: (duration: number) => void;
  onQuack: () => void;
  onOpenLink?: (url: string, title?: string) => void;
  onSearchTag?: (tag: string) => void;
}

const WAVE_BARS = [35, 62, 48, 86, 70, 42, 92, 65, 50, 78, 88, 56, 40, 72, 90, 52, 68, 44, 76, 60, 38, 80, 54, 46];

export function MessageBubble({
  message,
  isGroup,
  isHighlighted,
  showSenderName,
  showTail = true,
  onReply,
  onEdit,
  onDelete,
  onPin,
  onForward,
  onCopy,
  onReact,
  onPreviewImage,
  onPlayVoice,
  onQuack,
  onOpenLink,
  onSearchTag,
}: MessageBubbleProps) {
  const [reactPickerOpen, setReactPickerOpen] = useState(false);
  const [bouncing, setBouncing] = useState(false);
  const [playingVoice, setPlayingVoice] = useState(false);
  const [imgError, setImgError] = useState(false);

  const isOut = message.isOutgoing;
  const sticker = message.kind === 'sticker' ? findStickerById(message.stickerId) : undefined;

  const triggerBounce = () => {
    setBouncing(true);
    onQuack();
    setTimeout(() => setBouncing(false), 450);
  };

  const handleVoiceToggle = () => {
    if (playingVoice) {
      setPlayingVoice(false);
      return;
    }
    const dur = message.voiceDuration ?? 5;
    setPlayingVoice(true);
    onPlayVoice(dur);
    setTimeout(() => setPlayingVoice(false), Math.min(dur, 4) * 700);
  };

  return (
    <div
      id={`msg-${message.id}`}
      className={`group relative flex w-full anim-msg-in ${isOut ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`relative max-w-[82%] sm:max-w-[70%] md:max-w-[62%] transition-transform ${
          isHighlighted ? 'ring-2 ring-offset-2 rounded-2xl' : ''
        }`}
        style={isHighlighted ? { outlineColor: 'var(--tg-accent)' } : undefined}
      >
        {/* Hover Quick Action Bar */}
        <div
          className={`liquid-glass-strong anim-popover absolute -top-10 z-30 hidden items-center gap-0.5 rounded-full px-1.5 py-1 group-hover:flex ${
            isOut ? 'right-0' : 'left-0'
          }`}
        >
          <button
            type="button"
            onClick={() => setReactPickerOpen((o) => !o)}
            title="Реакция"
            className="flex h-7 w-7 items-center justify-center rounded-full cursor-pointer"
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <SmilePlus className="h-4 w-4" style={{ color: 'var(--tg-accent)' }} />
          </button>
          <button
            type="button"
            onClick={() => onReply(message)}
            title="Ответить"
            className="flex h-7 w-7 items-center justify-center rounded-full cursor-pointer"
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Reply className="h-4 w-4" style={{ color: 'var(--tg-text-muted)' }} />
          </button>
          <button
            type="button"
            onClick={() => onForward(message)}
            title="Переслать"
            className="flex h-7 w-7 items-center justify-center rounded-full cursor-pointer"
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Forward className="h-4 w-4" style={{ color: 'var(--tg-text-muted)' }} />
          </button>
          <button
            type="button"
            onClick={() => onPin(message.id)}
            title="Закрепить"
            className="flex h-7 w-7 items-center justify-center rounded-full cursor-pointer"
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Pin className="h-3.5 w-3.5" style={{ color: 'var(--tg-text-muted)' }} />
          </button>
          {message.kind === 'text' && message.text && (
            <button
              type="button"
              onClick={() => onCopy(message.text!)}
              title="Копировать"
              className="flex h-7 w-7 items-center justify-center rounded-full cursor-pointer"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Copy className="h-3.5 w-3.5" style={{ color: 'var(--tg-text-muted)' }} />
            </button>
          )}
          {isOut && message.kind === 'text' && (
            <button
              type="button"
              onClick={() => onEdit(message)}
              title="Редактировать"
              className="flex h-7 w-7 items-center justify-center rounded-full cursor-pointer"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Pencil className="h-3.5 w-3.5" style={{ color: 'var(--tg-text-muted)' }} />
            </button>
          )}
          <button
            type="button"
            onClick={() => onDelete(message.id)}
            title="Удалить"
            className="flex h-7 w-7 items-center justify-center rounded-full cursor-pointer"
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Trash2 className="h-3.5 w-3.5" style={{ color: 'var(--tg-danger)' }} />
          </button>
        </div>

        {/* Reaction Picker Popover */}
        {reactPickerOpen && (
          <div
            className={`liquid-glass-strong anim-popover absolute -top-20 z-40 flex items-center gap-1 rounded-full px-2 py-1.5 ${
              isOut ? 'right-0' : 'left-0'
            }`}
          >
            {QUICK_REACTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  onReact(message.id, emoji);
                  setReactPickerOpen(false);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full text-lg transition-transform hover:scale-125 cursor-pointer"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        {/* STICKER Message */}
        {message.kind === 'sticker' && sticker ? (
          <div className={`flex flex-col ${isOut ? 'items-end' : 'items-start'}`}>
            {showSenderName && isGroup && !isOut && (
              <span
                className="mb-1 px-2 text-xs font-semibold rounded-md"
                style={{ backgroundColor: 'var(--tg-bubble-in)', color: 'var(--tg-accent)' }}
              >
                {message.senderName}
              </span>
            )}
            <button
              type="button"
              onClick={triggerBounce}
              title={`${sticker.title} · нажмите для кря!`}
              className={`relative cursor-pointer focus-visible:outline-none ${bouncing ? 'anim-quack' : ''}`}
            >
              {sticker.source === 'image' && sticker.imageUrl && !imgError ? (
                <div
                  className="overflow-hidden rounded-[26px] transition-transform hover:scale-[1.03]"
                  style={{
                    width: 176,
                    height: 176,
                    boxShadow: '0 6px 18px rgba(74, 52, 0, 0.16)',
                    border: '2px solid rgba(255, 255, 255, 0.75)',
                    backgroundColor: '#FFF5C2',
                  }}
                >
                  <img
                    src={sticker.imageUrl}
                    alt={sticker.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="transition-transform hover:scale-105">
                  <DuckSvgSticker variant={sticker.svgVariant ?? 'laugh'} size={160} />
                </div>
              )}

              {/* Subtle timestamp chip on sticker corner */}
              <span
                className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums"
                style={{
                  backgroundColor: 'rgba(43, 32, 4, 0.56)',
                  color: '#FFFBEB',
                  backdropFilter: 'blur(4px)',
                }}
              >
                {message.timestamp}
                {isOut &&
                  (message.status === 'read' ? (
                    <CheckCheck className="h-3 w-3" />
                  ) : (
                    <Check className="h-3 w-3" />
                  ))}
              </span>
            </button>
          </div>
        ) : (
          /* STANDARD BUBBLE (Text / Image / Voice) */
          <div
            className={`relative rounded-[20px] px-3.5 py-2 ${
              isOut ? 'liquid-bubble-out' : 'liquid-bubble-in'
            } ${showTail ? (isOut ? 'rounded-br-[4px]' : 'rounded-bl-[4px]') : ''}`}
            style={{
              color: isOut ? 'var(--tg-bubble-out-text)' : 'var(--tg-text)',
            }}
          >
            {/* Authentic Telegram SVG Bubble Tail */}
            {showTail && (
              <svg
                width="10"
                height="16"
                viewBox="0 0 10 16"
                className={`pointer-events-none absolute -bottom-[1px] ${
                  isOut ? '-right-[8px]' : '-left-[8px] -scale-x-100'
                }`}
                aria-hidden="true"
              >
                <path
                  d="M0 0 C0 8 4 13 10 15.5 C4 15.8 0.8 15.2 0 14 Z"
                  fill={isOut ? 'var(--lg-bubble-out)' : 'var(--lg-bubble-in)'}
                />
              </svg>
            )}
            {/* Forwarded label */}
            {message.forwardedFrom && (
              <div className="mb-1 text-[11.5px] font-medium" style={{ color: 'var(--tg-accent)' }}>
                Переслано от {message.forwardedFrom}
              </div>
            )}

            {/* Group Sender Name */}
            {showSenderName && isGroup && !isOut && (
              <div className="mb-0.5 text-[12.5px] font-bold" style={{ color: 'var(--tg-accent)' }}>
                {message.senderName}
              </div>
            )}

            {/* Reply Reference */}
            {message.replyTo && (
              <div
                className="mb-1.5 rounded-lg px-2.5 py-1 text-[12px]"
                style={{
                  backgroundColor: 'var(--tg-hover)',
                }}
              >
                <div className="font-semibold" style={{ color: 'var(--tg-accent)' }}>
                  {message.replyTo.senderName}
                </div>
                <div className="truncate opacity-80">{message.replyTo.previewText}</div>
              </div>
            )}

            {/* Image Attachment */}
            {message.kind === 'image' && message.imageUrl && (
              <button
                type="button"
                onClick={() => onPreviewImage(message.imageUrl!)}
                className="mb-1.5 block overflow-hidden rounded-xl cursor-pointer"
              >
                <img
                  src={message.imageUrl}
                  alt={message.text || 'Фотография'}
                  referrerPolicy="no-referrer"
                  className="max-h-72 w-full rounded-xl object-cover"
                />
              </button>
            )}

            {/* Voice Message */}
            {message.kind === 'voice' && (
              <div className="flex min-w-[210px] items-center gap-3 py-1">
                <button
                  type="button"
                  onClick={handleVoiceToggle}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--tg-accent)',
                    color: 'var(--tg-accent-text)',
                  }}
                  aria-label={playingVoice ? 'Пауза' : 'Воспроизвести'}
                >
                  {playingVoice ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
                </button>
                <div className="flex-1">
                  <div className="flex h-7 items-center gap-[3px]">
                    {WAVE_BARS.map((h, idx) => (
                      <span
                        key={idx}
                        className="w-[3px] rounded-full transition-colors"
                        style={{
                          height: `${h}%`,
                          backgroundColor:
                            playingVoice && idx < 14 ? 'var(--tg-accent)' : 'var(--tg-border-strong)',
                        }}
                      />
                    ))}
                  </div>
                  <div
                    className="mt-0.5 text-[11px] tabular-nums"
                    style={{ color: isOut ? 'var(--tg-bubble-meta-out)' : 'var(--tg-bubble-meta-in)' }}
                  >
                    0:{String(message.voiceDuration ?? 5).padStart(2, '0')} · голосовое кря
                  </div>
                </div>
              </div>
            )}

            {/* Text Content + clickable Telegram entities + inline timestamp */}
            {(message.text || message.kind === 'text') && (
              <p
                className="whitespace-pre-wrap break-words leading-[1.48]"
                style={{ fontSize: 'var(--tg-msg-font-size, 14.5px)' }}
              >
                {message.text
                  ? parseMessageEntities(message.text).map((part, i) => {
                      if (part.type === 'url') {
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => onOpenLink?.(part.href, part.value)}
                            className="inline break-all text-left font-medium underline decoration-1 underline-offset-2 cursor-pointer hover:opacity-80"
                            style={{ color: isOut ? 'var(--tg-accent-hover)' : 'var(--tg-accent)' }}
                            title={`Открыть в браузере Telegram: ${part.href}`}
                          >
                            {part.value}
                          </button>
                        );
                      }
                      if (part.type === 'mention') {
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => onOpenLink?.(part.href, part.value)}
                            className="inline font-semibold hover:underline cursor-pointer"
                            style={{ color: isOut ? 'var(--tg-accent-hover)' : 'var(--tg-accent)' }}
                            title={`Открыть профиль ${part.value} в Telegram`}
                          >
                            {part.value}
                          </button>
                        );
                      }
                      if (part.type === 'hashtag') {
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => onSearchTag?.(part.tag)}
                            className="inline font-semibold hover:underline cursor-pointer"
                            style={{ color: isOut ? 'var(--tg-accent-hover)' : 'var(--tg-accent)' }}
                            title={`Найти ${part.tag} в чате`}
                          >
                            {part.value}
                          </button>
                        );
                      }
                      return <span key={i}>{part.value}</span>;
                    })
                  : null}
                <span
                  className="ml-2.5 inline-flex items-center gap-1 align-bottom text-[11px] tabular-nums whitespace-nowrap"
                  style={{ color: isOut ? 'var(--tg-bubble-meta-out)' : 'var(--tg-bubble-meta-in)' }}
                >
                  {message.edited && <span>ред.</span>}
                  <span>{message.timestamp}</span>
                  {isOut &&
                    (message.status === 'read' ? (
                      <CheckCheck className="h-3.5 w-3.5" style={{ color: 'var(--tg-check)' }} />
                    ) : (
                      <Check className="h-3.5 w-3.5" style={{ color: 'var(--tg-check)' }} />
                    ))}
                </span>
              </p>
            )}

            {/* Timestamp for image/voice without text */}
            {!message.text && message.kind !== 'text' && (
              <div
                className="mt-1 flex items-center justify-end gap-1 text-[11px] tabular-nums"
                style={{ color: isOut ? 'var(--tg-bubble-meta-out)' : 'var(--tg-bubble-meta-in)' }}
              >
                <span>{message.timestamp}</span>
                {isOut &&
                  (message.status === 'read' ? (
                    <CheckCheck className="h-3.5 w-3.5" style={{ color: 'var(--tg-check)' }} />
                  ) : (
                    <Check className="h-3.5 w-3.5" style={{ color: 'var(--tg-check)' }} />
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Reactions Row */}
        {message.reactions.length > 0 && (
          <div className={`mt-1 flex flex-wrap gap-1 ${isOut ? 'justify-end' : 'justify-start'}`}>
            {message.reactions.map((r) => (
              <button
                key={r.emoji}
                type="button"
                onClick={() => onReact(message.id, r.emoji)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-semibold tabular-nums liquid-press cursor-pointer ${
                  r.reacted ? '' : 'liquid-glass-pill'
                }`}
                style={
                  r.reacted
                    ? {
                        backgroundColor: 'var(--tg-accent)',
                        color: 'var(--tg-accent-text)',
                        border: '1px solid rgba(255,255,255,0.35)',
                        boxShadow: '0 4px 12px rgba(180,83,9,0.22)',
                      }
                    : { color: 'var(--tg-text)' }
                }
              >
                <span>{r.emoji}</span>
                <span>{r.count}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
