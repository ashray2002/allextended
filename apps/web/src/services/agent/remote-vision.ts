import type { MediaItem } from "@openreel/core";
import { useProjectStore } from "../../stores/project-store";
import { mediaBlobOf } from "../source-transcripts/transcribe";

/**
 * AllExtended: lets Claude SEE footage. view_media returns a contact sheet of frames from an imported clip (to pick
 * the best moments); view_timeline returns frames of the finished edit (graded, with text and effects) to check it.
 * Each frame is labelled with its time, so Claude can cut exactly where it saw something.
 */

interface ToolResult {
  ok: boolean;
  summary: string;
  data?: unknown;
  error?: { code: string; message: string };
  image?: { dataUrl: string; mimeType: string };
}

/** Largest data URL a sheet may be (the relay splits it into chunks). Claude shows images up to ~1568 px. */
const SHEET_MAX_CHARS = 1_400_000;
const SHEET_MAX_EDGE = 1568;

const fail = (code: string, message: string): ToolResult => ({ ok: false, summary: message, error: { code, message } });

function num(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, seconds);
  const m = Math.floor(s / 60);
  const rest = s - m * 60;
  return `${m}:${rest.toFixed(1).padStart(4, "0")}`;
}

/** Evenly spaced sample times in [start, end], each in the middle of its slice so the edges are not wasted. */
export function sampleTimes(start: number, end: number, count: number): number[] {
  const n = Math.max(1, Math.floor(count));
  const span = Math.max(0, end - start);
  return Array.from({ length: n }, (_, i) => start + ((i + 0.5) / n) * span);
}

type Drawable = CanvasImageSource & { width: number; height: number };

/** Lays frames out in a grid with a time label on each, as a JPEG that fits SHEET_MAX_CHARS. */
export async function buildContactSheet(
  frames: ReadonlyArray<{ image: Drawable | null; label: string }>,
  frameAspect: number,
): Promise<string> {
  const count = frames.length;
  const portrait = frameAspect < 1;
  const columns = count === 1 ? 1 : portrait ? Math.min(6, count) : Math.min(4, count);
  const rows = Math.ceil(count / columns);
  const gap = 6;
  // Size cells so the whole sheet's long edge is SHEET_MAX_EDGE.
  let cellW = Math.floor((SHEET_MAX_EDGE - gap * (columns + 1)) / columns);
  let cellH = Math.round(cellW / frameAspect);
  const sheetH = rows * cellH + gap * (rows + 1);
  if (sheetH > SHEET_MAX_EDGE) {
    cellH = Math.floor((SHEET_MAX_EDGE - gap * (rows + 1)) / rows);
    cellW = Math.round(cellH * frameAspect);
  }
  const width = columns * cellW + gap * (columns + 1);
  const height = rows * cellH + gap * (rows + 1);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  ctx.fillStyle = "#111";
  ctx.fillRect(0, 0, width, height);
  const fontSize = Math.max(12, Math.round(Math.min(cellW, cellH) * 0.075));
  frames.forEach((frame, i) => {
    const x = gap + (i % columns) * (cellW + gap);
    const y = gap + Math.floor(i / columns) * (cellH + gap);
    if (frame.image) {
      const scale = Math.min(cellW / frame.image.width, cellH / frame.image.height);
      const w = frame.image.width * scale;
      const h = frame.image.height * scale;
      ctx.drawImage(frame.image, x + (cellW - w) / 2, y + (cellH - h) / 2, w, h);
    } else {
      ctx.fillStyle = "#333";
      ctx.fillRect(x, y, cellW, cellH);
    }
    ctx.font = `600 ${fontSize}px system-ui, sans-serif`;
    const text = `${i + 1}  ${frame.label}`;
    const tw = ctx.measureText(text).width;
    ctx.fillStyle = "rgba(0,0,0,0.72)";
    ctx.fillRect(x, y, tw + fontSize, fontSize * 1.6);
    ctx.fillStyle = "#fff";
    ctx.fillText(text, x + fontSize / 2, y + fontSize * 1.15);
  });
  for (const quality of [0.85, 0.75, 0.62, 0.5]) {
    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    if (dataUrl.length <= SHEET_MAX_CHARS) return dataUrl;
  }
  return canvas.toDataURL("image/jpeg", 0.4);
}

function findMedia(args: Record<string, unknown>): MediaItem | null {
  const project = useProjectStore.getState().project;
  const items = project.mediaLibrary.items;
  if (typeof args.mediaId === "string" && args.mediaId) return items.find((m) => m.id === args.mediaId) ?? null;
  if (typeof args.clipId === "string" && args.clipId) {
    for (const track of project.timeline.tracks) {
      const clip = track.clips.find((c) => c.id === args.clipId);
      if (clip) return items.find((m) => m.id === clip.mediaId) ?? null;
    }
  }
  return null;
}

async function loadImage(blob: Blob): Promise<ImageBitmap> {
  return createImageBitmap(blob);
}

