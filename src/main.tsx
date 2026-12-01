import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { PWAProvider } from "./lib/pwa";
import { ListProvider } from "./lib/list";
import { LanguageProvider } from "./lib/i18n";
import "./styles.css";
import "./styles-title.css";
import "./styles-explore.css";
import "./styles-creators.css";
import "./styles-submit.css";
import "./styles-party.css";

const container = document.getElementById("root");
if (!container) throw new Error("Root element not found");

createRoot(container).render(
  <StrictMode>
    <BrowserRouter>
      <PWAProvider>
        <LanguageProvider>
          <ListProvider>
            <App />
          </ListProvider>
        </LanguageProvider>
      </PWAProvider>
    </BrowserRouter>
  </StrictMode>
);
