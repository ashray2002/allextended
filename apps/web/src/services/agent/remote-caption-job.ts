import { SUBTITLE_STYLE_PRESETS, splitCaptionIntoSingleLineCues, type Clip, type MediaItem, type Subtitle } from "@openreel/core";
import { useProjectStore } from "../../stores/project-store";
import { transcribeMediaTracked } from "../source-transcripts/transcribe";
import { isWhisperModelKey, type WhisperModelKey } from "../../workers/whisper-models";

/**
 * AllExtended: `generate_captions` for Claude. Transcribes a timeline clip with the on-device Whisper model (the
 * same pipeline as Auto captions) and adds the result as caption clips, as one undo step.
 *
 * The first run downloads the speech model (Accurate: about 760 MB, Fast: about 100 MB), which can outlast one MCP
 * request, so the work runs as a job: a call that does not finish within WAIT_MS reports progress, and calling the
 * tool again for the same clip returns the job's state, then its result once.
 */

const WAIT_MS = 100_000;

interface Job {
  readonly clipId: string;
  progress: number | null;
  message: string;
  done: boolean;
  result?: { ok: boolean; summary: string; data?: unknown; error?: { code: string; message: string } };
  promise: Promise<void>;
}

const jobs = new Map<string, Job>();

type ToolResult = NonNullable<Job["result"]>;

function fail(code: string, message: string): ToolResult {
  return { ok: false, summary: message, error: { code, message } };
}

function findClip(clipId: string | null): { clip: Clip; media: MediaItem } | null {
  const project = useProjectStore.getState().project;
  const media = (id: string) => project.mediaLibrary.items.find((item) => item.id === id);
  for (const track of project.timeline.tracks) {
    if (track.type !== "video" && track.type !== "audio") continue;
    for (const clip of track.clips) {
      if (clipId && clip.id !== clipId) continue;
      const item = media(clip.mediaId);
      if (item && (clipId || item.type === "video" || item.type === "audio")) return { clip, media: item };
    }
  }
  return null;
}

/** Source-time cues to timeline-time caption cues, keeping only what the clip actually shows. */
function toTimelineCues(cues: readonly Subtitle[], clip: Clip, maxWords: number): Array<{ text: string; startTime: number; endTime: number }> {
  const speed = clip.speed && clip.speed > 0 ? clip.speed : 1;
  const inPoint = Math.max(0, clip.inPoint ?? 0);
  const outPoint = clip.outPoint > inPoint ? clip.outPoint : inPoint + clip.duration * speed;
  const out: Array<{ text: string; startTime: number; endTime: number }> = [];
  for (const cue of cues) {
    const start = Math.max(cue.startTime, inPoint);
    const end = Math.min(cue.endTime, outPoint);
    if (end - start < 0.05) continue;
    const startTime = clip.startTime + (start - inPoint) / speed;
    const endTime = clip.startTime + (end - inPoint) / speed;
    for (const line of splitCaptionIntoSingleLineCues(cue.text, startTime, endTime, maxWords)) out.push(line);
  }
  return out;
}

async function runJob(job: Job, clip: Clip, media: MediaItem, model: WhisperModelKey, language: string | undefined, maxWords: number): Promise<void> {
  try {
    const sourceCues = await transcribeMediaTracked(media, {
      model,
      language,
      onProgress: (fraction, message) => {
        job.progress = fraction;
        job.message = message;
      },
    });
    const cues = toTimelineCues(sourceCues, clip, maxWords);
    if (cues.length === 0) {
      job.result = { ok: true, summary: "No speech was found in this clip, so no captions were added.", data: { added: 0 } };
      return;
    }
    const store = useProjectStore.getState();
    store.beginHistoryGroup("Add captions (Claude)");
    let added = 0;
    try {
      for (const cue of cues) {
        const created = await useProjectStore.getState().addSubtitle(
          { id: `whisper-${crypto.randomUUID()}`, text: cue.text, startTime: cue.startTime, endTime: cue.endTime, style: SUBTITLE_STYLE_PRESETS.modern ?? SUBTITLE_STYLE_PRESETS.default },
          { captionSource: "whisper", captionSourceClipId: clip.id, captionMaxWordsPerLine: maxWords, captionWhisperModel: model },
        );
        if (created) added += 1;
      }
    } finally {
      store.endHistoryGroup();
    }
    job.result = {
      ok: true,
      summary: `Added ${added} captions from the speech in ${media.name}.`,
      data: {
        added,
        clipId: clip.id,
        firstCaptions: cues.slice(0, 8).map((c) => ({ text: c.text, start: +c.startTime.toFixed(2), end: +c.endTime.toFixed(2) })),
        next: "To turn Hindi (Devanagari) captions into Roman Hinglish, call list_tracks to find the caption track id, then make_hinglish_captions.",
      },
    };
  } catch (error) {
    job.result = fail("TOOL_ERROR", error instanceof Error ? error.message : String(error));
  } finally {
    job.done = true;
  }
}

export async function generateCaptionsTool(args: Record<string, unknown>): Promise<ToolResult> {
  const clipId = typeof args.clipId === "string" && args.clipId ? args.clipId : null;
  const found = findClip(clipId);
  if (!found) return fail(clipId ? "NOT_FOUND" : "NO_PROJECT", clipId ? `No video or audio clip with id ${clipId}. Call list_clips.` : "There is no video or audio clip on the timeline yet.");

  let job = jobs.get(found.clip.id);
  if (job?.done) {
    jobs.delete(found.clip.id);
    return job.result ?? fail("TOOL_ERROR", "Captioning ended without a result.");
  }
  if (!job) {
    const model: WhisperModelKey = isWhisperModelKey(args.model) ? args.model : "accurate";
    const language = typeof args.language === "string" && args.language ? args.language : undefined;
    const maxWords = typeof args.maxWordsPerCaption === "number" && args.maxWordsPerCaption >= 1 ? Math.min(12, Math.floor(args.maxWordsPerCaption)) : 5;
    const created: Job = { clipId: found.clip.id, progress: 0, message: "Starting", done: false, promise: Promise.resolve() };
    created.promise = runJob(created, found.clip, found.media, model, language, maxWords);
    jobs.set(found.clip.id, created);
    job = created;
  }

  const current = job;
  await Promise.race([current.promise, new Promise((resolve) => setTimeout(resolve, WAIT_MS))]);
  if (current.done) {
    jobs.delete(current.clipId);
    return current.result ?? fail("TOOL_ERROR", "Captioning ended without a result.");
  }
  const percent = current.progress === null ? null : Math.round(current.progress * 100);
  return {
    ok: true,
    summary: `Still working: ${current.message}${percent === null ? "" : ` (${percent}%)`}. The first run downloads the speech model. Call generate_captions again with the same clipId in about 30 seconds to get the result.`,
    data: { status: "running", clipId: current.clipId, progress: percent, message: current.message },
  };
}
