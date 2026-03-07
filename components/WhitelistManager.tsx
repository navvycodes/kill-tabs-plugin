import { useCallback, useState } from "react";
import { theme } from "~constants/theme";
import { useWhitelist } from "~hooks/useWhitelist";

const { colors, spacing, radius, fontSize } = theme;

const WHITELIST_LIST_HEIGHT = "60px";

export function WhitelistManager() {
  const { entries, add, remove, loading } = useWhitelist();
  const [input, setInput] = useState("");
  const [adding, setAdding] = useState(false);

  const handleAdd = useCallback(
    async (value: string) => {
      const trimmed = value.trim();
      if (!trimmed || adding) return;
      setAdding(true);
      try {
        await add(trimmed);
        setInput("");
      } finally {
        setAdding(false);
      }
    },
    [add, adding],
  );

  const addDisabled = adding || !input.trim();

  return (
    <div
      style={{
        padding: spacing.xl,
        borderTop: `1px solid ${colors.border}`,
      }}
    >
      <h3
        style={{
          margin: `0 0 ${spacing.md}`,
          fontSize: fontSize.md,
          fontWeight: 600,
        }}
      >
        Always keep these URLs
      </h3>
      <p
        style={{
          margin: `0 0 10px`,
          fontSize: fontSize.xs,
          color: colors.textMuted,
        }}
      >
        Tabs whose URL contains any of these will be kept when you use “Close
        everything but whitelist”. You can use a full URL or a part (e.g.{" "}
        <code>github.com</code>). You can also add the current tab you are on
        with the plus button in the header.
      </p>

      <div
        style={{ display: "flex", gap: spacing.md, marginBottom: spacing.lg }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd(input)}
          placeholder="e.g. github.com or https://..."
          style={{
            flex: 1,
            padding: `${spacing.md} 10px`,
            fontSize: fontSize.sm,
            border: `1px solid ${colors.inputBorder}`,
            borderRadius: radius.md,
          }}
        />
        <button
          type="button"
          title="Add URL to whitelist"
          onClick={() => handleAdd(input)}
          disabled={addDisabled}
          style={{
            padding: `${spacing.md} 14px`,
            fontSize: fontSize.sm,
            fontWeight: 600,
            border: "none",
            borderRadius: radius.md,
            background: colors.whitelist,
            color: colors.white,
            cursor: addDisabled ? "not-allowed" : "pointer",
            opacity: addDisabled ? 0.6 : 1,
          }}
        >
          Add
        </button>
      </div>

      <div
        style={{
          height: WHITELIST_LIST_HEIGHT,
          overflowY: "auto",
          ...(loading || entries.length === 0
            ? {
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }
            : {}),
        }}
      >
        {loading ? (
          <p
            style={{
              margin: 0,
              fontSize: fontSize.sm,
              color: colors.textMuted,
            }}
          >
            Loading…
          </p>
        ) : entries.length === 0 ? (
          <p
            style={{
              margin: 0,
              fontSize: fontSize.sm,
              color: colors.textMuted,
              textAlign: "center",
            }}
          >
            No whitelist entries yet. Add URLs above to always keep those tabs.
          </p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {entries.map((entry) => (
              <li
                key={entry}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: `${spacing.sm} 0`,
                  borderBottom: `1px solid ${colors.borderLight}`,
                  fontSize: fontSize.sm,
                }}
              >
                <span
                  style={{
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    marginRight: spacing.md,
                  }}
                  title={entry}
                >
                  {entry}
                </span>
                <button
                  type="button"
                  onClick={() => remove(entry)}
                  title="Remove from whitelist"
                  style={{
                    padding: `${spacing.xs} ${spacing.md}`,
                    fontSize: fontSize.xs,
                    border: "none",
                    borderRadius: radius.sm,
                    background: colors.buttonSecondary,
                    cursor: "pointer",
                    flexShrink: 0,
                  }}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
