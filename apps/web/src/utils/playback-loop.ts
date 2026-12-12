export interface PlaybackLoopRange {
  start: number;
  end: number;
}

export function resolvePlaybackLoop(
  settings: { loopEnabled: boolean; loopStart: number; loopEnd: number },
  duration: number,
): PlaybackLoopRange | null {
  if (!settings.loopEnabled || !Number.isFinite(duration) || duration <= 0) return null;
  const start = Number.isFinite(settings.loopStart) ? Math.max(0, Math.min(duration, settings.loopStart)) : 0;
  const end = Number.isFinite(settings.loopEnd) ? Math.max(0, Math.min(duration, settings.loopEnd)) : duration;
  // An unset range or a range invalidated by trimming means the full project.
  return end > start ? { start, end } : { start: 0, end: duration };
}

/** Within this many seconds of the end counts as "at the end" (a little more than two frames at 30 fps). */
const END_TOLERANCE_S = 0.1;

export function resolvePlaybackStart(
  position: number,
  duration: number,
  loop: PlaybackLoopRange | null,
): number {
  const safePosition = Number.isFinite(position) ? Math.max(0, position) : 0;
  // A play-through can stop a fraction of a frame short of the end; pressing Play there should start over,
  // not play that sliver and stop again (AllExtended fix). Same tolerance at the end of a loop range.
  if (loop && (safePosition < loop.start || safePosition >= loop.end - END_TOLERANCE_S)) return loop.start;
  return safePosition >= duration - END_TOLERANCE_S ? 0 : safePosition;
}
