'use client';

import { useEffect, useRef } from 'react';
import { useScratchpadStore } from '@/stores/useScratchpadStore';

const AUTOSAVE_DEBOUNCE_MS = 500;
const LOCAL_STORAGE_PREFIX = 'planner_os_scratch_';

export function useScratchpad() {
  const {
    content,
    noteDate,
    setContent,
    setIsSaving,
    setLastSavedAt,
  } = useScratchpadStore();

  const isInitialMount = useRef(true);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  // 1. Initial Load: Local Cache first, then Remote API
  useEffect(() => {
    const storageKey = `${LOCAL_STORAGE_PREFIX}${noteDate}`;
    const cachedContent = localStorage.getItem(storageKey);
    if (cachedContent !== null) {
      setContent(cachedContent);
    }

    async function fetchRemoteNote() {
      try {
        const res = await fetch(`/api/scratchpad?date=${noteDate}`);
        if (res.ok) {
          const data = (await res.json()) as { content?: string; updatedAt?: string };
          if (data && typeof data.content === 'string') {
            setContent(data.content);
            localStorage.setItem(storageKey, data.content);
            if (data.updatedAt) {
              setLastSavedAt(new Date(data.updatedAt));
            }
          }
        }
      } catch {
        // Fallback gracefully on network error or offline
      }
    }

    fetchRemoteNote();
  }, [noteDate, setContent, setLastSavedAt]);

  // 2. Debounced Autosave on Content Change
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const storageKey = `${LOCAL_STORAGE_PREFIX}${noteDate}`;
    localStorage.setItem(storageKey, content);

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    setIsSaving(true);

    debounceTimer.current = setTimeout(async () => {
      try {
        const res = await fetch('/api/scratchpad', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ noteDate, content }),
        });

        if (res.ok) {
          setLastSavedAt(new Date());
        }
      } catch {
        // Preserved in local storage
      } finally {
        setIsSaving(false);
      }
    }, AUTOSAVE_DEBOUNCE_MS);

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [content, noteDate, setIsSaving, setLastSavedAt]);
}
