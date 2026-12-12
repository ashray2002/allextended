import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { useT } from "@openreel/i18n/react";
import type { RenderStatusSegment } from "@openreel/core";
import { useRenderStatusSegments } from "../timeline/RenderStatusBar";
import { renderCacheService, useIdleRenderState, useRenderCacheSnapshot } from "../../../services/render-cache-service";

/**
 * AllExtended: says plainly, on the video itself, when parts of the edit are being prepared for smooth playback,
 * how far along that is and roughly how long is left. Shown for background renders (which now run by themselves
 * after a few seconds without edits) and for Render In to Out; a short "Ready" note follows when everything is done.
 */

export interface ReadyShare {
  /** Seconds of the edit that need a render to play smoothly (rendered or not). */
  needSec: number;
  /** Of those, seconds already rendered. */
  readySec: number;
  /** Seconds still marked effects-heavy (red) and not rendered. */
  heavySec: number;
}

/** How much of the part of the edit that needs rendering is ready. Plain media (level "none") is not counted. */
export function readyShare(segments: readonly RenderStatusSegment[]): ReadyShare {
  let needSec = 0;
  let readySec = 0;
  let heavySec = 0;
  for (const s of segments) {
    const len = Math.max(0, s.end - s.start);
    if (s.level === "cached") {
      needSec += len;
      readySec += len;
    } else if (s.level === "light" || s.level === "heavy") {
      needSec += len;
      if (s.level === "heavy") heavySec += len;
    }
  }
  return { needSec, readySec, heavySec };
}

export function formatEta(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "";
  if (seconds < 60) return `about ${Math.max(5, Math.round(seconds / 5) * 5)} s left`;
  const minutes = Math.round(seconds / 60);
  return minutes >= 60 ? `about ${Math.floor(minutes / 60)} h ${minutes % 60} min left` : `about ${minutes} min left`;
}

export const SmoothPlaybackBadge = React.memo(function SmoothPlaybackBadge() {
  const t = useT();
  const segments = useRenderStatusSegments();
  const snapshot = useRenderCacheSnapshot();
  const idle = useIdleRenderState();
  const share = useMemo(() => readyShare(segments), [segments]);
  const rendering = snapshot.phase === "rendering";
  const background = idle.kind === "rendering";
  const percent = share.needSec > 0 ? Math.min(100, Math.floor((share.readySec / share.needSec) * 100)) : 100;

  // Speed estimate: seconds of edit rendered per wall-clock second, smoothed over the current run.
  const sample = useRef<{ at: number; ready: number } | null>(null);
  const [rate, setRate] = useState(0);
  useEffect(() => {
    if (!rendering) {
      sample.current = null;
      return;
    }
    const now = performance.now();
    if (!sample.current) {
      sample.current = { at: now, ready: share.readySec };
      return;
    }
    const dt = (now - sample.current.at) / 1000;
    const dReady = share.readySec - sample.current.ready;
    if (dt >= 4 && dReady > 0) {
      const next = dReady / dt;
      setRate((prev) => (prev > 0 ? prev * 0.6 + next * 0.4 : next));
      sample.current = { at: now, ready: share.readySec };
    }
  }, [rendering, share.readySec]);
  const eta = rate > 0 ? formatEta((share.needSec - share.readySec) / rate) : "";

  // A short "Ready" note when a render finishes with everything prepared.
  const [justDone, setJustDone] = useState(false);
  const wasRendering = useRef(false);
  useEffect(() => {
    if (wasRendering.current && !rendering && percent >= 100) {
      setJustDone(true);
      const handle = window.setTimeout(() => setJustDone(false), 4000);
      wasRendering.current = rendering;
      return () => window.clearTimeout(handle);
    }
    wasRendering.current = rendering;
    return undefined;
  }, [rendering, percent]);

  if (!rendering && !justDone) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="smooth-playback-badge"
      data-state={rendering ? (background ? "background" : "render") : "done"}
      data-percent={percent}
      className="absolute bottom-3 left-3 z-30 flex items-center gap-2 rounded-full border border-border bg-bg-2/95 px-3 py-1.5 text-[12px] text-fg-1 shadow-md backdrop-blur"
    >
      {rendering ? (
        <>
          <Loader2 size={14} className="animate-spin" aria-hidden style={{ color: "var(--accent)" }} />
          <span>
            {t("Preparing smooth playback")}
            <span className="ml-1.5 font-semibold tabular-nums">{percent}%</span>
            {eta ? <span className="ml-1.5 text-fg-2">· {eta}</span> : null}
          </span>
          <span aria-hidden className="ml-1 h-1.5 w-16 overflow-hidden rounded-full bg-bg-3">
            <span className="block h-full" style={{ width: `${percent}%`, background: "var(--accent)" }} />
          </span>
          {!background ? (
            <button
              type="button"
              aria-label={t("Cancel render")}
              title={t("Cancel render")}
              className="ml-0.5 rounded-full p-0.5 text-fg-2 hover:text-fg-1"
              onClick={() => renderCacheService.cancelRender()}
            >
              <X size={13} aria-hidden />
            </button>
          ) : null}
        </>
      ) : (
        <>
          <Check size={14} aria-hidden style={{ color: "#3fb950" }} />
          <span>{t("Ready: plays smoothly")}</span>
        </>
      )}
    </div>
  );
});
