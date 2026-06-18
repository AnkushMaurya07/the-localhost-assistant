import { SetupWizard } from "@/features/settings/components/SetupWizard";
import { LocalBadge } from "@/components/layout/LocalBadge";

export default function SetupPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex flex-1 items-center justify-center">
        <SetupWizard />
      </div>
      <footer className="flex justify-center border-t py-2">
        <LocalBadge />
      </footer>
    </div>
  );
}
