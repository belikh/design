import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@belikh/jupiter-tokens/dist/tokens.css";
import "@belikh/jupiter-ui/styles";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
