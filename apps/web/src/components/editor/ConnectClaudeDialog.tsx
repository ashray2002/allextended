import { useState } from "react";
import { Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, Input, Label, Switch } from "@openreel/ui";
import { useT } from "@openreel/i18n/react";
import { useSettingsStore } from "../../stores/settings-store";
import { toast } from "../../stores/notification-store";
import {
  connectorUrl,
  disableRemoteMcp,
  enableRemoteMcp,
  pairedEditorLink,
  useRemoteMcpStore,
} from "../../services/agent/remote-mcp";

interface ConnectClaudeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function CopyRow({ id, label, value, hint }: { id: string; label: string; value: string; hint: string }) {
  const t = useT();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(t("Copied"));
    } catch {
      toast.error(t("Could not copy. Select the text and copy it yourself."));
    }
  };
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex gap-2">
        <Input id={id} readOnly value={value} onFocus={(e) => e.currentTarget.select()} className="font-mono text-xs" />
        <Button type="button" variant="secondary" onClick={() => void copy()} data-testid={`${id}-copy`}>{t("Copy")}</Button>
      </div>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

/** AllExtended: connect Claude to this browser tab over MCP, with the user's own Claude plan (no API key). */
export function ConnectClaudeDialog({ open, onOpenChange }: ConnectClaudeDialogProps) {
  const t = useT();
  const { status, room, error, lastTool, calls } = useRemoteMcpStore();
  const autoAllow = useSettingsStore((s) => s.mcpAutoAllowTrustedLocal);
  const setAutoAllow = useSettingsStore((s) => s.setMcpAutoAllowTrustedLocal);
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      toast.error(t("Could not connect"), e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const on = status !== "off" && room;
  const statusText =
    status === "ready" ? t("Ready. Claude can edit this tab.")
    : status === "connecting" ? t("Connecting…")
    : status === "error" ? t("Not connected: {error}", { error: error ?? "" })
    : t("Off");
  const dot = status === "ready" ? "#22c55e" : status === "connecting" ? "#f59e0b" : status === "error" ? "#ef4444" : "#71717a";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl" data-testid="connect-claude-dialog">
        <DialogHeader>
          <DialogTitle>{t("Connect Claude")}</DialogTitle>
          <DialogDescription>
            {t("Let Claude edit this video for you with your own Claude plan. No API key. Claude talks to this tab through MCP.")}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2 text-sm" data-testid="connect-claude-status" data-status={status}>
          <span aria-hidden style={{ width: 8, height: 8, borderRadius: 999, background: dot, display: "inline-block" }} />
          <span>{statusText}</span>
          {calls > 0 && lastTool ? <span className="text-muted-foreground">· {t("Last action: {tool}", { tool: lastTool })}</span> : null}
        </div>

        {!on ? (
          <Button type="button" disabled={busy} onClick={() => void run(enableRemoteMcp)} data-testid="connect-claude-on">
            {t("Turn on")}
          </Button>
        ) : (
          <div className="flex flex-col gap-4">
            <CopyRow
              id="connect-claude-url"
              label={t("1. Connector URL")}
              value={connectorUrl(room)}
              hint={t("In Claude: Settings > Connectors > Add custom connector. Name it AllExtended and paste this URL. Keep it private: anyone with it can edit this tab.")}
            />
            <div className="flex flex-col gap-1.5">
              <Label>{t("2. Ask Claude")}</Label>
              <p className="text-xs text-muted-foreground">
                {t("Keep this tab open, then ask in Claude, for example: \"Using AllExtended, remove the filler words and pauses, then add Hinglish captions.\"")}
              </p>
            </div>
            <CopyRow
              id="connect-claude-link"
              label={t("Use it on another computer (a smart board)")}
              value={pairedEditorLink(room)}
              hint={t("Open this link there. That editor joins the same connection, so Claude edits it instead.")}
            />
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="connect-claude-allow">{t("Let Claude delete and export without asking")}</Label>
              <Switch id="connect-claude-allow" checked={autoAllow} onCheckedChange={setAutoAllow} />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" disabled={busy} onClick={() => void run(() => disableRemoteMcp(false))}>{t("Turn off")}</Button>
              <Button type="button" variant="ghost" disabled={busy} onClick={() => void run(async () => { await disableRemoteMcp(true); await enableRemoteMcp(); })}>
                {t("Make a new URL (the old one stops working)")}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** Header button: shows whether Claude is connected and opens the panel. */
export function ConnectClaudeButton() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const status = useRemoteMcpStore((s) => s.status);
  const dot = status === "ready" ? "#22c55e" : status === "connecting" ? "#f59e0b" : status === "error" ? "#ef4444" : null;
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        className="workspace-connect-claude"
        data-testid="connect-claude-button"
        title={t("Let Claude edit this video with your Claude plan (MCP)")}
        onClick={() => setOpen(true)}
      >
        {dot ? <span aria-hidden style={{ width: 7, height: 7, borderRadius: 999, background: dot, display: "inline-block", marginRight: 6 }} /> : null}
        {t("Connect Claude")}
      </Button>
      <ConnectClaudeDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
