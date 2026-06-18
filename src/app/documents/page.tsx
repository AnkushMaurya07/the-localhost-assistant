"use client";

import { AppShell } from "@/components/layout/AppShell";
import { DocumentUpload } from "@/features/documents/components/DocumentUpload";

export default function DocumentsPage() {
  return (
    <AppShell>
      <DocumentUpload />
    </AppShell>
  );
}
