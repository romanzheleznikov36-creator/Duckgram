import { RotateCcw, Volume2, VolumeX, X, Check } from 'lucide-react';
import {
  buildDuckWallpaperSvg,
  CUSTOM_ACCENT_SWATCHES,
  CUSTOM_BUBBLE_SWATCHES,
  CUSTOM_WALLPAPER_SWATCHES,
  DEFAULT_THEME_SETTINGS,
  DUCK_THEMES,
  PATTERN_OPTIONS,
  resolveThemePreset,
} from '../data/themes';
import type { ThemeSettings } from '../types/messenger';
import { STICKER_IMAGES } from '../data/stickers';

interface ThemeStudioModalProps {
  settings: ThemeSettings;
  onChange: (next: ThemeSettings) => void;
  onClose: () => void;
  onQuackTest: () => void;
}

export function ThemeStudioModal({
  settings,
  onChange,
  onClose,
  onQuackTest,
}: ThemeStudioModalProps) {
  const preset = resolveThemePreset(settings.presetId);
  const accent = settings.customAccent ?? preset.vars.accent;
  const wallpaperBg = settings.customWallpaperBg ?? preset.vars.wallpaperBg;
  const bubbleOut = settings.customBubbleOut ?? preset.vars.bubbleOut;
  const previewPattern = buildDuckWallpaperSvg(
    settings.patternStyle,
    preset.vars.wallpaperPatternColor,
    settings.patternOpacity,
    settings.patternScale
  );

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
            className="flex shrink-0 items-center justify-between gap-2 px-4 py-3"
            style={{ borderBottom: '1px solid var(--lg-rim-subtle)' }}
          >
            <div className="min-w-0">
              <h2 className="font-display text-[15px] font-bold leading-tight truncate">
                Цвета и уточки
              </h2>
              <p className="text-[11px] truncate" style={{ color: 'var(--tg-text-muted)' }}>
                Палитра, узор и звуки сохраняются сразу
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onChange({ ...DEFAULT_THEME_SETTINGS })}
                title="Сбросить к DuckGram Классик"
                className="flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--lg-surface-input)',
                  color: 'var(--tg-text)',
                  border: '1px solid var(--lg-rim-subtle)',
                }}
              >
                <RotateCcw className="h-3 w-3" />
                <span>Сброс</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full cursor-pointer"
                style={{ color: 'var(--tg-text)' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--tg-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                aria-label="Закрыть"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-4 tg-scroll">
          {/* Live Miniature Chat Preview */}
          <div
            className="overflow-hidden rounded-2xl p-4"
            style={{
              backgroundColor: wallpaperBg,
              backgroundImage: previewPattern,
              backgroundRepeat: 'repeat',
              border: '1px solid var(--tg-border)',
            }}
          >
            <div className="mx-auto flex max-w-md flex-col gap-2.5">
              <div
                className="self-start rounded-2xl rounded-bl-sm px-3.5 py-2 text-sm shadow-sm"
                style={{
                  backgroundColor: preset.vars.bubbleIn,
                  color: preset.vars.text,
                  border: '1px solid var(--tg-border)',
                }}
              >
                Как тебе новые уточки на обоях? 🦆
              </div>
              <div className="flex items-end justify-end gap-2 self-end">
                <div
                  className="rounded-2xl rounded-br-sm px-3.5 py-2 text-sm shadow-sm"
                  style={{
                    backgroundColor: bubbleOut,
                    color: preset.isDark ? '#FFF8D6' : '#261C03',
                    border: '1px solid var(--tg-border)',
                  }}
                >
                  Просто супер! И цвета огонь!
                  <span
                    className="ml-2 inline-block text-[11px] font-semibold"
                    style={{ color: accent }}
                  >
                    12:30
                  </span>
                </div>
                <img
                  src={STICKER_IMAGES.crown}
                  alt="Предпросмотр стикера"
                  className="h-12 w-12 rounded-2xl object-cover shadow-md border border-white/80"
                />
              </div>
            </div>
          </div>

          {/* 6 Curated Duck Color Presets */}
          <section>
            <h3 className="mb-2 font-display text-xs font-semibold">Готовые темы с уточками</h3>
            <div className="grid grid-cols-2 gap-2">
              {DUCK_THEMES.map((theme) => {
                const active = settings.presetId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...settings,
                        presetId: theme.id,
                        customAccent: undefined,
                        customWallpaperBg: undefined,
                        customBubbleOut: undefined,
                      })
                    }
                    className="relative flex flex-col items-start rounded-2xl p-3 text-left transition-all cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--tg-hover)' : 'var(--tg-bg)',
                      border: active
                        ? `2px solid ${theme.vars.accent}`
                        : '1px solid var(--tg-border)',
                    }}
                  >
                    <div className="flex w-full items-center justify-between">
                      <div className="flex -space-x-1.5">
                        {theme.previewSwatches.map((hex, i) => (
                          <span
                            key={i}
                            className="h-6 w-6 rounded-full border-2 border-white shadow-sm"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      {active && (
                        <span
                          className="flex h-5 w-5 items-center justify-center rounded-full"
                          style={{ backgroundColor: theme.vars.accent, color: theme.vars.accentText }}
                        >
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <div className="mt-2.5 text-[13.5px] font-bold leading-tight">{theme.name}</div>
                    <div className="text-[11.5px]" style={{ color: 'var(--tg-text-muted)' }}>
                      {theme.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Custom Color Pickers */}
          <section className="grid grid-cols-1 gap-3">
            {/* Accent Color */}
            <div>
              <div className="mb-2 text-xs font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
                Цвет акцента
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {CUSTOM_ACCENT_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onChange({ ...settings, customAccent: hex })}
                    className="h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer"
                    style={{
                      backgroundColor: hex,
                      borderColor: accent === hex ? 'var(--tg-text)' : 'rgba(255,255,255,0.7)',
                    }}
                    aria-label={`Акцент ${hex}`}
                  />
                ))}
                <label
                  title="Свой цвет"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold cursor-pointer overflow-hidden"
                  style={{ border: '1px dashed var(--tg-border-strong)' }}
                >
                  +
                  <input
                    type="color"
                    value={accent}
                    onChange={(e) => onChange({ ...settings, customAccent: e.target.value })}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {/* Wallpaper Tint */}
            <div>
              <div className="mb-2 text-xs font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
                Фон обоев
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {CUSTOM_WALLPAPER_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onChange({ ...settings, customWallpaperBg: hex })}
                    className="h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer"
                    style={{
                      backgroundColor: hex,
                      borderColor: wallpaperBg === hex ? 'var(--tg-text)' : 'rgba(133,94,0,0.2)',
                    }}
                    aria-label={`Фон ${hex}`}
                  />
                ))}
                <label
                  title="Свой цвет фона"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold cursor-pointer overflow-hidden"
                  style={{ border: '1px dashed var(--tg-border-strong)' }}
                >
                  +
                  <input
                    type="color"
                    value={wallpaperBg}
                    onChange={(e) => onChange({ ...settings, customWallpaperBg: e.target.value })}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {/* Outgoing Bubble Color */}
            <div>
              <div className="mb-2 text-xs font-semibold" style={{ color: 'var(--tg-text-muted)' }}>
                Цвет сообщений
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {CUSTOM_BUBBLE_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onChange({ ...settings, customBubbleOut: hex })}
                    className="h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer"
                    style={{
                      backgroundColor: hex,
                      borderColor: bubbleOut === hex ? 'var(--tg-text)' : 'rgba(133,94,0,0.2)',
                    }}
                    aria-label={`Пузырь ${hex}`}
                  />
                ))}
                <label
                  title="Свой цвет сообщений"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold cursor-pointer overflow-hidden"
                  style={{ border: '1px dashed var(--tg-border-strong)' }}
                >
                  +
                  <input
                    type="color"
                    value={bubbleOut}
                    onChange={(e) => onChange({ ...settings, customBubbleOut: e.target.value })}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          </section>

          {/* Duck Pattern Style */}
          <section>
            <h3 className="mb-2.5 font-display text-sm font-semibold">Узор уточек на фоне</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {PATTERN_OPTIONS.map((opt) => {
                const active = settings.patternStyle === opt.id;
                const patUrl = buildDuckWallpaperSvg(
                  opt.id,
                  preset.vars.wallpaperPatternColor,
                  0.26,
                  0.68
                );
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChange({ ...settings, patternStyle: opt.id })}
                    className="flex items-center gap-3 rounded-2xl p-2.5 text-left transition-all cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--tg-hover)' : 'var(--tg-bg)',
                      border: active
                        ? `2px solid ${accent}`
                        : '1px solid var(--tg-border)',
                    }}
                  >
                    <div
                      className="h-12 w-12 shrink-0 rounded-xl"
                      style={{
                        backgroundColor: wallpaperBg,
                        backgroundImage: patUrl,
                        border: '1px solid var(--tg-border)',
                      }}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-bold">{opt.name}</div>
                      <div className="truncate text-[11.5px]" style={{ color: 'var(--tg-text-muted)' }}>
                        {opt.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Sliders & Quack Sound */}
          <section className="grid grid-cols-1 gap-3">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                <span style={{ color: 'var(--tg-text-muted)' }}>Яркость уточек на обоях</span>
                <span className="tabular-nums">{Math.round(settings.patternOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.34}
                step={0.01}
                value={settings.patternOpacity}
                onChange={(e) => onChange({ ...settings, patternOpacity: parseFloat(e.target.value) })}
                className="w-full accent-amber-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                <span style={{ color: 'var(--tg-text-muted)' }}>Размер уточек</span>
                <span className="tabular-nums">{Math.round(settings.patternScale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.65}
                max={1.45}
                step={0.05}
                value={settings.patternScale}
                onChange={(e) => onChange({ ...settings, patternScale: parseFloat(e.target.value) })}
                className="w-full accent-amber-600 cursor-pointer"
              />
            </div>
          </section>

          {/* Sound Toggle */}
          <div
            className="flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5"
            style={{ backgroundColor: 'var(--tg-bg)', border: '1px solid var(--tg-border)' }}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              {settings.quackSound ? (
                <Volume2 className="h-4 w-4 shrink-0" style={{ color: 'var(--tg-accent)' }} />
              ) : (
                <VolumeX className="h-4 w-4 shrink-0" style={{ color: 'var(--tg-text-soft)' }} />
              )}
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold">Звуки «кря»</div>
                <div className="truncate text-[11px]" style={{ color: 'var(--tg-text-muted)' }}>
                  Отклик на стикеры и сообщения
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={onQuackTest}
                className="rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--tg-surface)',
                  border: '1px solid var(--tg-border)',
                  color: 'var(--tg-text)',
                }}
              >
                Кря!
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...settings, quackSound: !settings.quackSound })}
                className="relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer"
                style={{
                  backgroundColor: settings.quackSound ? accent : 'var(--tg-border-strong)',
                }}
                aria-label="Переключить звук кря"
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    settings.quackSound ? 'left-[22px]' : 'left-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
        </div>
      </div>
    </>
  );
}
