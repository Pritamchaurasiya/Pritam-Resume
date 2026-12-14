"use client";
import { useEffect, useState } from "react";
import { Download, WifiOff } from "lucide-react";

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallApp() {
  const [request, setRequest] = useState<InstallEvent>();
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState(false);
  const [offline, setOffline] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const display = matchMedia("(display-mode: standalone)");
    const detect = () =>
      setInstalled(
        display.matches ||
          !!(navigator as Navigator & { standalone?: boolean }).standalone,
      );
    const connection = () => setOffline(!navigator.onLine);
    const available = (e: Event) => {
      e.preventDefault();
      setRequest(e as InstallEvent);
      setHelp(false);
    };
    const complete = () => {
      setInstalled(true);
      setHelp(false);
    };
    detect();
    connection();
    window.addEventListener("beforeinstallprompt", available);
    window.addEventListener("appinstalled", complete);
    window.addEventListener("online", connection);
    window.addEventListener("offline", connection);
    display.addEventListener?.("change", detect);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js?mail=1", { updateViaCache: "none" })
        .then(() => navigator.serviceWorker.ready)
        .then(() => setReady(true))
        .catch(() => setReady(false));
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", available);
      window.removeEventListener("appinstalled", complete);
      window.removeEventListener("online", connection);
      window.removeEventListener("offline", connection);
      display.removeEventListener?.("change", detect);
    };
  }, []);
  async function install() {
    if (!request) {
      setHelp(!help);
      return;
    }
    setRequest(undefined);
    try {
      await request.prompt();
      if ((await request.userChoice).outcome === "accepted") setInstalled(true);
    } catch {
      setHelp(true);
    }
  }
  return (
    <div className="app-tools">
      {!installed && (
        <button type="button" aria-expanded={help} onClick={install}>
          <Download size={16} aria-hidden="true" />
          Install app
        </button>
      )}
      {help && !installed && (
        <div className="install-help" role="status">
          <p>
            <b>Android or desktop</b> · Open the browser menu and select Install
            app or Add to Home screen if available.
          </p>
          <p>
            <b>iPhone or iPad</b> · Open in Safari, tap Share, then Add to Home
            Screen.
          </p>
          {ready && <p>Résumé PDF saved for offline reading.</p>}
        </div>
      )}
      {offline && (
        <div className="offline-note" role="status">
          <WifiOff size={16} /> Offline{" "}
          {ready && <a href="/pritam-resume.pdf">Read résumé</a>}
        </div>
      )}
    </div>
  );
}
