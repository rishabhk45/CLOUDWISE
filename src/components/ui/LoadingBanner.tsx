import { Loader2 } from "lucide-react";

interface LoadingBannerProps {
  message?: string;
}

export function LoadingBanner({
  message = "Calculating costs and simulating 24-hour elasticity...",
}: LoadingBannerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-primary"
    >
      <Loader2 className="h-4 w-4 animate-spin shrink-0" />
      <span>{message}</span>
    </div>
  );
}
