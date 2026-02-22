import { useCallback, useEffect, useState } from "react";
import * as whitelistService from "~services/whitelist";

export type WhitelistEntry = whitelistService.WhitelistEntry;

export interface UseWhitelistResult {
  entries: WhitelistEntry[];
  loading: boolean;
  add: (entry: WhitelistEntry) => Promise<void>;
  remove: (entry: WhitelistEntry) => Promise<void>;
  refetch: () => Promise<void>;
  isWhitelisted: (url: string | undefined) => boolean;
}

export function useWhitelist(): UseWhitelistResult {
  const [entries, setEntries] = useState<WhitelistEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    setLoading(true);
    try {
      const list = await whitelistService.getWhitelist();
      setEntries(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    return whitelistService.onWhitelistChange((list) => setEntries(list));
  }, []);

  const add = useCallback(
    async (entry: WhitelistEntry) => {
      await whitelistService.addToWhitelist(entry);
      await refetch();
    },
    [refetch]
  );

  const remove = useCallback(
    async (entry: WhitelistEntry) => {
      await whitelistService.removeFromWhitelist(entry);
      await refetch();
    },
    [refetch]
  );

  const isWhitelisted = useCallback(
    (url: string | undefined) => whitelistService.isWhitelisted(url, entries),
    [entries]
  );

  return { entries, loading, add, remove, refetch, isWhitelisted };
}
