import { create } from "zustand";
import type { RealtimeChannel, SupabaseClient } from "@supabase/supabase-js";

/**
 * AllExtended: lets Claude (claude.ai, Claude Desktop or Claude Code, signed in with the user's own plan)
 * drive this browser tab through MCP, with no API key.
 *
 *   Claude --MCP (HTTPS)--> Supabase Edge Function "allextended-mcp" --Realtime broadcast--> this tab
 *
 * The tab joins one private room. The room key is a long random secret: it is part of the connector URL the
 * user pastes into Claude, and of the "open this editor elsewhere" link. Nothing else can reach the room.
 * Each request runs through the same tool layer as the desktop app's MCP server (handleMcpBridgeRequest).
 */

export const RELAY_URL = "https://ugvptvpsvvhnopssjdjf.supabase.co";
/** Publishable key: safe to ship in the page. It only lets the tab join Realtime rooms. */
const RELAY_PUBLISHABLE_KEY = "sb_publishable_izReIod1WFB5MkN466k9Dw_2nA4ukSg";
export const MCP_FUNCTION = "allextended-mcp";

const ROOM_STORAGE_KEY = "allextended.claudeRoom";
const ROOM_URL_PARAM = "claude";
/** Largest whole reply (an image sheet included). Sent in pieces: Supabase Realtime drops messages over ~256 KB. */
const MAX_REPLY_BYTES = 1_600_000;
const CHUNK_CHARS = 180_000;

export type RemoteMcpStatus = "off" | "connecting" | "ready" | "error";

interface RemoteMcpState {
  status: RemoteMcpStatus;
  room: string | null;
  error: string | null;
  lastTool: string | null;
  lastToolAt: number | null;
  calls: number;
}

export const useRemoteMcpStore = create<RemoteMcpState>(() => ({
  status: "off",
  room: null,
  error: null,
  lastTool: null,
  lastToolAt: null,
  calls: 0,
}));

interface RelayRequest {
  readonly callId: string;
  readonly kind: "listTools" | "callTool" | "ping";
  readonly name?: string;
  readonly args?: Record<string, unknown>;
}

interface RelayReply {
  readonly ok: boolean;
  readonly result?: unknown;
  readonly error?: string;
}

function readStoredRoom(): string | null {
  try {
    const value = window.localStorage.getItem(ROOM_STORAGE_KEY);
    return value && /^[a-f0-9]{32}$/.test(value) ? value : null;
  } catch {
    return null;
  }
}

function storeRoom(room: string | null): void {
  try {
    if (room) window.localStorage.setItem(ROOM_STORAGE_KEY, room);
    else window.localStorage.removeItem(ROOM_STORAGE_KEY);
  } catch {
    // Storage can be off (private windows); the room then lasts for this visit only.
  }
}

function newRoom(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Takes ?claude=<room> off the address (the link from another computer) and keeps it. */
function takeRoomFromUrl(): string | null {
  try {
    const url = new URL(window.location.href);
    const fromSearch = url.searchParams.get(ROOM_URL_PARAM);
    if (!fromSearch || !/^[a-f0-9]{32}$/.test(fromSearch)) return null;
    url.searchParams.delete(ROOM_URL_PARAM);
    window.history.replaceState(window.history.state, "", url.toString());
    return fromSearch;
  } catch {
    return null;
  }
}

export function connectorUrl(room: string): string {
  return `${RELAY_URL}/functions/v1/${MCP_FUNCTION}/r/${room}`;
}

export function pairedEditorLink(room: string): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}?${ROOM_URL_PARAM}=${room}#/editor`;
}

let client: SupabaseClient | null = null;
let channel: RealtimeChannel | null = null;

async function getClient(): Promise<SupabaseClient> {
  if (client) return client;
  const { createClient } = await import("@supabase/supabase-js");
  client = createClient(RELAY_URL, RELAY_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    realtime: { params: { eventsPerSecond: 20 } },
  });
  return client;
}

