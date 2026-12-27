import React, { useEffect, useState } from 'react';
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
    Icon: Compass
  },
  {
    id: 'map',
    label: 'Full Map',
    ariaLabel: 'Switch to Full Map View',
    Icon: MapIcon
  },
  {
    id: 'jobs',
    label: 'Jobs Board',
    ariaLabel: 'Switch to Jobs Board View',
    Icon: Briefcase
  },
  {
    id: 'companies',
    label: 'Directory',
    ariaLabel: 'Switch to Directory View',
    Icon: Building2
  }
];

export default function FloatingTabBar({ viewMode, setViewMode }) {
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

  const expand = () => setIsCompact(false);

  return (
    <nav
      className={`ios-floating-bar ${isCompact ? 'is-compact' : ''}`}
      aria-label="Primary View Navigation"
      onPointerEnter={expand}
      onFocusCapture={expand}
    >
      {TABS.map(({ id, label, ariaLabel, Icon }) => {
        const isActive = viewMode === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setViewMode(id)}
            aria-current={isActive ? 'page' : undefined}
            aria-label={ariaLabel}
            className="ios-floating-tab"
          >
            <span className="ios-floating-ico" aria-hidden="true">
              <Icon className="w-[18px] h-[18px] shrink-0" />
            </span>
            <span className="ios-floating-lbl">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
