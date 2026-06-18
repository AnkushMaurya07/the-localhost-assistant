"use client";

import { AppShell } from "@/components/layout/AppShell";
import { SettingsForm } from "@/features/settings/components/SettingsForm";

export default function SettingsPage() {
  return (
    <AppShell>
      <SettingsForm />
    </AppShell>
  );
}