type Listener = typeof import("./mcp-listener");
let listenerLoad: Promise<Listener> | null = null;
function loadListener(): Promise<Listener> {
  listenerLoad ??= import("./mcp-listener");
  return listenerLoad;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

/** Shrinks a data-URL image to a JPEG that fits a Realtime message. */
async function shrinkImage(dataUrl: string, maxEdge: number, quality: number): Promise<string> {
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

/** Keeps a reply under the Realtime size limit: smaller image first, then a cut-down data block. */
async function fitReply(reply: RelayReply): Promise<RelayReply> {
  if (JSON.stringify(reply).length <= MAX_REPLY_BYTES) return reply;
  const result = asRecord(reply.result);
  if (!result) return { ok: reply.ok, error: (reply.error ?? "").slice(0, 2000) };
  let next: Record<string, unknown> = { ...result };
  const image = asRecord(next.image);
  if (image && typeof image.dataUrl === "string") {
    for (const [edge, quality] of [[960, 0.8], [640, 0.7], [400, 0.6]] as const) {
      try {
        const dataUrl = await shrinkImage(image.dataUrl, edge, quality);
        next = { ...next, image: { dataUrl, mimeType: "image/jpeg" } };
      } catch {
        delete next.image;
        break;
      }
      if (JSON.stringify({ ...reply, result: next }).length <= MAX_REPLY_BYTES) return { ...reply, result: next };
    }
  }
  if (JSON.stringify({ ...reply, result: next }).length > MAX_REPLY_BYTES && next.data !== undefined) {
    const text = JSON.stringify(next.data);
    next = {
      ...next,
      data: {
        truncated: true,
        note: "This result was too large to send in full. Ask for a narrower range, or one item at a time.",
        preview: text.slice(0, 120_000),
      },
    };
  }
  if (JSON.stringify({ ...reply, result: next }).length > MAX_REPLY_BYTES) delete next.image;
  return { ...reply, result: next };
}

/** AllExtended-only tools that live in the web app rather than the shared agent registry. */
async function runLocalTool(name: string, args: Record<string, unknown>): Promise<RelayReply | null> {
  if (name === "view_media" || name === "view_timeline") {
    const vision = await import("./remote-vision");
    return { ok: true, result: name === "view_media" ? await vision.viewMediaTool(args) : await vision.viewTimelineTool(args) };
  }
  if (name === "generate_captions") {
    const { generateCaptionsTool } = await import("./remote-caption-job");
    return { ok: true, result: await generateCaptionsTool(args) };
  }
  if (name !== "make_hinglish_captions") return null;
  const sourceTrackId = typeof args.sourceTrackId === "string" ? args.sourceTrackId : "";
  if (!sourceTrackId) {
    return {
      ok: true,
      result: {
        ok: false,
        summary: "Missing sourceTrackId",
        error: { code: "INVALID_PARAMS", message: "Pass the id of a caption (subtitle) track. list_tracks shows the ids." },
      },
    };
  }
  const { makeHinglishTrack } = await import("../hinglish-captions");
  const trackId = await makeHinglishTrack(sourceTrackId);
  return {
    ok: true,
    result: trackId
      ? { ok: true, summary: "Made a Roman Hinglish copy of the caption track", data: { trackId } }
      : { ok: false, summary: "Could not make the Hinglish track", error: { code: "TOOL_ERROR", message: "Check that sourceTrackId is a caption track with captions on it." } },
  };
}

async function handle(request: RelayRequest): Promise<RelayReply> {
  if (request.kind === "ping") return { ok: true, result: { ok: true, summary: "AllExtended editor is open" } };
  if (request.kind === "callTool" && request.name) {
    useRemoteMcpStore.setState((s) => ({ lastTool: request.name ?? null, lastToolAt: Date.now(), calls: s.calls + 1 }));
    const local = await runLocalTool(request.name, request.args ?? {});
    if (local) return local;
  }
  const listener = await loadListener();
  return listener.handleMcpBridgeRequest({
    callId: request.callId,
    kind: request.kind === "listTools" ? "listTools" : "callTool",
    name: request.name,
    args: request.args,
  });
}

async function join(room: string): Promise<void> {
  const sb = await getClient();
  if (channel) {
    await sb.removeChannel(channel);
    channel = null;
  }
  useRemoteMcpStore.setState({ status: "connecting", room, error: null });
  const ch = sb.channel(`ae-${room}`, { config: { broadcast: { self: false, ack: false } } });
  ch.on("broadcast", { event: "request" }, ({ payload }) => {
    const request = payload as RelayRequest;
    if (!request || typeof request.callId !== "string") return;
    // Tell the server the editor is here before the (possibly long) tool runs.
    void ch.send({ type: "broadcast", event: "received", payload: { callId: request.callId } });
    void (async () => {
      let reply: RelayReply;
      try {
        reply = await handle(request);
      } catch (error) {
        reply = { ok: false, error: error instanceof Error ? error.message : String(error) };
      }
      reply = await fitReply(reply);
      const text = JSON.stringify(reply);
      if (text.length <= CHUNK_CHARS) {
        await ch.send({ type: "broadcast", event: "response", payload: { callId: request.callId, ...reply } });
        return;
      }
      // Large replies (frame sheets) go in order-tagged pieces; the server joins them.
      const total = Math.ceil(text.length / CHUNK_CHARS);
      for (let index = 0; index < total; index++) {
        await ch.send({
          type: "broadcast",
          event: "response_chunk",
          payload: { callId: request.callId, index, total, part: text.slice(index * CHUNK_CHARS, (index + 1) * CHUNK_CHARS) },
        });
        await new Promise((resolve) => setTimeout(resolve, 80));
      }
    })();
  });
  ch.subscribe((status, err) => {
    if (channel !== ch) return;
    if (status === "SUBSCRIBED") useRemoteMcpStore.setState({ status: "ready", error: null });
    else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT")
      useRemoteMcpStore.setState({ status: "error", error: err?.message ?? "Could not reach the relay. Check the internet connection." });
    else if (status === "CLOSED") useRemoteMcpStore.setState({ status: "connecting" });
  });
  channel = ch;
}

/** Turns the Claude connection on (makes a room the first time) and returns the room key. */
export async function enableRemoteMcp(): Promise<string> {
  const room = useRemoteMcpStore.getState().room ?? readStoredRoom() ?? newRoom();
  storeRoom(room);
  await join(room);
  return room;
}

/** Leaves the room. With `forget`, the old connector URL stops working for good (a new one is made next time). */
export async function disableRemoteMcp(forget = false): Promise<void> {
  if (channel && client) await client.removeChannel(channel);
  channel = null;
  if (forget) storeRoom(null);
  useRemoteMcpStore.setState({ status: "off", room: forget ? null : useRemoteMcpStore.getState().room, error: null });
}

/** On page load: rejoin a room this browser already set up, or the one in a paired link. Web only. */
export function startRemoteMcpIfConfigured(): void {
  if (window.openreel?.platform === "desktop") return;
  const fromUrl = takeRoomFromUrl();
  if (fromUrl) storeRoom(fromUrl);
  const room = fromUrl ?? readStoredRoom();
  if (!room) return;
  useRemoteMcpStore.setState({ room });
  void join(room).catch((error) =>
    useRemoteMcpStore.setState({ status: "error", error: error instanceof Error ? error.message : String(error) }),
  );
}
