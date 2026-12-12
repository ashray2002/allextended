import { toast } from "../stores/notification-store";
import { translateNow } from "@openreel/i18n/translate";
import { translateCaptionTrackCommand } from "./transcript-commands";
import { toHinglish } from "./hinglish";

/** AllExtended: copy a caption track into Roman Hinglish, on this device. Returns the new track id. */
export async function makeHinglishTrack(sourceTrackId: string): Promise<string | null> {
  const outcome = await translateCaptionTrackCommand({
    sourceTrackId,
    targetLanguage: "hi-Latn",
    translator: { translate: async (texts) => texts.map(toHinglish) },
  });
  if (outcome.success && outcome.trackId) {
    toast.success(
      translateNow("Made a Hinglish track with {count} captions", { count: outcome.added ?? 0 }),
      translateNow("Hindi words are now in Roman letters; English words are unchanged. Use Show this track in the picture to display it."),
    );
    return outcome.trackId;
  }
  if (!outcome.success) toast.error(translateNow("Could not make the Hinglish track"), outcome.message);
  return null;
}
