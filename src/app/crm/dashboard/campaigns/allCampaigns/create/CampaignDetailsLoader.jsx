import { Loader2 } from "lucide-react";

export default function CampaignDetailsLoader() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white p-6"
    >
      <Loader2
        aria-hidden="true"
        className="h-8 w-8 animate-spin text-red-500"
      />
      <p className="text-sm text-gray-500">Loading campaign details...</p>
    </div>
  );
}
