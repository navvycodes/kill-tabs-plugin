import { TabActions } from "~components/TabActions";
import { WhitelistManager } from "~components/WhitelistManager";
import { theme } from "~constants/theme";
import { TabOpenInfo } from "~tabopeninfo";
import { TabsProvider } from "~providers/TabsProvider";
import { Header } from "./header";

function IndexPopup() {
  return (
    <TabsProvider>
      <div
        style={{
          width: theme.popup.width,
          height: theme.popup.height,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Header />
        <TabOpenInfo />
        <WhitelistManager />
        <TabActions />
      </div>
    </TabsProvider>
  );
}

export default IndexPopup;
