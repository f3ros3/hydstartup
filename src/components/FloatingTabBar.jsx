import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Compass,
  Map as MapIcon,
  Briefcase,
  Building2
} from 'lucide-react';

const TABS = [
  {
    id: 'split',
    label: 'Split View',
    ariaLabel: 'Switch to Split Map and Startups View',
    Icon: Compass,
    fx: 'spin'
  },
  {
    id: 'map',
    label: 'Full Map',
    ariaLabel: 'Switch to Full Map View',
    Icon: MapIcon,
    fx: 'pop'
  },
  {
    id: 'jobs',
    label: 'Jobs Board',
    ariaLabel: 'Switch to Jobs Board View',
    Icon: Briefcase,
    fx: 'glow'
  },
  {
    id: 'companies',
    label: 'Directory',
    ariaLabel: 'Switch to Directory View',
    Icon: Building2,
    fx: 'wave'
  }
];

export default function FloatingTabBar({ viewMode, setViewMode }) {
  const [isCompact, setIsCompact] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [fx, setFx] = useState({ index: -1, count: 0 });
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, ready: false });
  const slotRef = useRef(null);
  const navRef = useRef(null);
  const tabRefs = useRef([]);

  const activeIndex = Math.max(0, TABS.findIndex((t) => t.id === viewMode));

  const updatePill = useCallback(() => {
    const nav = navRef.current;
    const activeEl = tabRefs.current[activeIndex];
    if (!nav || !activeEl) return;
    setPillStyle({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      ready: true
    });
  }, [activeIndex]);

  useLayoutEffect(() => {
    updatePill();
    const t = setTimeout(updatePill, 380);
    return () => clearTimeout(t);
  }, [updatePill, isCompact, isPinned]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(updatePill);
    ro.observe(nav);
    return () => ro.disconnect();
  }, [updatePill]);

  useEffect(() => {
    const THRESHOLD = 10;
    let last = window.scrollY || document.documentElement.scrollTop || 0;
    let idleTimer;

    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const slotTop = slotRef.current ? slotRef.current.getBoundingClientRect().top : 999;
      setIsPinned(slotTop <= 12);

      if (y > last + THRESHOLD && y > 40) {
        setIsCompact(true);
      } else if (y < last - THRESHOLD) {
        setIsCompact(false);
      }
      last = y;
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => setIsCompact(false), 600);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      clearTimeout(idleTimer);
    };
  }, []);

  const expand = () => setIsCompact(false);

  return (
    <div ref={slotRef} className="relative z-40 w-full flex justify-center py-2 min-h-[68px]">
      <div
        className={`${
          isPinned ? 'fixed top-3 left-0 right-0 z-50' : 'relative'
        } w-full flex justify-center pointer-events-none`}
      >
        <nav
          ref={navRef}
          className={`ios-floating-bar pointer-events-auto ${isCompact ? 'is-compact' : ''}`}
          aria-label="Primary View Navigation"
          onPointerEnter={expand}
          onFocusCapture={expand}
        >
          {/* Smooth sliding active pill */}
          <span
            aria-hidden="true"
            className="ios-floating-active-pill"
            style={{
              width: `${pillStyle.width}px`,
              transform: `translate3d(${pillStyle.left}px, 0, 0)`,
              opacity: pillStyle.ready ? 1 : 0
            }}
          />

          {TABS.map(({ id, label, ariaLabel, Icon, fx: fxKind }, idx) => {
            const isActive = idx === activeIndex;
            const isPlaying = fx.index === idx;
            return (
              <button
                key={id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => {
                  setFx((prev) => ({ index: idx, count: prev.count + 1 }));
                  setViewMode(id);
                }}
                aria-current={isActive ? 'page' : undefined}
                aria-label={ariaLabel}
                className="ios-floating-tab"
              >
                <span
                  key={isPlaying ? fx.count : 0}
                  className="ios-floating-ico nv-ico"
                  data-fx={isPlaying ? fxKind : undefined}
                  aria-hidden="true"
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                </span>
                <span className="ios-floating-lbl">{label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
