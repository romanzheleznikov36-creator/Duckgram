import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';

export interface LiquidDockItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: number;
  onSelect: () => void;
}

interface LiquidBottomDockProps {
  items: LiquidDockItem[];
  activeId: string;
  className?: string;
  embedded?: boolean;
}

export function LiquidBottomDock({
  items,
  activeId,
  className = '',
  embedded = false,
}: LiquidBottomDockProps) {
  const count = items.length;
  const activeIndex = Math.max(
    0,
    items.findIndex((i) => i.id === activeId)
  );

  const navRef = useRef<HTMLElement>(null);
  const pointerDownXRef = useRef<number | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const hasDraggedRef = useRef(false);
  const justDraggedRef = useRef(false);
  const justDraggedTimerRef = useRef<number | null>(null);
  const stretchTimerRef = useRef<number | null>(null);
  const prevIndexRef = useRef(activeIndex);

  const [lensPos, setLensPos] = useState(activeIndex);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isPressing, setIsPressing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isStretching, setIsStretching] = useState(false);
  const [rubberShiftX, setRubberShiftX] = useState(0);
  const [spotX, setSpotX] = useState(((activeIndex + 0.5) / Math.max(1, count)) * 100);
  const [popKey, setPopKey] = useState(0);

  // Sync resting lens position & trigger liquid droplet elongation when activeId changes
  useEffect(() => {
    if (isDragging) return;
    if (prevIndexRef.current !== activeIndex) {
      prevIndexRef.current = activeIndex;
      setIsStretching(true);
      setPopKey((k) => k + 1);
      if (stretchTimerRef.current) window.clearTimeout(stretchTimerRef.current);
      stretchTimerRef.current = window.setTimeout(() => {
        setIsStretching(false);
      }, 240);
    }
    setLensPos(activeIndex);
    setSpotX(((activeIndex + 0.5) / Math.max(1, count)) * 100);
  }, [activeIndex, count, isDragging]);

  useEffect(() => {
    return () => {
      if (stretchTimerRef.current) window.clearTimeout(stretchTimerRef.current);
      if (justDraggedTimerRef.current) window.clearTimeout(justDraggedTimerRef.current);
    };
  }, []);

  const computeFromClientX = (clientX: number) => {
    const el = navRef.current;
    if (!el || count <= 0) return { clampedPos: 0, nearestIdx: 0, pct: 50, overflow: 0 };
    const rect = el.getBoundingClientRect();
    const pad = 5;
    const innerWidth = Math.max(1, rect.width - pad * 2);
    const slotWidth = innerWidth / count;
    const relX = clientX - rect.left - pad;
    const rawPos = relX / slotWidth - 0.5;
    const maxIdx = count - 1;

    let overflow = 0;
    if (rawPos < 0) overflow = rawPos;
    else if (rawPos > maxIdx) overflow = rawPos - maxIdx;

    // Gentle elastic resistance at the edges like iOS 26 tab bar
    const clampedPos =
      overflow < 0
        ? overflow * 0.14
        : overflow > 0
          ? maxIdx + overflow * 0.14
          : rawPos;

    const nearestIdx = Math.max(0, Math.min(maxIdx, Math.round(rawPos)));
    const pct = Math.max(0, Math.min(100, (relX / innerWidth) * 100));
    return { clampedPos, nearestIdx, pct, overflow };
  };

  const resetPointerState = () => {
    activePointerIdRef.current = null;
    pointerDownXRef.current = null;
    hasDraggedRef.current = false;
    setIsPressing(false);
    setIsDragging(false);
    setRubberShiftX(0);
    setHoveredIndex(null);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    activePointerIdRef.current = e.pointerId;
    pointerDownXRef.current = e.clientX;
    hasDraggedRef.current = false;
    setIsPressing(true);

    const { nearestIdx, pct } = computeFromClientX(e.clientX);
    setHoveredIndex(nearestIdx);
    setSpotX(pct);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const el = navRef.current;
    if (!el) return;
    const { clampedPos, nearestIdx, pct, overflow } = computeFromClientX(e.clientX);
    setSpotX(pct);

    if (activePointerIdRef.current !== e.pointerId || pointerDownXRef.current === null) {
      return;
    }

    const delta = Math.abs(e.clientX - pointerDownXRef.current);
    if (delta > 6 && !hasDraggedRef.current) {
      hasDraggedRef.current = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic capture failures
      }
    }

    if (hasDraggedRef.current) {
      setLensPos(clampedPos);
      setHoveredIndex(nearestIdx);
      setRubberShiftX(Math.max(-6, Math.min(6, overflow * 6)));
    }
  };

  const finishPointer = (e: ReactPointerEvent<HTMLElement>, cancel: boolean) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }

    const wasDragging = hasDraggedRef.current;
    const { nearestIdx } = computeFromClientX(e.clientX);

    resetPointerState();

    if (wasDragging) {
      // Suppress the browser's synthetic follow-up click right after dragging
      justDraggedRef.current = true;
      if (justDraggedTimerRef.current) window.clearTimeout(justDraggedTimerRef.current);
      justDraggedTimerRef.current = window.setTimeout(() => {
        justDraggedRef.current = false;
      }, 120);

      if (!cancel && items[nearestIdx]) {
        setLensPos(nearestIdx);
        setSpotX(((nearestIdx + 0.5) / Math.max(1, count)) * 100);
        prevIndexRef.current = nearestIdx;
        setPopKey((k) => k + 1);
        items[nearestIdx].onSelect();
      } else {
        setLensPos(activeIndex);
        setSpotX(((activeIndex + 0.5) / Math.max(1, count)) * 100);
      }
    } else if (cancel) {
      setLensPos(activeIndex);
      setSpotX(((activeIndex + 0.5) / Math.max(1, count)) * 100);
    }
  };

  const handlePointerLeave = () => {
    if (!hasDraggedRef.current) {
      resetPointerState();
      setSpotX(((activeIndex + 0.5) / Math.max(1, count)) * 100);
    }
  };

  const highlightedIndex = isDragging && hoveredIndex !== null ? hoveredIndex : activeIndex;

  // Dynamic liquid lens transform: swells when pressed/dragged, elongates horizontally mid-flight
  const lensScaleX = isDragging ? 1.18 : isPressing ? 1.08 : isStretching ? 1.14 : 1;
  const lensScaleY = isDragging ? 1.24 : isPressing ? 1.12 : isStretching ? 0.94 : 1;

  return (
    <div
      className={
        embedded
          ? `anim-dock-up relative z-30 flex w-full shrink-0 justify-center px-2 pt-1 pb-[env(safe-area-inset-bottom)] ${className}`
          : `anim-dock-up pointer-events-none fixed inset-x-0 bottom-[max(12px,env(safe-area-inset-bottom))] z-30 flex justify-center px-3 md:left-[10px] md:right-auto md:bottom-[20px] md:w-[340px] md:px-2 lg:left-[92px] lg:w-[366px] ${className}`
      }
    >
      <nav
        ref={navRef}
        aria-label="Нижняя панель навигации DuckGram"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishPointer(e, false)}
        onPointerCancel={(e) => finishPointer(e, true)}
        onPointerLeave={handlePointerLeave}
        className={`ios-liquid-dock pointer-events-auto relative flex w-full items-center rounded-full p-[5px] touch-none select-none ${
          embedded ? 'h-[56px]' : 'h-[62px]'
        } ${
          count <= 3 ? 'max-w-[308px]' : 'max-w-[420px]'
        } ${
          isDragging ? 'is-scrubbing' : isPressing ? 'is-pressing' : ''
        }`}
        style={{
          transform: `translate3d(${rubberShiftX}px, 0, 0) scale(${isPressing ? 1.028 : 1})`,
          ['--lg-spot-x' as string]: `${spotX}%`,
        }}
      >
        {/* Optical Caustic Specular Spotlight Following Finger / Active Tab */}
        <div aria-hidden="true" className="ios-liquid-dock-caustic pointer-events-none absolute inset-0 rounded-full" />

        {/* Subtle Inner Chromatic Glass Rim */}
        <div aria-hidden="true" className="ios-liquid-dock-rim pointer-events-none absolute inset-0 rounded-full" />

        {/* Signature iPhone iOS 26 Liquid Glass Droplet Lens Indicator */}
        <div
          aria-hidden="true"
          className={`ios-liquid-lens pointer-events-none absolute bottom-[5px] top-[5px] left-[5px] rounded-full ${
            isDragging ? 'is-lifted' : isPressing ? 'is-pressed' : ''
          }`}
          style={{
            width: `calc((100% - 10px) / ${count})`,
            transform: `translate3d(${lensPos * 100}%, 0, 0) scale(${lensScaleX}, ${lensScaleY})`,
          }}
        >
          {/* Upper curved glass specular crescent */}
          <span className="ios-liquid-lens-sheen" />
        </div>

        {items.map((item, idx) => {
          const isHighlighted = idx === highlightedIndex;
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (justDraggedRef.current) return;
                prevIndexRef.current = idx;
                setPopKey((k) => k + 1);
                item.onSelect();
              }}
              aria-current={isActive ? 'page' : undefined}
              className="ios-liquid-dock-btn relative z-10 flex h-full flex-1 flex-col items-center justify-center gap-[3px] rounded-full px-0.5 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60"
              style={{
                color: isHighlighted ? 'var(--tg-accent-hover)' : 'var(--tg-text)',
              }}
            >
              <span
                key={isHighlighted ? `${item.id}-${popKey}` : item.id}
                className={`relative flex h-[22px] w-[22px] items-center justify-center transition-transform duration-300 ${
                  isHighlighted
                    ? isDragging
                      ? 'scale-[1.16] -translate-y-[1px]'
                      : 'scale-[1.08] anim-ios-icon-pop'
                    : 'opacity-72'
                }`}
              >
                {item.icon}
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className="ios-liquid-badge absolute -right-2.5 -top-1 min-w-[16px] rounded-full px-1 text-[9.5px] font-bold leading-[15px] text-center tabular-nums"
                    style={{
                      backgroundColor: 'var(--tg-unread-bg)',
                      color: 'var(--tg-unread-text)',
                    }}
                  >
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </span>
              <span
                className={`text-[9.5px] lg:text-[10px] leading-none tracking-[-0.015em] whitespace-nowrap transition-all duration-200 ${
                  isHighlighted ? 'font-bold opacity-100' : 'font-medium opacity-72'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
