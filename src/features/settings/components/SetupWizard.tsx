"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_CHAT_MODEL,
  DEFAULT_EMBED_MODEL,
  RECOMMENDED_MODELS,
} from "@/lib/constants";
import type { HealthStatus } from "@/types";
import { CheckCircle2, Loader2, XCircle, Download } from "lucide-react";

export function SetupWizard() {
  const router = useRouter();
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [pulling, setPulling] = useState<string | null>(null);
  const [pullStatus, setPullStatus] = useState("");

  const checkHealth = useCallback(async () => {
    setLoading(true);
    const response = await fetch("/api/health");
    const data = await response.json();
    setHealth(data);
    setLoading(false);
    return data as HealthStatus;
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  const pullModel = async (name: string) => {
    setPulling(name);
    setPullStatus("Starting download...");

    const response = await fetch("/api/models/pull", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });

    const reader = response.body?.getReader();
    if (!reader) return;

    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      for (const line of decoder.decode(value).split("\n").filter(Boolean)) {
        try {
          const json = JSON.parse(line);
          if (json.status) setPullStatus(json.status);
          if (json.done) {
            setPulling(null);
            await checkHealth();
          }
          if (json.error) {
            setPullStatus(json.error);
            setPulling(null);
          }
        } catch {
          // ignore
        }
      }
    }
  };

  const handleContinue = async () => {
    const status = await checkHealth();
    if (status.ready) {
      router.push("/chat");
    }
  };

  if (loading && !health) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-8 p-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Welcome to Local AI Workspace</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Let&apos;s make sure everything is ready for local AI on your machine.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <StatusRow
          label="Ollama running"
          ok={health?.ollama ?? false}
          hint={
            !health?.ollama
              ? "Install from ollama.com and start the Ollama app"
              : undefined
          }
        />
        <StatusRow
          label={`Chat model (${RECOMMENDED_MODELS.chat})`}
          ok={health?.chatModel ?? false}
          action={
            !health?.chatModel && health?.ollama ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => pullModel(DEFAULT_CHAT_MODEL)}
                disabled={!!pulling}
              >
                <Download className="size-3.5 mr-1" />
                Pull
              </Button>
            ) : undefined
          }
        />
        <StatusRow
          label={`Embedding model (${RECOMMENDED_MODELS.embed})`}
          ok={health?.embedModel ?? false}
          action={
            !health?.embedModel && health?.ollama ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => pullModel(DEFAULT_EMBED_MODEL)}
                disabled={!!pulling}
              >
                <Download className="size-3.5 mr-1" />
                Pull
              </Button>
            ) : undefined
          }
        />
        <StatusRow label="Data directory" ok={health?.dataDir ?? false} />
      </div>

      {pulling && (
        <div className="rounded-lg border p-4 text-sm">
          <div className="flex items-center gap-2">
            <Loader2 className="size-4 animate-spin" />
            <span>Pulling {pulling}...</span>
          </div>
          <p className="mt-1 text-muted-foreground">{pullStatus}</p>
        </div>
      )}

      {health?.message && !health.ready && (
        <p className="text-sm text-muted-foreground text-center">
          {health.message}
        </p>
      )}

      <Button
        size="lg"
        onClick={handleContinue}
        disabled={!health?.ready || !!pulling}
        className="w-full"
      >
        {health?.ready ? "Open Workspace" : "Complete setup to continue"}
      </Button>
    </div>
  );
}

function StatusRow({
  label,
  ok,
  hint,
  action,
}: {
  label: string;
  ok: boolean;
  hint?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border p-4">
      <div className="flex items-center gap-3">
        {ok ? (
          <CheckCircle2 className="size-5 text-green-600" />
        ) : (
          <XCircle className="size-5 text-muted-foreground" />
        )}
        <div>
          <p className="text-sm font-medium">{label}</p>
          {hint && (
            <p className="text-xs text-muted-foreground">{hint}</p>
          )}
        </div>
      </div>
      {action}
    </div>
  );
}
