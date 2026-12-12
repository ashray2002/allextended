// AllExtended MCP server (Supabase Edge Function).
//
// Claude (claude.ai custom connector, Claude Desktop or Claude Code, on the user's own plan) talks MCP to this
// function over Streamable HTTP. Each tool call is relayed over Supabase Realtime to the AllExtended editor tab
// that joined the same room, which runs it with the editor's own tool layer and replies.
//
//   POST /allextended-mcp/r/<room>   (room: 32 hex chars, shown in the editor's "Connect Claude" panel)
//
// The room key is the only credential: anyone with the URL can edit that tab, so the editor shows it as private
// and can replace it. Protocol code follows the desktop app's MCP server (apps/desktop/src/main/mcp/core.ts).

import { createClient } from "npm:@supabase/supabase-js@2";

type Json = Record<string, unknown>;
interface ToolDef { name: string; title?: string; description: string; inputSchema: Json; annotations?: Json; _meta?: Json }
interface ToolResult { ok: boolean; summary: string; data?: unknown; error?: { code: string; message: string; hint?: string }; image?: { dataUrl: string; mimeType?: string } }

const SERVER_INFO = { name: "allextended", title: "AllExtended video editor", version: "1.1.2" };
const SUPPORTED = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const RECEIVE_TIMEOUT_MS = 8_000;
const CALL_TIMEOUT_MS = 135_000;

/** The editor's tool registry, published with the site (generated from packages/agent). Cached per instance. */
const CATALOG_URL = "https://ashray2002.github.io/allextended/mcp-tools.json";
let DIRECT: ToolDef[] = [];
let CATALOG: ToolDef[] = [];
let CATALOG_BY_NAME = new Map<string, ToolDef>();
let catalogLoadedAt = 0;
async function loadCatalog(): Promise<void> {
  if (CATALOG.length && Date.now() - catalogLoadedAt < 10 * 60_000) return;
  try {
    const res = await fetch(CATALOG_URL, { headers: { accept: "application/json" } });
    if (!res.ok) throw new Error(`catalog ${res.status}`);
    const data = await res.json() as { direct: ToolDef[]; catalog: ToolDef[] };
    DIRECT = data.direct;
    CATALOG = data.catalog;
    CATALOG_BY_NAME = new Map(CATALOG.map((t) => [t.name, t]));
    catalogLoadedAt = Date.now();
  } catch (e) {
    if (!CATALOG.length) throw e;
  }
}

