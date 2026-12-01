import { useEffect } from "react";

/** Keeps the browser tab title in sync with the current screen. */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · EthioFlex` : "EthioFlex — Your World of Free Movies";
  }, [title]);
}
