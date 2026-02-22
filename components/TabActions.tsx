import { useCallback, useState } from "react";
import { theme } from "~constants/theme";
import { useTabs } from "~providers/TabsProvider";
import { getWhitelist, isWhitelisted } from "~services/whitelist";

const { colors, spacing, radius, fontSize } = theme;

async function getCurrentWindowTabs(): Promise<chrome.tabs.Tab[]> {
  if (typeof chrome?.tabs?.query !== "function") return [];
  return chrome.tabs.query({ currentWindow: true });
}

export function TabActions() {
  const { tabs, refetch } = useTabs();
  const [busy, setBusy] = useState(false);

  const runClose = useCallback(
    async (getIdsToClose: (tabs: chrome.tabs.Tab[]) => number[]) => {
      if (busy) return;
      setBusy(true);
      try {
        const windowTabs = await getCurrentWindowTabs();
        const ids = getIdsToClose(windowTabs);
        if (ids.length > 0) await chrome.tabs.remove(ids);
        await refetch();
      } finally {
        setBusy(false);
      }
    },
    [busy, refetch]
  );

  const closeAllTabs = useCallback(
    () =>
      runClose((windowTabs) =>
        windowTabs.map((t) => t.id).filter((id): id is number => id != null)
      ),
    [runClose]
  );

  const closeEverythingButCurrent = useCallback(
    () =>
      runClose((windowTabs) => {
        const activeId = windowTabs.find((t) => t.active)?.id;
        return windowTabs
          .filter((t) => t.id != null && t.id !== activeId)
          .map((t) => t.id!);
      }),
    [runClose]
  );

  const closeEverythingButWhitelist = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      const [patterns, windowTabs] = await Promise.all([
        getWhitelist(),
        getCurrentWindowTabs(),
      ]);
      const ids = windowTabs
        .filter((t) => t.id != null && !isWhitelisted(t.url, patterns))
        .map((t) => t.id!);
      if (ids.length > 0) await chrome.tabs.remove(ids);
      await refetch();
    } finally {
      setBusy(false);
    }
  }, [busy, refetch]);

  const disabled = busy || tabs.length === 0;

  const buttonBase: React.CSSProperties = {
    flex: 1,
    padding: "10px 12px",
    fontSize: fontSize.sm,
    fontWeight: 600,
    border: "none",
    borderRadius: radius.lg,
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.6 : 1,
  };

  return (
    <div
      style={{
        padding: spacing.xl,
        borderTop: `1px solid ${colors.border}`,
        marginTop: "auto",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: spacing.md }}>
        <button
          type="button"
          style={{ ...buttonBase, background: colors.closeAll, color: colors.white }}
          onClick={closeAllTabs}
          disabled={disabled}
          title="Close every tab in this window"
        >
          Close all
        </button>
        <button
          type="button"
          style={{ ...buttonBase, background: colors.keepCurrent, color: colors.white }}
          onClick={closeEverythingButCurrent}
          disabled={disabled}
          title="Keep only the current tab"
        >
          Keep current only
        </button>
        <button
          type="button"
          style={{ ...buttonBase, background: colors.whitelist, color: colors.white }}
          onClick={closeEverythingButWhitelist}
          disabled={disabled}
          title="Keep only tabs whose URL matches your whitelist"
        >
          Keep whitelist only
        </button>
      </div>
    </div>
  );
}