const LOCAL_TOOLS: ToolDef[] = [
  {
    name: "generate_captions",
    title: "Generate captions from speech",
    description:
      "Transcribe the speech in a timeline clip on the user's device (Whisper, works for Hindi, English and Hinglish) and add it as captions, as one undo step. " +
      "The first run downloads the speech model, so a call can return status 'running': then call it again with the same clipId about 30 seconds later until it returns the result. " +
      "Omit clipId to use the first video or audio clip. language is an optional ISO code such as 'hi' or 'en' (leave it out to detect). " +
      "model 'accurate' (default, best for Hindi) or 'fast'.",
    inputSchema: {
      type: "object",
      properties: {
        clipId: { type: "string", description: "Timeline clip id (list_clips). Optional." },
        language: { type: "string", description: "Spoken language, ISO 639-1 (hi, en). Optional." },
        model: { type: "string", enum: ["accurate", "fast"] },
        maxWordsPerCaption: { type: "number", minimum: 1, maximum: 12, description: "Words per caption line, default 5." },
      },
      additionalProperties: false,
    },
    annotations: { title: "Generate captions", readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
  {
    name: "make_hinglish_captions",
    title: "Make Hinglish captions",
    description:
      "Copy a caption track into Roman-letter Hinglish (Hindi words in Devanagari become casual Roman spelling, English words stay). " +
      "Adds a new caption track and leaves the original. Find the caption track id with list_tracks.",
    inputSchema: {
      type: "object",
      properties: { sourceTrackId: { type: "string", description: "Id of the caption (subtitle) track to convert." } },
      required: ["sourceTrackId"],
      additionalProperties: false,
    },
    annotations: { title: "Make Hinglish captions", readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
];

const VISION_TOOLS: ToolDef[] = [
  {
    name: "view_media",
    title: "Look at a clip's footage",
    description:
      "See the footage: returns one image, a grid of frames from an imported video (or the image itself), each labelled with its time in the file. " +
      "Use it before choosing moments to cut, to find the best shots, faces, action, blur or dead air. Default 12 frames over the whole file; " +
      "pass start/end (file seconds) to look closer at a part, and count (1 to 24). count 1 gives one large frame for detail.",
    inputSchema: {
      type: "object",
      properties: {
        mediaId: { type: "string", description: "Media id from list_media." },
        clipId: { type: "string", description: "Or a timeline clip id from list_clips (shows that clip's source file)." },
        start: { type: "number", minimum: 0, description: "File time in seconds. Default 0." },
        end: { type: "number", minimum: 0, description: "File time in seconds. Default the end." },
        count: { type: "number", minimum: 1, maximum: 24, description: "Frames to show. Default 12." },
      },
      additionalProperties: false,
    },
    annotations: { title: "View media", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "view_timeline",
    title: "Look at the edit",
    description:
      "See the edit as the viewer will: returns one image, a grid of rendered frames of the timeline (colour, text, captions and effects included), " +
      "each labelled with its timeline time. Use it after editing to check framing, text placement, captions and pacing. " +
      "Default 12 frames over the whole edit; pass start/end (timeline seconds) and count (1 to 24).",
    inputSchema: {
      type: "object",
      properties: {
        start: { type: "number", minimum: 0 },
        end: { type: "number", minimum: 0 },
        count: { type: "number", minimum: 1, maximum: 24 },
      },
      additionalProperties: false,
    },
    annotations: { title: "View timeline", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
];

const HELPER_TOOLS: ToolDef[] = [
  {
    name: "find_editor_tools",
    title: "Find more editor tools",
    description:
      "Search the editor's full tool set (about 490 tools: colour, audio repair, keyframes, multicam, motion graphics, 3D, bins, exports and more) " +
      "for tools beyond the ones listed here. Returns names, descriptions and input schemas. Run one with run_editor_tool.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Words describing what you want to do, e.g. 'keyframe opacity' or 'reduce reverb'." },
        limit: { type: "number", minimum: 1, maximum: 15 },
      },
      required: ["query"],
      additionalProperties: false,
    },
    annotations: { title: "Find editor tools", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "run_editor_tool",
    title: "Run an editor tool",
    description: "Run any editor tool by name (from find_editor_tools) with arguments matching its input schema.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string" },
        arguments: { type: "object", additionalProperties: true },
      },
      required: ["name"],
      additionalProperties: false,
    },
    annotations: { title: "Run editor tool", readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false },
  },
];

const LOCAL_NAMES = new Set([...LOCAL_TOOLS, ...VISION_TOOLS].map((t) => t.name));
const listed = (): ToolDef[] => [...VISION_TOOLS, ...DIRECT, ...LOCAL_TOOLS, ...HELPER_TOOLS];

const INSTRUCTIONS = [
  "AllExtended is a browser video editor for Hindi, English and Hinglish. These tools edit the project open in the user's AllExtended tab, live, as they watch.",
  "",
  "Typical workflow:",
  "1. get_editor_state, then list_media / list_clips / list_tracks to see what is in the project. Media is added by the user in the editor (or import_media_from_url).",
  "   You can SEE the footage: view_media shows labelled frames of any imported video, so look before you choose moments (never pick blind, e.g. 'the middle of each clip'). view_timeline shows the finished edit; check it after editing.",
  "2. Spoken-word edits: generate_captions makes captions from the speech; get_caption_transcript reads words with times; remove_filler_words and remove_pauses clean up (pass preview:true first to list what would go); transcript_cut_range cuts by time.",
  "3. Hinglish: after generate_captions, make_hinglish_captions turns Devanagari captions into Roman Hinglish.",
  "4. Everything else (colour, keyframes, audio repair, motion graphics, exports): find_editor_tools, then run_editor_tool.",
  "If view_media or view_timeline is missing from your tool list (an older cached list), call them through run_editor_tool with the same arguments.",
  "",
  "Every edit can be undone in the editor (Cmd/Ctrl+Z). Times are in seconds.",
  "If a call fails with NO_EDITOR, the AllExtended tab is closed or offline: ask the user to open it (the same browser, or the paired link) and retry.",
  "CONFIRMATION_REQUIRED means the user turned off 'Let Claude delete and export without asking' in the Connect Claude panel: tell them and stop.",
].join("\n");

const HINTS: Record<string, string> = {
  NO_EDITOR: "Open AllExtended in the browser where Connect Claude was turned on (or the paired link), keep the tab open, and retry.",
  NO_PROJECT: "Ask the user to open or create a project and add a clip, then retry.",
  NOT_FOUND: "Check the id with list_clips, list_tracks or list_media, then retry.",
  INVALID_PARAMS: "Fix the arguments to match the tool's input schema and retry.",
  TIMEOUT: "The editor did not answer in time. Long jobs keep running: check get_editor_state, then retry.",
  CONFIRMATION_REQUIRED: "Ask the user to turn on 'Let Claude delete and export without asking' in the Connect Claude panel.",
  TOOL_ERROR: "Check the arguments with get_capabilities and the project with get_editor_state, then retry.",
  RENDERER_ERROR: "The editor reported an error. Read the message, check get_editor_state, then retry once.",
};

function cors(extra: HeadersInit = {}): Headers {
  const h = new Headers(extra);
  h.set("Access-Control-Allow-Origin", "*");
  h.set("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  h.set("Access-Control-Allow-Headers", "content-type, authorization, mcp-session-id, mcp-protocol-version, accept, last-event-id");
  h.set("Access-Control-Expose-Headers", "mcp-session-id, mcp-protocol-version");
  return h;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: cors({ "Content-Type": "application/json" }) });
}

function negotiate(requested: unknown): string {
  if (typeof requested !== "string") return SUPPORTED[0];
  if (SUPPORTED.includes(requested)) return requested;
  if (/^\d{4}-\d{2}-\d{2}$/.test(requested)) {
    if (requested > SUPPORTED[0]) return SUPPORTED[0];
    const lower = SUPPORTED.find((v) => v < requested);
    if (lower) return lower;
  }
  return SUPPORTED[SUPPORTED.length - 1];
}

function isObj(v: unknown): v is Json {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function toContent(result: ToolResult): Json {
  let text: string;
  const hint = result.error ? (result.error.hint ?? HINTS[result.error.code]) : undefined;
  if (result.ok) {
    text = result.data !== undefined ? `${result.summary}\n\n${JSON.stringify(result.data, null, 2)}` : result.summary;
  } else {
    text = result.error ? `${result.summary} (${result.error.code}: ${result.error.message})${hint ? `\nHint: ${hint}` : ""}` : result.summary;
  }
  const content: Json[] = [{ type: "text", text }];
  if (result.image?.dataUrl) {
    const m = /^data:([^;,]+)?(?:;[^,]*)?,/.exec(result.image.dataUrl);
    content.push({ type: "image", data: m ? result.image.dataUrl.slice(m[0].length) : result.image.dataUrl, mimeType: result.image.mimeType ?? m?.[1] ?? "image/png" });
  }
  const out: Json = { content, isError: !result.ok };
  if (result.ok && result.data !== undefined) out.structuredContent = isObj(result.data) ? result.data : { result: result.data };
  if (!result.ok && result.error) out.structuredContent = { error: { ...result.error, ...(hint ? { hint } : {}) } };
  return out;
}

function err(code: string, message: string): ToolResult {
  return { ok: false, summary: message, error: { code, message } };
}

/** Sends one request to the editor tab in `room` and waits for its reply. */
async function relay(room: string, request: Json, timeoutMs: number): Promise<ToolResult> {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const callId = crypto.randomUUID();
  const ch = sb.channel(`ae-${room}`, { config: { broadcast: { self: false, ack: true } } });
  let onReceived: () => void = () => {};
  let onResponse: (p: Json) => void = () => {};
  const received = new Promise<void>((r) => (onReceived = r));
  const response = new Promise<Json>((r) => (onResponse = r));
  ch.on("broadcast", { event: "received" }, ({ payload }) => { if (payload?.callId === callId) onReceived(); });
  ch.on("broadcast", { event: "response" }, ({ payload }) => { if (payload?.callId === callId) onResponse(payload as Json); });
  // Large replies (frame sheets) arrive as numbered pieces of one JSON text.
  const parts: string[] = [];
  let partsSeen = 0;
  ch.on("broadcast", { event: "response_chunk" }, ({ payload }) => {
    if (payload?.callId !== callId || typeof payload.part !== "string") return;
    const index = Number(payload.index), total = Number(payload.total);
    if (!(index >= 0 && index < total && total <= 64) || parts[index] !== undefined) return;
    parts[index] = payload.part;
    partsSeen += 1;
    if (partsSeen === total) {
      try {
        onResponse(JSON.parse(parts.join("")) as Json);
      } catch {
        onResponse({ ok: false, error: "The editor's reply arrived damaged. Retry." });
      }
    }
  });
  const timer = (ms: number) => new Promise<"timeout">((r) => setTimeout(() => r("timeout"), ms));
  try {
    const joined = await Promise.race([
      new Promise<boolean>((resolve) => ch.subscribe((s) => { if (s === "SUBSCRIBED") resolve(true); else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") resolve(false); })),
      timer(RECEIVE_TIMEOUT_MS),
    ]);
    if (joined !== true) return err("UNAVAILABLE", "Could not reach the relay. Retry in a few seconds.");
    await ch.send({ type: "broadcast", event: "request", payload: { ...request, callId } });
    if ((await Promise.race([received, timer(RECEIVE_TIMEOUT_MS)])) === "timeout") {
      return err("NO_EDITOR", "The AllExtended editor tab is not open or not connected.");
    }
    const reply = await Promise.race([response, timer(timeoutMs)]);
    if (reply === "timeout") return err("TIMEOUT", "The editor is still working and did not answer in time.");
    if (reply.ok !== true) return err("RENDERER_ERROR", String(reply.error ?? "The editor could not run this tool."));
    const result = reply.result;
    if (!isObj(result) || typeof result.ok !== "boolean") return { ok: true, summary: "Done", data: result };
    return result as unknown as ToolResult;
  } finally {
    await sb.removeAllChannels().catch(() => {});
  }
}

const STOP_WORDS = new Set(["a", "an", "the", "of", "to", "in", "on", "for", "and", "or", "my", "me", "it", "is", "at", "by", "with", "from", "this", "that", "i", "can", "how", "do"]);
/** Extra search words for the AllExtended tools (what people ask for, in their words). */
const SEARCH_WORDS: Record<string, string> = {
  view_media: "see look watch view footage raw clip frame thumbnail screenshot picture image video preview inspect pull grab show",
  view_timeline: "see look watch view edit edited timeline result output reel frame screenshot picture image preview check review render show",
  generate_captions: "captions subtitles transcribe transcript speech whisper hindi english hinglish auto",
  make_hinglish_captions: "hinglish roman transliterate captions subtitles hindi",
};

function words(text: string): Set<string> {
  const out = new Set<string>();
  for (const raw of text.toLowerCase().split(/[^a-z0-9]+/)) {
    if (!raw) continue;
    out.add(raw);
    if (raw.length > 3 && raw.endsWith("s")) out.add(raw.slice(0, -1));
  }
  return out;
}

function findTools(query: string, limit: number): ToolResult {
  const asked = [...words(query)].filter((w) => w.length > 1 && !STOP_WORDS.has(w));
  if (asked.length === 0) return err("INVALID_PARAMS", "Give a few words describing the task.");
  // The AllExtended tools (seeing footage, captions, Hinglish) are searched too, so a client holding an older tool
  // list can still find them and run them with run_editor_tool. Whole words only: "frames" must not match "keyframes".
  const scored = [...VISION_TOOLS, ...LOCAL_TOOLS, ...CATALOG].map((t) => {
    const nameWords = words(t.name.replace(/_/g, " "));
    const descWords = words(`${t.title ?? ""} ${t.description}`);
    const askWords = words(SEARCH_WORDS[t.name] ?? "");
    let score = 0;
    for (const w of asked) {
      if (nameWords.has(w) || askWords.has(w)) score += 3;
      if (descWords.has(w)) score += 1;
    }
    if (score > 0 && LOCAL_NAMES.has(t.name)) score += 1;
    return { t, score };
  }).filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
  return {
    ok: true,
    summary: scored.length ? `${scored.length} matching tools. Run one with run_editor_tool.` : "No matching tools. Try other words.",
    data: {
      tools: scored.map(({ t }) => ({
        name: t.name,
        description: t.description.length > 600 ? `${t.description.slice(0, 600)}…` : t.description,
        destructive: t.annotations?.destructiveHint === true,
        inputSchema: t.inputSchema,
      })),
    },
  };
}

async function callTool(room: string, name: string, args: Json): Promise<ToolResult> {
  if (name === "find_editor_tools") {
    const limit = typeof args.limit === "number" ? Math.min(15, Math.max(1, Math.floor(args.limit))) : 8;
    return findTools(String(args.query ?? ""), limit);
  }
  if (name === "run_editor_tool") {
    const target = typeof args.name === "string" ? args.name : "";
    if (!target || target === "run_editor_tool" || target === "find_editor_tools") return err("INVALID_PARAMS", "Pass the name of an editor tool from find_editor_tools.");
    if (!CATALOG_BY_NAME.has(target) && !LOCAL_NAMES.has(target)) return err("NOT_FOUND", `There is no editor tool named ${target}. Use find_editor_tools.`);
    return relay(room, { kind: "callTool", name: target, args: isObj(args.arguments) ? args.arguments : {} }, CALL_TIMEOUT_MS);
  }
  if (!CATALOG_BY_NAME.has(name) && !LOCAL_NAMES.has(name)) return err("NOT_FOUND", `Unknown tool ${name}.`);
  return relay(room, { kind: "callTool", name, args }, CALL_TIMEOUT_MS);
}

async function handleMessage(room: string, msg: Json): Promise<Json | null> {
  const id = (msg.id ?? null) as string | number | null;
  const isNotification = msg.id === undefined || msg.id === null;
  const reply = (result: unknown) => ({ jsonrpc: "2.0", id, result });
  const fail = (code: number, message: string) => ({ jsonrpc: "2.0", id, error: { code, message } });
  const params = isObj(msg.params) ? msg.params : {};
  try {
    switch (msg.method) {
      case "initialize":
        return reply({ protocolVersion: negotiate(params.protocolVersion), capabilities: { tools: { listChanged: false } }, serverInfo: SERVER_INFO, instructions: INSTRUCTIONS });
      case "notifications/initialized":
      case "notifications/cancelled":
        return null;
      case "ping":
        return reply({});
      case "tools/list":
        await loadCatalog();
        return reply({ tools: listed() });
      case "tools/call": {
        const name = params.name;
        if (typeof name !== "string" || !name) return fail(-32602, "Invalid params: missing tool name");
        const args = isObj(params.arguments) ? params.arguments : {};
        let result: ToolResult;
        try {
          await loadCatalog();
          result = await callTool(room, name, args);
        } catch (e) {
          result = err("INTERNAL_ERROR", e instanceof Error ? e.message : String(e));
        }
        return reply(toContent(result));
      }
      default:
        if (isNotification) return null;
        return fail(-32601, `Method not found: ${String(msg.method ?? "(none)")}`);
    }
  } catch (e) {
    if (isNotification) return null;
    return fail(-32603, e instanceof Error ? e.message : "Internal error");
  }
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors() });
  if (url.pathname.includes("/.well-known/")) return new Response("Not found", { status: 404, headers: cors() });

  const room = /\/r\/([a-f0-9]{32})\/?$/.exec(url.pathname)?.[1] ?? null;

  if (req.method === "GET") {
    if (req.headers.get("accept")?.includes("text/event-stream")) return new Response("Method not allowed", { status: 405, headers: cors() });
    return json({
      name: "AllExtended MCP server",
      ok: Boolean(room),
      help: room
        ? "Add this URL in Claude as a custom connector (Settings > Connectors). Keep the AllExtended tab open."
        : "This URL is missing its room. Copy the connector URL from AllExtended > Connect Claude.",
    }, room ? 200 : 404);
  }
  if (req.method === "DELETE") return new Response(null, { status: 204, headers: cors() });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors() });
  if (!room) return json({ jsonrpc: "2.0", id: null, error: { code: -32001, message: "Missing room. Copy the connector URL from AllExtended > Connect Claude." } }, 404);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
  }
  if (Array.isArray(body)) {
    const out = (await Promise.all(body.filter(isObj).map((m) => handleMessage(room, m)))).filter(Boolean);
    return out.length ? json(out) : new Response(null, { status: 202, headers: cors() });
  }
  if (!isObj(body)) return json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid request" } }, 400);
  const out = await handleMessage(room, body);
  return out ? json(out) : new Response(null, { status: 202, headers: cors() });
});
