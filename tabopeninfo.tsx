import { theme } from "~constants/theme";
import { useTabs } from "~providers/TabsProvider";

const { colors, spacing, fontSize } = theme;

export const TabOpenInfo = () => {
  const { tabs, loading, error } = useTabs();

  if (loading) {
    return (
      <div style={{ padding: spacing.xl, textAlign: "center" }}>
        <p style={{ fontSize: fontSize.md, color: colors.textMuted }}>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: spacing.xl, textAlign: "center" }}>
        <p style={{ fontSize: fontSize.md, color: colors.error }}>{error.message}</p>
      </div>
    );
  }

  const count = tabs.length;
  return (
    <div
      style={{
        padding: spacing.xl,
        textAlign: "center",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        height: "100%",
      }}
    >
      <p style={{ fontSize: fontSize.lg, fontWeight: 600 }}>
        {count} tab{count !== 1 ? "s" : ""} open
      </p>
    </div>
  );
};
