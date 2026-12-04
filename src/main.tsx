import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@liquidglassjs/core/css";
import App from "./App.tsx";
import "./index.css";

const stored = localStorage.getItem("jobboard-theme");
document.documentElement.dataset.theme =
  stored === "light" || stored === "dark" ? stored : "dark";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);