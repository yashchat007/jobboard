import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "@liquidglassjs/core/css";
import "./index.css";

const stored = localStorage.getItem("jobboard-theme");
document.documentElement.dataset.theme =
  stored === "light" ? "light" : "dark";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);