import { useCallback, useEffect, useState } from "react";

export interface TabInfo {
  id: number;
  url?: string;
  title?: string;
  favIconUrl?: string;
  active: boolean;
  pinned: boolean;
  index: number;
  windowId: number;
}

export interface UseTabsQueryResult {
  tabs: TabInfo[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

function mapChromeTab(tab: chrome.tabs.Tab): TabInfo {
  return {
    id: tab.id!,
    url: tab.url,
    title: tab.title,
    favIconUrl: tab.favIconUrl,
    active: tab.active ?? false,
    pinned: tab.pinned ?? false,
    index: tab.index ?? -1,
    windowId: tab.windowId ?? -1,
  };
}

export function useTabsQuery(): UseTabsQueryResult {
  const [tabs, setTabs] = useState<TabInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTabs = useCallback(async () => {
    if (typeof chrome?.tabs?.query !== "function") {
      setError(new Error("Chrome tabs API is not available"));
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const chromeTabs = await chrome.tabs.query({ currentWindow: true });
      setTabs(chromeTabs.filter((t) => t.id != null).map(mapChromeTab));
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
      setTabs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTabs();
  }, [fetchTabs]);

  useEffect(() => {
    if (typeof chrome?.tabs?.onUpdated?.addListener !== "function") return;
    const listener = () => fetchTabs();
    chrome.tabs.onUpdated.addListener(listener);
    chrome.tabs.onCreated.addListener(listener);
    chrome.tabs.onRemoved.addListener(listener);
    chrome.tabs.onMoved.addListener(listener);
    return () => {
      chrome.tabs.onUpdated.removeListener(listener);
      chrome.tabs.onCreated.removeListener(listener);
      chrome.tabs.onRemoved.removeListener(listener);
      chrome.tabs.onMoved.removeListener(listener);
    };
  }, [fetchTabs]);

  return { tabs, loading, error, refetch: fetchTabs };
}
