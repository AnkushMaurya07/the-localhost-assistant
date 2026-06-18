"use client";

import { Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function LocalBadge() {
  return (
    <Badge variant="secondary" className="gap-1 text-xs font-normal">
      <Shield className="size-3" />
      Running locally · Data stays on this device
    </Badge>
  );
}
