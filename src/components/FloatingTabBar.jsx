import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Map as MapIcon,
  Briefcase,
  Building2
} from 'lucide-react';
import { LiquidNavbar } from './ui/liquid-glass-navbar';

const TAB_MODES = ['split', 'map', 'jobs', 'companies'];

export default function FloatingTabBar({ viewMode, setViewMode, isDark = true }) {
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    const THRESHOLD = 10;
    let last = window.scrollY || document.documentElement.scrollTop || 0;
    let idleTimer;

    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      if (y > last + THRESHOLD && y > 40) {
        setIsCompact(true);
      } else if (y < last - THRESHOLD) {
        setIsCompact(false);
      }
      last = y;
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => setIsCompact(false), 600);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(idleTimer);
    };
  }, []);

  const items = useMemo(
    () => [
      {
        label: 'Split View',
        icon: <Compass className="w-[18px] h-[18px]" />,
        fx: 'spin'
      },
      {
        label: 'Full Map',
        icon: <MapIcon className="w-[18px] h-[18px]" />,
        fx: 'pop'
      },
      {
        label: 'Jobs Board',
        icon: <Briefcase className="w-[18px] h-[18px]" />,
        fx: 'glow'
      },
      {
        label: 'Directory',
        icon: <Building2 className="w-[18px] h-[18px]" />,
        fx: 'wave'
      }
    ],
    []
  );

  const activeIndex = Math.max(0, TAB_MODES.indexOf(viewMode));
  const expand = () => setIsCompact(false);

  return (
    <div className="sticky top-3 z-40 w-full flex justify-center pointer-events-none py-2">
      <div
        className="pointer-events-auto"
        onPointerEnter={expand}
        onFocusCapture={expand}
      >
        <LiquidNavbar
          items={items}
          active={activeIndex}
          onChange={(index) => {
            const nextMode = TAB_MODES[index];
            if (nextMode) setViewMode(nextMode);
          }}
          tone={isDark ? 'dark' : 'light'}
          compact={isCompact}
        />
      </div>
    </div>
  );
}
