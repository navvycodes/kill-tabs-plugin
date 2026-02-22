import React, { createContext, useContext } from "react";
import { useTabsQuery, type TabInfo, type UseTabsQueryResult } from "~hooks/useTabsQuery";

const TabsContext = createContext<UseTabsQueryResult | null>(null);

export interface TabsProviderProps {
  children: React.ReactNode;
}

export function TabsProvider({ children }: TabsProviderProps) {
  const value = useTabsQuery();
  return (
    <TabsContext.Provider value={value}>{children}</TabsContext.Provider>
  );
}

export function useTabs(): UseTabsQueryResult {
  const context = useContext(TabsContext);
  if (context == null) {
    throw new Error("useTabs must be used within a TabsProvider");
  }
  return context;
}

export type { TabInfo, UseTabsQueryResult };
