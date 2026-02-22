import iconUrl from "data-base64:~assets/badge.png";
import { useState } from "react";
import { theme } from "~constants/theme";
import { useTabs } from "~providers/TabsProvider";
import { useWhitelist } from "~hooks/useWhitelist";

const { colors, spacing, radius, fontSize } = theme;

const headerStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: `${spacing.sm} ${spacing.lg}`,
  borderBottom: `1px solid ${colors.border}`,
  backgroundColor: colors.surface,
};

const iconButtonBase: React.CSSProperties = {
  border: "none",
  borderRadius: radius.md,
  padding: `${spacing.sm} ${spacing.lg}`,
  fontWeight: 600,
  fontSize: fontSize.md,
};

export const Header = () => {
  const [donateHover, setDonateHover] = useState(false);
  const [addHover, setAddHover] = useState(false);
  const { tabs } = useTabs();
  const { add } = useWhitelist();
  const currentTabUrl = tabs.find((t) => t.active)?.url;

  const handleAddCurrentToWhitelist = () => {
    if (currentTabUrl) add(currentTabUrl);
  };

  return (
    <div style={headerStyle}>
      <div style={{ display: "flex", alignItems: "center", gap: spacing.md }}>
        <img
          src={iconUrl}
          alt="TabTrim Logo"
          style={{ width: 36, height: 36 }}
        />
        <h1 style={{ margin: 0, fontSize: fontSize.lg, fontWeight: 600 }}>
          TabTrim
        </h1>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: spacing.md }}>
        <button
          type="button"
          title="Donate"
          aria-label="Donate"
          style={{
            ...iconButtonBase,
            background: donateHover ? colors.buttonSecondaryHover : colors.buttonSecondary,
            cursor: "pointer",
          }}
          onClick={() => window.open("https://venmo.com/u/Pranav-R", "_blank")}
          onMouseEnter={() => setDonateHover(true)}
          onMouseLeave={() => setDonateHover(false)}
        >
          ☕️
        </button>

        <button
          type="button"
          title="Add tab to whitelist"
          aria-label="Add tab to whitelist"
          disabled={!currentTabUrl}
          style={{
            ...iconButtonBase,
            background: addHover ? colors.buttonSecondaryHover : colors.buttonSecondary,
            cursor: currentTabUrl ? "pointer" : "not-allowed",
            fontSize: fontSize.lg,
            lineHeight: 1,
            opacity: currentTabUrl ? 1 : 0.5,
          }}
          onClick={handleAddCurrentToWhitelist}
          onMouseEnter={() => setAddHover(true)}
          onMouseLeave={() => setAddHover(false)}
        >
          +
        </button>
      </div>
    </div>
  );
};
