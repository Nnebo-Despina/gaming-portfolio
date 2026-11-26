import { createContext, useContext } from "react";
import useFetch from "../hooks/useApi";

const SiteDataContext = createContext({ socials: [], loading: true });

/** Loads your social links once and shares them with the nav bar, footer, about and contact pages. */
export function SiteDataProvider({ children }) {
  const { data, loading } = useFetch("/socials/", { initial: [] });
  return (
    <SiteDataContext.Provider value={{ socials: data ?? [], loading }}>
      {children}
    </SiteDataContext.Provider>
  );
}

export const useSocials = () => useContext(SiteDataContext);
