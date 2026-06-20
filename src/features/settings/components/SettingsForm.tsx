"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { getSettings, saveSettings, exportChatHistory, downloadChatExport, importChatHistory, validateChatExport } from "@/lib/indexeddb";
import {
  DEFAULT_CHAT_MODEL,
  DEFAULT_EMBED_MODEL,
} from "@/lib/constants";
import type { AppSettings, HealthStatus } from "@/types";
import { AlertCircle, Download, Loader2, Upload } from "lucide-react";

interface OllamaModelOption {
  name: string;
}

export function SettingsForm() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [models, setModels] = useState<OllamaModelOption[]>([]);
  const [modelsError, setModelsError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [importMode, setImportMode] = useState<"merge" | "replace">("merge");

  useEffect(() => {
    getSettings().then(setSettings);
    fetch("/api/health")
      .then((r) => r.json())
      .then(setHealth);
    fetch("/api/models")
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setModelsError(data.error);
          setModels([]);
        } else {
          setModels(data.models ?? []);
          setModelsError(null);
        }
      })
      .catch(() => setModelsError("Could not load models from Ollama"));
  }, []);

  if (!settings) return null;

  const handleSave = async () => {
    setSaving(true);
    await saveSettings(settings);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const data = await exportChatHistory();
      downloadChatExport(data);
    } finally {
      setExporting(false);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportMessage(null);

    try {
      const text = await file.text();
      const parsed = validateChatExport(JSON.parse(text));
      const result = await importChatHistory(parsed, importMode);
      setImportMessage(
        `Imported ${result.conversationsAdded} conversations and ${result.messagesAdded} messages` +
          (result.skipped > 0 ? ` (${result.skipped} duplicates skipped)` : "")
      );
    } catch (err) {
      setImportMessage(
        err instanceof Error ? err.message : "Import failed"
      );
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  };

  const modelNames = models.map((m) => m.name);

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6 p-6">
      <div>
        <h2 className="text-lg font-semibold">Settings</h2>
        <p className="text-sm text-muted-foreground">
          Configure models and optional web search. Stored locally in your
          browser.
        </p>
      </div>

      {health && (
        <div className="rounded-lg border p-4 text-sm">
          <p className="mb-2 font-medium">System Status</p>
          <div className="grid grid-cols-2 gap-2 text-muted-foreground">
            <span>Ollama: {health.ollama ? "Connected" : "Not running"}</span>
            <span>Chat model: {health.chatModel ? "Ready" : "Missing"}</span>
            <span>Embed model: {health.embedModel ? "Ready" : "Missing"}</span>
            <span>Data dir: {health.dataDir ? "OK" : "Error"}</span>
          </div>
        </div>
      )}

      {modelsError && (
        <div className="flex items-start gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{modelsError}. You can still type a model name manually.</span>
        </div>
      )}

      <Separator />

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="chatModel">Chat Model</Label>
          {modelNames.length > 0 ? (
            <select
              id="chatModel"
              value={settings.chatModel}
              onChange={(e) =>
                setSettings({ ...settings, chatModel: e.target.value })
              }
              className="rounded-md border bg-background px-3 py-2 text-sm"
            >
              {!modelNames.includes(settings.chatModel) && (
                <option value={settings.chatModel}>{settings.chatModel}</option>
              )}
              {modelNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          ) : (
            <Input
              id="chatModel"
              value={settings.chatModel}
              onChange={(e) =>
                setSettings({ ...settings, chatModel: e.target.value })
              }
              placeholder={DEFAULT_CHAT_MODEL}
            />
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="embedModel">Embedding Model</Label>
          {modelNames.length > 0 ? (
            <select
              id="embedModel"
              value={settings.embedModel}
              onChange={(e) =>
                setSettings({ ...settings, embedModel: e.target.value })
              }
              className="rounded-md border bg-background px-3 py-2 text-sm"
            >
              {!modelNames.includes(settings.embedModel) && (
                <option value={settings.embedModel}>
                  {settings.embedModel}
                </option>
              )}
              {modelNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          ) : (
            <Input
              id="embedModel"
              value={settings.embedModel}
              onChange={(e) =>
                setSettings({ ...settings, embedModel: e.target.value })
              }
              placeholder={DEFAULT_EMBED_MODEL}
            />
          )}
        </div>
      </div>

      <Separator />

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="webSearch">Web Search</Label>
            <p className="text-xs text-muted-foreground">
              Off by default. Enables internet access when using agent tools.
            </p>
          </div>
          <Switch
            id="webSearch"
            checked={settings.webSearchEnabled}
            onCheckedChange={(checked) =>
              setSettings({ ...settings, webSearchEnabled: checked })
            }
          />
        </div>

        {settings.webSearchEnabled && (
          <>
            <div className="flex flex-col gap-2">
              <Label htmlFor="apiKey">Search API Key</Label>
              <Input
                id="apiKey"
                type="password"
                value={settings.webSearchApiKey}
                onChange={(e) =>
                  setSettings({ ...settings, webSearchApiKey: e.target.value })
                }
                placeholder="Tavily or Brave API key"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="provider">Provider</Label>
              <select
                id="provider"
                value={settings.webSearchProvider}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    webSearchProvider: e.target.value as "tavily" | "brave",
                  })
                }
                className="rounded-md border bg-background px-3 py-2 text-sm"
              >
                <option value="tavily">Tavily</option>
                <option value="brave">Brave Search</option>
              </select>
            </div>
          </>
        )}
      </div>

      <Button onClick={handleSave} disabled={saving}>
        {saving ? (
          <Loader2 className="size-4 animate-spin" />
        ) : saved ? (
          "Saved!"
        ) : (
          "Save Settings"
        )}
      </Button>

      <Separator />

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Export Data</p>
        <p className="text-xs text-muted-foreground">
          Download all conversations and messages as a JSON file. Stored locally
          only — your backup, your control.
        </p>
        <Button
          variant="outline"
          className="gap-2"
          onClick={handleExport}
          disabled={exporting}
        >
          {exporting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Download className="size-4" />
          )}
          Export chat history
        </Button>
      </div>

      <Separator />

      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium">Import Data</p>
        <p className="text-xs text-muted-foreground">
          Restore from a previously exported JSON file.
        </p>
        <div className="flex flex-col gap-2">
          <Label htmlFor="importMode">Import mode</Label>
          <select
            id="importMode"
            value={importMode}
            onChange={(e) =>
              setImportMode(e.target.value as "merge" | "replace")
            }
            className="rounded-md border bg-background px-3 py-2 text-sm"
          >
            <option value="merge">Merge — skip duplicates</option>
            <option value="replace">Replace — clear existing chats first</option>
          </select>
        </div>
        <input
          id="import-chat"
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={handleImport}
          disabled={importing}
        />
        <Button
          variant="outline"
          className="gap-2"
          disabled={importing}
          onClick={() => document.getElementById("import-chat")?.click()}
        >
          {importing ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Upload className="size-4" />
          )}
          Import chat history
        </Button>
        {importMessage && (
          <p
            className={`text-xs ${
              importMessage.includes("Imported")
                ? "text-green-600"
                : "text-destructive"
            }`}
          >
            {importMessage}
          </p>
        )}
      </div>

      <Separator />

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Keyboard shortcuts</p>
        <p className="text-xs text-muted-foreground">
          Press <kbd className="rounded border px-1 font-mono">?</kbd> anywhere
          to open the shortcut reference.{" "}
          <span className="block mt-1">
            <kbd className="rounded border px-1 font-mono">Enter</kbd> send ·{" "}
            <kbd className="rounded border px-1 font-mono">Shift+Enter</kbd>{" "}
            new line
          </span>
        </p>
      </div>
    </div>
  );
}
