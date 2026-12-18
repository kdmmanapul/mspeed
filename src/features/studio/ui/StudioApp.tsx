"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { getEnvironment } from "../config/environments";
import { SHARE_PARAM, decodeConfig } from "../lib/config";
import { detectQuality, supportsWebGL } from "../lib/device";
import type { StillOptions } from "../scene/StudioCanvas";
import { useStudio } from "../store/studio-store";
import type { StudioConfig } from "../types";
import { ControlPanel } from "./ControlPanel";
import { DesignsDialog, QuoteDialog, ShareDialog } from "./dialogs";
import { StudioFallback, type FallbackReason } from "./StudioFallback";
import { StudioLoader } from "./StudioLoader";
import { TopBar } from "./TopBar";
import { ViewportOverlay } from "./ViewportOverlay";

/* three.js, React Three Fiber and the scene live in this chunk, fetched only once the studio shell is on screen. */
const StudioCanvas = dynamic(() => import("../scene/StudioCanvas"), { ssr: false });

type Status = "boot" | "ready" | FallbackReason;
type DialogId = "share" | "designs" | "quote" | null;

class CanvasBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface Toast {
  id: number;
  message: string;
  undo?: StudioConfig;
}

export function StudioApp() {
  const [status, setStatus] = useState<Status>("boot");
  const [still, setStill] = useState<StillOptions | undefined>(undefined);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [dialog, setDialog] = useState<DialogId>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [canvasKey, setCanvasKey] = useState(0);
  const toastSerial = useRef(0);

  const environment = getEnvironment(useStudio((state) => state.config.environment));
  const sceneReady = useStudio((state) => state.sceneReady);

  const notify = useCallback((message: string, undo?: StudioConfig) => {
    toastSerial.current += 1;
    setToast({ id: toastSerial.current, message, undo });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.undo ? 7000 : 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  /* Boot: restore the last design, then let a shared link override it. */
  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    const capture = params.get("capture") === "1";

    const boot = async () => {
      if (!capture) await useStudio.persist.rehydrate();
      if (cancelled) return;
      const store = useStudio.getState();

      const shared = params.get(SHARE_PARAM);
      if (shared) {
        const config = decodeConfig(shared);
        if (config) store.loadConfig(config);
        else notify("That shared link could not be read, so your last design is shown.");
        if (!capture) window.history.replaceState(null, "", window.location.pathname);
      }

      if (capture) {
        if (params.get("mode") === "coverage") store.setViewMode("coverage");
        setStill({ view: params.get("view") ?? undefined, bare: params.get("bare") === "1" });
      } else {
        store.setQuality(detectQuality());
      }
      setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      setStatus(supportsWebGL() ? "ready" : "unsupported");
    };

    void boot();
    return () => {
      cancelled = true;
    };
  }, [notify]);

  const retry = () => {
    useStudio.setState({ sceneReady: false, progress: 0 });
    setCanvasKey((key) => key + 1);
    setStatus(supportsWebGL() ? "ready" : "unsupported");
  };

  const reset = () => {
    const previous = useStudio.getState().config;
    useStudio.getState().reset();
    notify("Design reset to the starting configuration.", previous);
  };

  const canvas =
    status === "ready" ? (
      <CanvasBoundary key={canvasKey} onError={() => setStatus("error")}>
        <StudioCanvas still={still} reducedMotion={reducedMotion} onContextLost={() => setStatus("lost")} />
      </CanvasBoundary>
    ) : null;

  /* Rendered stills: the scene alone, edge to edge. */
  if (still) {
    return (
      <div className="studio-root fixed inset-0" style={{ background: still.bare ? "transparent" : environment.background }}>
        {canvas}
      </div>
    );
  }

  const fallback = status === "unsupported" || status === "lost" || status === "error" ? status : null;

  return (
    <div className="studio-root on-dark flex h-dvh flex-col overflow-hidden bg-ink text-pearl">
      <TopBar
        canRender={status === "ready" && sceneReady}
        onReset={reset}
        onDesigns={() => setDialog("designs")}
        onShare={() => setDialog("share")}
        onDownload={() => {
          useStudio.getState().requestCapture();
          notify("Preview saved to your downloads.");
        }}
        onQuote={() => setDialog("quote")}
      />

      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,42svh)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_26rem] lg:grid-rows-1">
        <section
          aria-label="3D preview"
          className="relative min-h-0 touch-none overflow-hidden transition-colors duration-700"
          style={{ backgroundColor: environment.background }}
        >
          {canvas}
          {status === "boot" || (status === "ready" && !sceneReady) ? <StudioLoader /> : null}
          {fallback ? <StudioFallback reason={fallback} onRetry={retry} /> : null}
          {fallback ? null : <ViewportOverlay tone={environment.chrome} interactive={status === "ready" && sceneReady} />}

          <div className="pointer-events-none absolute inset-x-0 top-14 z-20 flex justify-center px-4" aria-live="polite">
            {toast ? (
              <div key={toast.id} className="pointer-events-auto flex items-center gap-4 bg-white px-4 py-3 text-[0.85rem] text-ink shadow-[0_18px_40px_-18px_rgb(0_0_0/0.6)]">
                <span>{toast.message}</span>
                {toast.undo ? (
                  <button
                    type="button"
                    className="eyebrow text-electric underline underline-offset-4"
                    onClick={() => {
                      if (toast.undo) useStudio.getState().loadConfig(toast.undo);
                      setToast(null);
                    }}
                  >
                    Undo
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </section>

        <ControlPanel onQuote={() => setDialog("quote")} />
      </div>

      <ShareDialog open={dialog === "share"} onClose={() => setDialog(null)} />
      <DesignsDialog open={dialog === "designs"} onClose={() => setDialog(null)} onLoaded={(name) => notify(`“${name}” is on the turntable.`)} />
      <QuoteDialog open={dialog === "quote"} onClose={() => setDialog(null)} />
    </div>
  );
}
