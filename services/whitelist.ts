const STORAGE_KEY = "tabtrim-whitelist";

export type WhitelistEntry = string;

async function getStorage(): Promise<WhitelistEntry[]> {
  if (typeof chrome?.storage?.local?.get !== "function") return [];
  const result = await chrome.storage.local.get(STORAGE_KEY);
  const raw = result[STORAGE_KEY];
  if (Array.isArray(raw)) return raw.filter((x) => typeof x === "string" && x.trim() !== "");
  if (raw != null) return [String(raw).trim()].filter(Boolean);
  return [];
}

async function setStorage(entries: WhitelistEntry[]): Promise<void> {
  if (typeof chrome?.storage?.local?.set !== "function") return;
  const normalized = [...new Set(entries.map((e) => e.trim()).filter(Boolean))];
  await chrome.storage.local.set({ [STORAGE_KEY]: normalized });
}

/**
 * Returns whether a URL matches any whitelist pattern.
 * Matching is case-insensitive; a tab is kept if its URL contains any pattern.
 */
export function isWhitelisted(url: string | undefined, patterns: WhitelistEntry[]): boolean {
  if (!url || patterns.length === 0) return false;
  const lower = url.toLowerCase();
  return patterns.some((p) => p.trim() !== "" && lower.includes(p.trim().toLowerCase()));
}

/**
 * Get the current whitelist (URL patterns to always keep).
 */
export async function getWhitelist(): Promise<WhitelistEntry[]> {
  return getStorage();
}

/**
 * Replace the entire whitelist.
 */
export async function setWhitelist(entries: WhitelistEntry[]): Promise<void> {
  await setStorage(entries);
}

/**
 * Add one entry. No-op if already present (after normalizing).
 */
export async function addToWhitelist(entry: WhitelistEntry): Promise<void> {
  const current = await getStorage();
  const trimmed = entry.trim();
  if (!trimmed || current.some((e) => e.trim().toLowerCase() === trimmed.toLowerCase())) return;
  await setStorage([...current, trimmed]);
}

/**
 * Remove one entry (matches by string, case-insensitive).
 */
export async function removeFromWhitelist(entry: WhitelistEntry): Promise<void> {
  const current = await getStorage();
  const key = entry.trim().toLowerCase();
  if (!key) return;
  await setStorage(current.filter((e) => e.trim().toLowerCase() !== key));
}

/**
 * Subscribe to whitelist changes (e.g. from another tab or options).
 */
export function onWhitelistChange(callback: (entries: WhitelistEntry[]) => void): () => void {
  if (typeof chrome?.storage?.onChanged?.addListener !== "function") return () => {};
  const listener = (
    changes: { [key: string]: chrome.storage.StorageChange },
    areaName: string
  ) => {
    if (areaName !== "local" || !changes[STORAGE_KEY]) return;
    const next = changes[STORAGE_KEY].newValue;
    const list = Array.isArray(next) ? next : next != null ? [String(next)] : [];
    callback(list.filter((x): x is string => typeof x === "string"));
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}
