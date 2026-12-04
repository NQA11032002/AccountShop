'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { recordWebsiteVisit } from '@/lib/api';

const storageKey = 'qai.website-visit';
const vietnamDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Ho_Chi_Minh',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

type DailyVisit = { date: string; id: string; recorded: boolean };
let currentVisit: DailyVisit | undefined;
let pendingVisit: DailyVisit | undefined;

function rememberVisit(visit: DailyVisit) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(visit));
  } catch {
    // The current document can still deduplicate visits when storage is unavailable.
  }
}

function getDailyVisit(date: string): DailyVisit {
  if (currentVisit?.date === date) return currentVisit;

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as Partial<DailyVisit> | null;
    if (saved?.date === date && typeof saved.id === 'string' && /^[a-f0-9]{32}$/.test(saved.id)) {
      currentVisit = { date, id: saved.id, recorded: saved.recorded === true };
      return currentVisit;
    }
  } catch {
    // Continue with a fresh ID if storage is unavailable or the saved visit is invalid.
  }

  const bytes = window.crypto.getRandomValues(new Uint8Array(16));
  const id = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  currentVisit = { date, id, recorded: false };
  rememberVisit(currentVisit);
  return currentVisit;
}

export default function WebsiteVisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || /^\/(admin|collaborator)(\/|$)/.test(pathname)) return;

    function trackVisibleVisit() {
      if (document.visibilityState !== 'visible' || !window.crypto?.getRandomValues) return;
      const visit = getDailyVisit(vietnamDate.format(new Date()));
      if (visit.recorded || pendingVisit === visit) return;

      pendingVisit = visit;
      void recordWebsiteVisit(visit.id)
        .then(() => {
          visit.recorded = true;
          if (currentVisit === visit) rememberVisit(visit);
        })
        .catch(() => {
          // Retry with the same ID when the visitor navigates or returns to the tab.
        })
        .finally(() => {
          if (pendingVisit === visit) pendingVisit = undefined;
        });
    }

    trackVisibleVisit();
    document.addEventListener('visibilitychange', trackVisibleVisit);
    return () => document.removeEventListener('visibilitychange', trackVisibleVisit);
  }, [pathname]);

  return null;
}
