import { useState } from 'react';
import { Bookmark, Check } from 'lucide-react';
import type { Chat } from '../types/messenger';

/** Brand emblem: a friendly golden duck merged with a messenger paper-plane wing */
export function TakGramLogo({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="30" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
      <path
        d="M32 14c-8.8 0-14 5.4-14 13 0 3.2.8 5.6 1.5 6.8-3.8 1.2-6.5 4.4-6.5 8.5 0 6.8 6.4 10.7 19 10.7 12.2 0 19-4.1 19-11.2 0-4.2-2.7-7.7-6.8-8.8.8-1.5 1.8-3.7 1.8-6.4C46 19.3 40.8 14 32 14z"
        fill="#FEF08A"
        stroke="#78350F"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Cute tuft */}
      <path
        d="M28 14.5c0-3 2-5 4-5.5-0.4 2.2.8 3.6 2.5 4"
        stroke="#78350F"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="#FACC15"
      />
      {/* Eyes */}
      <circle cx="25.5" cy="25.5" r="2.7" fill="#451A03" />
      <circle cx="38.5" cy="25.5" r="2.7" fill="#451A03" />
      <circle cx="26.4" cy="24.5" r="0.9" fill="#FFFFFF" />
      <circle cx="39.4" cy="24.5" r="0.9" fill="#FFFFFF" />
      {/* Beak */}
      <path
        d="M23.5 31c0-2.6 3.8-4.2 8.5-4.2s8.5 1.6 8.5 4.2c0 2.9-3.8 5.2-8.5 5.2s-8.5-2.3-8.5-5.2z"
        fill="#F97316"
        stroke="#78350F"
        strokeWidth="2.2"
      />
      {/* Paper-plane wing */}
      <path
        d="M20 41.5L45 36.5 35.5 48.5l-4.5-4.5-11-2.5z"
        fill="#FFFFFF"
        stroke="#78350F"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M31 44l14-7.5" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Verification tick in duck-gold circle */
export function VerifiedDuckBadge({ className = '' }: { className?: string }) {
  return (
    <span
      title="Проверенный утиный профиль"
      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${className}`}
      style={{ backgroundColor: 'var(--tg-accent)', color: 'var(--tg-accent-text)' }}
    >
      <Check className="h-2.5 w-2.5" strokeWidth={3.2} />
    </span>
  );
}

/** 12 expressive transparent custom inline SVG duck stickers for Pack 2 */
export function DuckSvgSticker({ variant, size = 120 }: { variant: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      className="select-none drop-shadow-[0_3px_8px_rgba(68,46,0,0.18)]"
      aria-label={`Стикер уточки: ${variant}`}
    >
      {/* White die-cut backing halo */}
      <g stroke="#FFFFFF" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx="60" cy="79" rx="34" ry="26" />
        <circle cx="60" cy="45" r="26" />
      </g>

      {/* Main duck body */}
      <ellipse cx="60" cy="79" rx="33" ry="25" fill="#FDE047" stroke="#6B4408" strokeWidth="3" />
      <ellipse cx="60" cy="84" rx="22" ry="13" fill="#FEF08A" opacity="0.7" />
      {/* Little feet */}
      <ellipse cx="47" cy="103" rx="9" ry="5" fill="#F97316" stroke="#6B4408" strokeWidth="2.5" />
      <ellipse cx="73" cy="103" rx="9" ry="5" fill="#F97316" stroke="#6B4408" strokeWidth="2.5" />
      {/* Head */}
      <circle cx="60" cy="45" r="25" fill="#FACC15" stroke="#6B4408" strokeWidth="3" />
      {/* Tuft */}
      <path
        d="M54 21c0-6 4-9 8-10-1 4 1 6 5 7"
        fill="#FACC15"
        stroke="#6B4408"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Rosy cheeks */}
      <ellipse cx="42" cy="52" rx="5" ry="3" fill="#FB7185" opacity="0.45" />
      <ellipse cx="78" cy="52" rx="5" ry="3" fill="#FB7185" opacity="0.45" />

      {/* Side wings */}
      {variant === 'dance' ? (
        <>
          <path d="M28 73c-12-8-16-20-6-23 7 1 10 10 10 16" fill="#FACC15" stroke="#6B4408" strokeWidth="3" strokeLinejoin="round" />
          <path d="M92 73c12-8 16-20 6-23-7 1-10 10-10 16" fill="#FACC15" stroke="#6B4408" strokeWidth="3" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <path d="M28 72c-8 4-9 16 1 20 5-2 6-10 3-17" fill="#FACC15" stroke="#6B4408" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M92 72c8 4 9 16-1 20-5-2-6-10-3-17" fill="#FACC15" stroke="#6B4408" strokeWidth="2.8" strokeLinejoin="round" />
        </>
      )}

      {/* Variant-specific eyes, beak & props */}
      {variant === 'laugh' && (
        <>
          <path d="M44 43l8-4-8-4" stroke="#451A03" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M76 43l-8-4 8-4" stroke="#451A03" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="60" cy="54" rx="13" ry="8" fill="#F97316" stroke="#6B4408" strokeWidth="2.8" />
          <path d="M51 54c3 6 15 6 18 0" fill="#DC2626" />
          <path d="M35 48c-5 4-6 9-1 10s6-5 1-10z" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.6" />
          <path d="M85 48c5 4 6 9 1 10s-6-5-1-10z" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.6" />
        </>
      )}

      {variant === 'shock' && (
        <>
          <circle cx="48" cy="42" r="7" fill="#FFFFFF" stroke="#451A03" strokeWidth="2.6" />
          <circle cx="72" cy="42" r="7" fill="#FFFFFF" stroke="#451A03" strokeWidth="2.6" />
          <circle cx="48" cy="42" r="2.5" fill="#451A03" />
          <circle cx="72" cy="42" r="2.5" fill="#451A03" />
          <ellipse cx="60" cy="56" rx="9" ry="11" fill="#F97316" stroke="#6B4408" strokeWidth="2.8" />
          <ellipse cx="60" cy="57" rx="4.5" ry="6.5" fill="#451A03" />
          <path d="M22 28l8 4M98 28l-8 4M60 10v6" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
        </>
      )}

      {variant === 'sleep' && (
        <>
          <path d="M42 43c3 4 9 4 12 0" stroke="#451A03" strokeWidth="3" strokeLinecap="round" />
          <path d="M66 43c3 4 9 4 12 0" stroke="#451A03" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="60" cy="53" rx="10" ry="5" fill="#F97316" stroke="#6B4408" strokeWidth="2.6" />
          <text x="82" y="29" fill="#451A03" fontSize="14" fontWeight="800" fontFamily="Rubik, sans-serif">Z</text>
          <text x="93" y="19" fill="#B45309" fontSize="11" fontWeight="800" fontFamily="Rubik, sans-serif">z</text>
          <circle cx="74" cy="57" r="6" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.8" opacity="0.85" />
        </>
      )}

      {variant === 'bread' && (
        <>
          <circle cx="48" cy="42" r="4" fill="#451A03" />
          <circle cx="72" cy="42" r="4" fill="#451A03" />
          <circle cx="49.5" cy="40.5" r="1.4" fill="#FFFFFF" />
          <circle cx="73.5" cy="40.5" r="1.4" fill="#FFFFFF" />
          <ellipse cx="60" cy="52" rx="11" ry="6" fill="#F97316" stroke="#6B4408" strokeWidth="2.6" />
          {/* Bread loaf held by duck */}
          <rect x="38" y="70" width="44" height="24" rx="10" fill="#D97706" stroke="#6B4408" strokeWidth="2.8" />
          <path d="M47 73l4 8M59 73l4 8M71 73l4 8" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}

      {variant === 'think' && (
        <>
          <path d="M42 35l11-3" stroke="#451A03" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M67 34l11 3" stroke="#451A03" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="48" cy="43" r="3.6" fill="#451A03" />
          <circle cx="72" cy="43" r="3.6" fill="#451A03" />
          <path d="M51 54h18" stroke="#6B4408" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="60" cy="53" rx="9.5" ry="4.5" fill="#F97316" stroke="#6B4408" strokeWidth="2.4" />
          <text x="88" y="34" fill="#B45309" fontSize="22" fontWeight="800" fontFamily="Rubik, sans-serif">?</text>
        </>
      )}

      {variant === 'angry' && (
        <>
          <path d="M40 35l14 6" stroke="#7F1D1D" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M80 35l-14 6" stroke="#7F1D1D" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="48" cy="44" r="3.6" fill="#451A03" />
          <circle cx="72" cy="44" r="3.6" fill="#451A03" />
          <path d="M48 56c5-4 19-4 24 0-3 6-21 6-24 0z" fill="#EA580C" stroke="#6B4408" strokeWidth="2.6" />
          <path d="M84 22l6-4m-3 9h7" stroke="#DC2626" strokeWidth="2.8" strokeLinecap="round" />
        </>
      )}

      {variant === 'bath' && (
        <>
          <circle cx="48" cy="42" r="3.8" fill="#451A03" />
          <circle cx="72" cy="42" r="3.8" fill="#451A03" />
          <circle cx="49" cy="41" r="1.2" fill="#FFFFFF" />
          <circle cx="73" cy="41" r="1.2" fill="#FFFFFF" />
          <ellipse cx="60" cy="52" rx="11" ry="5.5" fill="#F97316" stroke="#6B4408" strokeWidth="2.5" />
          {/* Bubbles */}
          <circle cx="34" cy="84" r="11" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
          <circle cx="52" cy="89" r="12" fill="#F0F9FF" stroke="#0284C7" strokeWidth="2" />
          <circle cx="72" cy="88" r="12" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
          <circle cx="88" cy="82" r="10" fill="#F0F9FF" stroke="#0284C7" strokeWidth="2" />
          <circle cx="60" cy="24" r="7" fill="#F0F9FF" stroke="#0284C7" strokeWidth="1.8" />
        </>
      )}

      {variant === 'dev' && (
        <>
          <rect x="38" y="36" width="18" height="12" rx="4" fill="#FFFFFF" opacity="0.55" stroke="#1E293B" strokeWidth="2.8" />
          <rect x="64" y="36" width="18" height="12" rx="4" fill="#FFFFFF" opacity="0.55" stroke="#1E293B" strokeWidth="2.8" />
          <path d="M56 42h8" stroke="#1E293B" strokeWidth="2.8" />
          <circle cx="47" cy="42" r="2.8" fill="#0F172A" />
          <circle cx="73" cy="42" r="2.8" fill="#0F172A" />
          <ellipse cx="60" cy="53" rx="10" ry="5" fill="#F97316" stroke="#6B4408" strokeWidth="2.4" />
          {/* Tiny laptop */}
          <rect x="35" y="75" width="50" height="24" rx="4" fill="#334155" stroke="#0F172A" strokeWidth="2.6" />
          <circle cx="60" cy="87" r="3.5" fill="#FACC15" />
        </>
      )}

      {variant === 'cry' && (
        <>
          <path d="M41 37l12-3" stroke="#451A03" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M79 37l-12-3" stroke="#451A03" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="48" cy="44" r="4" fill="#451A03" />
          <circle cx="72" cy="44" r="4" fill="#451A03" />
          <rect x="45" y="48" width="6" height="18" rx="3" fill="#38BDF8" />
          <rect x="69" y="48" width="6" height="18" rx="3" fill="#38BDF8" />
          <ellipse cx="60" cy="55" rx="10" ry="5.5" fill="#F97316" stroke="#6B4408" strokeWidth="2.5" />
        </>
      )}

      {variant === 'detective' && (
        <>
          <path d="M32 30c8-12 48-12 56 0H32z" fill="#78350F" stroke="#451A03" strokeWidth="2.5" />
          <ellipse cx="60" cy="30" rx="32" ry="5" fill="#92400E" stroke="#451A03" strokeWidth="2.4" />
          <circle cx="48" cy="44" r="3.8" fill="#451A03" />
          <circle cx="72" cy="44" r="3.8" fill="#451A03" />
          <ellipse cx="60" cy="54" rx="10" ry="5" fill="#F97316" stroke="#6B4408" strokeWidth="2.5" />
          <circle cx="84" cy="76" r="10" fill="#BAE6FD" opacity="0.8" stroke="#451A03" strokeWidth="3" />
          <path d="M91 83l9 9" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}

      {variant === 'star' && (
        <>
          <path d="M48 35l2.5 5 5.5.8-4 3.8 1 5.4-5-2.6-5 2.6 1-5.4-4-3.8 5.5-.8z" fill="#D97706" stroke="#451A03" strokeWidth="1.4" />
          <path d="M72 35l2.5 5 5.5.8-4 3.8 1 5.4-5-2.6-5 2.6 1-5.4-4-3.8 5.5-.8z" fill="#D97706" stroke="#451A03" strokeWidth="1.4" />
          <ellipse cx="60" cy="54" rx="11" ry="6" fill="#F97316" stroke="#6B4408" strokeWidth="2.6" />
          <path d="M22 38l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="#FDE047" stroke="#B45309" strokeWidth="1.5" />
        </>
      )}

      {variant === 'dance' && (
        <>
          <circle cx="48" cy="42" r="4" fill="#451A03" />
          <circle cx="72" cy="42" r="4" fill="#451A03" />
          <circle cx="49.5" cy="40.5" r="1.4" fill="#FFFFFF" />
          <circle cx="73.5" cy="40.5" r="1.4" fill="#FFFFFF" />
          <path d="M49 52c3 7 19 7 22 0z" fill="#F97316" stroke="#6B4408" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M90 30l4-10 8 2-4 10" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <circle cx="88" cy="32" r="3" fill="#D97706" />
          <circle cx="96" cy="34" r="3" fill="#D97706" />
        </>
      )}

      {variant === 'chef' && (
        <>
          {/* Chef hat */}
          <path d="M40 24c-6-6-2-15 6-14 3-7 25-7 28 0 8-1 12 8 6 14H40z" fill="#FFFFFF" stroke="#6B4408" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="40" y="21" width="40" height="8" rx="3" fill="#FEF9C3" stroke="#6B4408" strokeWidth="2.2" />
          <circle cx="48" cy="44" r="3.8" fill="#451A03" />
          <circle cx="72" cy="44" r="3.8" fill="#451A03" />
          <ellipse cx="60" cy="54" rx="11" ry="6" fill="#F97316" stroke="#6B4408" strokeWidth="2.5" />
          {/* Wooden spoon */}
          <path d="M88 92L98 62" stroke="#92400E" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="100" cy="58" rx="6" ry="9" transform="rotate(18 100 58)" fill="#B45309" stroke="#6B4408" strokeWidth="2" />
        </>
      )}

      {variant === 'music' && (
        <>
          {/* Headphones */}
          <path d="M32 44c0-18 56-18 56 0" stroke="#1E293B" strokeWidth="5.5" strokeLinecap="round" fill="none" />
          <rect x="27" y="38" width="10" height="18" rx="5" fill="#F97316" stroke="#1E293B" strokeWidth="2.4" />
          <rect x="83" y="38" width="10" height="18" rx="5" fill="#F97316" stroke="#1E293B" strokeWidth="2.4" />
          <path d="M43 44c3-4 8-4 11 0" stroke="#451A03" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M66 44c3-4 8-4 11 0" stroke="#451A03" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="60" cy="54" rx="10" ry="5.5" fill="#F97316" stroke="#6B4408" strokeWidth="2.5" />
          <path d="M96 24v-12l10-3v12" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="93" cy="25" r="3" fill="#D97706" />
        </>
      )}

      {variant === 'rain' && (
        <>
          {/* Umbrella */}
          <path d="M22 28c8-20 68-20 76 0H22z" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M60 12v16" stroke="#0369A1" strokeWidth="2.5" />
          <circle cx="48" cy="43" r="3.8" fill="#451A03" />
          <circle cx="72" cy="43" r="3.8" fill="#451A03" />
          <ellipse cx="60" cy="53" rx="10" ry="5.5" fill="#F97316" stroke="#6B4408" strokeWidth="2.5" />
          <path d="M26 42l-2 7M94 42l-2 7M18 60l-2 7" stroke="#0284C7" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}

      {variant === 'wizard' && (
        <>
          {/* Wizard hat */}
          <path d="M36 28L60 3l24 25H36z" fill="#4338CA" stroke="#1E1B4B" strokeWidth="2.6" strokeLinejoin="round" />
          <ellipse cx="60" cy="28" rx="30" ry="5.5" fill="#4F46E5" stroke="#1E1B4B" strokeWidth="2.4" />
          <path d="M58 14l2 4 4 .5-3 3 .8 4-3.8-2-3.8 2 .8-4-3-3 4-.5z" fill="#FACC15" />
          <circle cx="48" cy="44" r="3.8" fill="#451A03" />
          <circle cx="72" cy="44" r="3.8" fill="#451A03" />
          <ellipse cx="60" cy="54" rx="10" ry="5.5" fill="#F97316" stroke="#6B4408" strokeWidth="2.5" />
          {/* Sparkle wand */}
          <path d="M88 92L102 62" stroke="#1E1B4B" strokeWidth="4" strokeLinecap="round" />
          <path d="M102 52l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FACC15" stroke="#B45309" strokeWidth="1.2" />
        </>
      )}

      {variant === 'beach' && (
        <>
          {/* Sunhat */}
          <ellipse cx="60" cy="26" rx="34" ry="7" fill="#FDE68A" stroke="#92400E" strokeWidth="2.4" />
          <path d="M40 26c4-14 36-14 40 0H40z" fill="#FCD34D" stroke="#92400E" strokeWidth="2.4" />
          <path d="M41 22h38" stroke="#EA580C" strokeWidth="3.5" />
          {/* Sunglasses */}
          <rect x="38" y="38" width="18" height="11" rx="4" fill="#1E293B" />
          <rect x="64" y="38" width="18" height="11" rx="4" fill="#1E293B" />
          <path d="M56 42h8" stroke="#1E293B" strokeWidth="3" />
          <ellipse cx="60" cy="55" rx="10" ry="5.5" fill="#F97316" stroke="#6B4408" strokeWidth="2.5" />
        </>
      )}

      {variant === 'gift' && (
        <>
          <circle cx="48" cy="42" r="4" fill="#451A03" />
          <circle cx="72" cy="42" r="4" fill="#451A03" />
          <circle cx="49.5" cy="40.5" r="1.4" fill="#FFFFFF" />
          <circle cx="73.5" cy="40.5" r="1.4" fill="#FFFFFF" />
          <ellipse cx="60" cy="52" rx="10" ry="5.5" fill="#F97316" stroke="#6B4408" strokeWidth="2.5" />
          {/* Gift box */}
          <rect x="40" y="68" width="40" height="28" rx="5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
          <rect x="57" y="68" width="6" height="28" fill="#FACC15" />
          <rect x="40" y="79" width="40" height="6" fill="#FACC15" />
          <path d="M60 68c-6-8-14-4-10 0m10 0c6-8 14-4 10 0" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" fill="none" />
        </>
      )}
    </svg>
  );
}

/** Resilient chat avatar supporting image, custom SVG duck, saved bookmark, and monogram */
export function DuckAvatar({
  name,
  avatarKind,
  avatarValue,
  avatarBg,
  size = 48,
  online = false,
}: {
  name: string;
  avatarKind: Chat['avatarKind'];
  avatarValue: string;
  avatarBg?: string;
  size?: number;
  online?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div
        className="flex h-full w-full items-center justify-center overflow-hidden rounded-full font-display font-bold text-white"
        style={{
          background: avatarBg || 'var(--tg-accent)',
          fontSize: Math.max(13, Math.round(size * 0.36)),
          border: '1.5px solid rgba(133, 94, 0, 0.16)',
        }}
      >
        {avatarKind === 'saved' ? (
          <Bookmark className="h-1/2 w-1/2 fill-current" />
        ) : avatarKind === 'image' && !imgFailed ? (
          <img
            src={avatarValue}
            alt={name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : avatarKind === 'svg' ? (
          <div className="flex h-full w-full items-center justify-center bg-[#FFF4B8]">
            <DuckSvgSticker variant={avatarValue} size={Math.round(size * 0.92)} />
          </div>
        ) : (
          <span>{initials || 'У'}</span>
        )}
      </div>
      {online && (
        <span
          className="absolute bottom-0 right-0 rounded-full border-2"
          style={{
            width: Math.max(10, Math.round(size * 0.25)),
            height: Math.max(10, Math.round(size * 0.25)),
            backgroundColor: '#22C55E',
            borderColor: 'var(--tg-sidebar)',
          }}
        />
      )}
    </div>
  );
}