/** Frames of one source file at the given source times (seconds), decoded with the editor's own decoder. */
async function sourceFrames(blob: Blob, times: readonly number[], width: number): Promise<{ frames: Array<Drawable | null>; aspect: number; duration: number }> {
  const { Input, ALL_FORMATS, BlobSource, CanvasSink } = await import("mediabunny");
  const input = new Input({ source: new BlobSource(blob), formats: ALL_FORMATS });
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw new Error("This file has no picture.");
    if (!(await track.canDecode())) throw new Error("This browser cannot decode this video's picture.");
    const aspect = track.displayWidth / track.displayHeight;
    const first = await track.getFirstTimestamp();
    const duration = (await track.computeDuration()) - first;
    const sink = new CanvasSink(track, { width, height: Math.round(width / aspect), fit: "contain", poolSize: 0 });
    const frames: Array<Drawable | null> = [];
    for await (const result of sink.canvasesAtTimestamps(times.map((t) => first + Math.min(Math.max(0, t), Math.max(0, duration - 0.001))))) {
      frames.push(result ? (result.canvas as unknown as Drawable) : null);
    }
    return { frames, aspect, duration };
  } finally {
    (input as unknown as { [Symbol.dispose]?: () => void })[Symbol.dispose]?.();
  }
}

export async function viewMediaTool(args: Record<string, unknown>): Promise<ToolResult> {
  const media = findMedia(args);
  if (!media) return fail("NOT_FOUND", "Pass mediaId (from list_media) or clipId (from list_clips).");
  const blob = await mediaBlobOf(media);
  if (!blob) return fail("UNREADABLE", "The editor no longer has this file. Ask the user to re-import it.");

  if (media.type === "image") {
    const bitmap = await loadImage(blob);
    const dataUrl = await buildContactSheet([{ image: bitmap, label: media.name.slice(0, 40) }], bitmap.width / bitmap.height);
    bitmap.close();
    return { ok: true, summary: `Image ${media.name}`, data: { mediaId: media.id, name: media.name }, image: { dataUrl, mimeType: "image/jpeg" } };
  }
  if (media.type !== "video") return fail("UNSUPPORTED_TYPE", "This media has no picture (audio). Use get_caption_transcript to hear what is said.");

  const total = media.metadata?.duration ?? 0;
  const start = Math.max(0, num(args.start) ?? 0);
  const end = Math.min(total > 0 ? total : Number.POSITIVE_INFINITY, num(args.end) ?? total);
  if (!(end > start)) return fail("INVALID_PARAMS", `start must be before end (the file is ${total.toFixed(1)} s long).`);
  const count = Math.min(24, Math.max(1, Math.floor(num(args.count) ?? 12)));
  const times = sampleTimes(start, end, count);
  const thumbWidth = count === 1 ? SHEET_MAX_EDGE : count <= 4 ? 780 : 520;
  const { frames, aspect } = await sourceFrames(blob, times, thumbWidth);
  const dataUrl = await buildContactSheet(frames.map((image, i) => ({ image, label: formatTime(times[i]) })), aspect);
  return {
    ok: true,
    summary: `${count} frames of ${media.name} from ${formatTime(start)} to ${formatTime(end)} (file times; the label on each frame is its time in the file).`,
    data: {
      mediaId: media.id,
      name: media.name,
      fileDurationSec: +total.toFixed(2),
      frameTimesSec: times.map((t) => +t.toFixed(2)),
      tip: "Look closer with a narrower start/end. Clip in/out points (trim_clip, add_clip) use these file times.",
    },
    image: { dataUrl, mimeType: "image/jpeg" },
  };
}

export async function viewTimelineTool(args: Record<string, unknown>): Promise<ToolResult> {
  const { captureProgramFrames } = await import("../comparison-service");
  const project = useProjectStore.getState().project;
  const duration = Math.max(0, ...project.timeline.tracks.flatMap((t) => t.clips.map((c) => c.startTime + c.duration)));
  if (!(duration > 0)) return fail("NO_PROJECT", "The timeline is empty.");
  const start = Math.max(0, num(args.start) ?? 0);
  const end = Math.min(duration, num(args.end) ?? duration);
  if (!(end > start)) return fail("INVALID_PARAMS", `start must be before end (the edit is ${duration.toFixed(1)} s long).`);
  const count = Math.min(24, Math.max(1, Math.floor(num(args.count) ?? 12)));
  const times = sampleTimes(start, end, count);
  const bitmaps = await captureProgramFrames(times);
  if (bitmaps.every((b) => !b)) return fail("UNAVAILABLE", "The preview could not render. Ask the user to show the editor (not a minimised tab) and retry.");
  const aspect = project.settings.width / project.settings.height;
  const dataUrl = await buildContactSheet(bitmaps.map((image, i) => ({ image, label: formatTime(times[i]) })), aspect);
  for (const b of bitmaps) b?.close();
  return {
    ok: true,
    summary: `${count} frames of the edit from ${formatTime(start)} to ${formatTime(end)}, as the viewer sees them (timeline times).`,
    data: { editDurationSec: +duration.toFixed(2), frameTimesSec: times.map((t) => +t.toFixed(2)) },
    image: { dataUrl, mimeType: "image/jpeg" },
  };
}
