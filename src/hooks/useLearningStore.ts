'use client';

import { useCallback, useEffect, useState } from 'react';
import { LearningStoreData, readLocalStore } from '@/features/storage';
import { fetchAndMergeSupabaseStore } from '@/features/storage/supabase-sync';

export function useLearningStore() {
  const [store, setStore] = useState<LearningStoreData | null>(null);

  const refresh = useCallback(() => {
    setStore(readLocalStore());
  }, []);

  useEffect(() => {
    refresh();
    fetchAndMergeSupabaseStore().then((merged) => {
      setStore(merged);
    });
  }, [refresh]);

  return { store, refresh };
}
