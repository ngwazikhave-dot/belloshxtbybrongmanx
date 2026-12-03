"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const WISHLIST_STORAGE_KEY = "belloshxt:local-lists:wishlist:v1";
const RECENT_STORAGE_KEY = "belloshxt:local-lists:recent:v1";
const MAX_RECENT_IDS = 12;

type LocalListsContextValue = {
  wishlistIds: string[];
  recentIds: string[];
  ready: boolean;
  toggleWishlist: (id: string) => void;
  isWishlisted: (id: string) => boolean;
  trackRecentlyViewed: (id: string) => void;
};

const LocalListsContext = createContext<LocalListsContextValue | null>(null);

function readIds(key: string, limit = Number.POSITIVE_INFINITY): string[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];

    const ids: string[] = [];
    const seen = new Set<string>();
    for (const candidate of value) {
      if (typeof candidate !== "string" || !candidate.trim() || seen.has(candidate)) continue;
      ids.push(candidate);
      seen.add(candidate);
      if (ids.length >= limit) break;
    }
    return ids;
  } catch {
    return [];
  }
}

function writeIds(key: string, ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // Storage may be disabled or full; the in-memory state remains usable.
  }
}

export function LocalListsProvider({ children }: { children: React.ReactNode }) {
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const wishlistRef = useRef<string[]>([]);
  const recentRef = useRef<string[]>([]);

  useEffect(() => {
    const syncFromStorage = (event: StorageEvent) => {
      if (event.key === WISHLIST_STORAGE_KEY || event.key === null) {
        const next = readIds(WISHLIST_STORAGE_KEY);
        wishlistRef.current = next;
        setWishlistIds(next);
      }
      if (event.key === RECENT_STORAGE_KEY || event.key === null) {
        const next = readIds(RECENT_STORAGE_KEY, MAX_RECENT_IDS);
        recentRef.current = next;
        setRecentIds(next);
      }
    };

    window.addEventListener("storage", syncFromStorage);

    const hydrationTimer = window.setTimeout(() => {
      const wishlist = readIds(WISHLIST_STORAGE_KEY);
      const recent = readIds(RECENT_STORAGE_KEY, MAX_RECENT_IDS);
      wishlistRef.current = wishlist;
      recentRef.current = recent;
      setWishlistIds(wishlist);
      setRecentIds(recent);
      setReady(true);
    }, 0);

    return () => {
      window.clearTimeout(hydrationTimer);
      window.removeEventListener("storage", syncFromStorage);
    };
  }, []);

  const toggleWishlist = useCallback((id: string) => {
    if (!id) return;
    const current = wishlistRef.current;
    const next = current.includes(id) ? current.filter((savedId) => savedId !== id) : [...current, id];
    wishlistRef.current = next;
    setWishlistIds(next);
    writeIds(WISHLIST_STORAGE_KEY, next);
  }, []);

  const isWishlisted = useCallback((id: string) => wishlistIds.includes(id), [wishlistIds]);

  const trackRecentlyViewed = useCallback((id: string) => {
    if (!id) return;
    const next = [id, ...recentRef.current.filter((recentId) => recentId !== id)].slice(0, MAX_RECENT_IDS);
    recentRef.current = next;
    setRecentIds(next);
    writeIds(RECENT_STORAGE_KEY, next);
  }, []);

  return (
    <LocalListsContext.Provider value={{ wishlistIds, recentIds, ready, toggleWishlist, isWishlisted, trackRecentlyViewed }}>
      {children}
    </LocalListsContext.Provider>
  );
}

export function useLocalLists() {
  const context = useContext(LocalListsContext);
  if (!context) throw new Error("useLocalLists must be used within a LocalListsProvider");
  return context;
}
