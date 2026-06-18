"use client";

import Link from "next/link";
import { AlertCircle } from "lucide-react";
import type { HealthStatus } from "@/types";

interface SystemStatusBannerProps {
  health: HealthStatus | null;
}

export function SystemStatusBanner({ health }: SystemStatusBannerProps) {
  if (!health || health.ready) return null;

  return (
    <div className="flex items-center justify-between gap-3 border-b border-destructive/30 bg-destructive/10 px-4 py-2 text-sm">
      <div className="flex items-center gap-2 text-destructive">
        <AlertCircle className="size-4 shrink-0" />
        <span>
          {health.message ??
            "System not ready. Check Ollama and required models."}
        </span>
      </div>
      <Link
        href="/setup"
        className="inline-flex h-7 shrink-0 items-center rounded-lg border border-border bg-background px-2.5 text-sm hover:bg-muted"
      >
        Open Setup
      </Link>
    </div>
  );
}
