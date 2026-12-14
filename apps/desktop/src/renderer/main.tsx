import "./styles/globals.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./app/app.tsx";
import { TooltipProvider } from "./components/ui/tooltip.tsx";
import { bridge } from "./lib/bridge.ts";
import { trackFullScreen } from "./lib/window-chrome.ts";

const ferro = bridge();
if (ferro) trackFullScreen(ferro.window);

const root = document.getElementById("root");
if (!root) throw new Error("#root is missing from index.html");
createRoot(root).render(
  <StrictMode>
    <TooltipProvider>
      <App />
    </TooltipProvider>
  </StrictMode>,
);
