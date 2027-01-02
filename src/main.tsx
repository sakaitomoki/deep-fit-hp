import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// After a deploy, a page that was already open asks for files that no longer exist. Reload once to get the new version.
window.addEventListener("vite:preloadError", () => {
  const last = Number(sessionStorage.getItem("reloadedAt"));
  if (Date.now() - last < 10_000) return;
  sessionStorage.setItem("reloadedAt", String(Date.now()));
  location.reload();
});

createRoot(document.getElementById("root")!).render(<App />);
