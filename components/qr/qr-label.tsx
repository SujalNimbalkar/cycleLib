import { QrCodeDisplay } from "@/components/qr/qr-code-display";
import type { Bicycle } from "@/lib/types/bicycle.types";

export function QrLabel({ bicycle }: { bicycle: Bicycle }) {
  return (
    <div className="flex w-[180px] flex-col items-center gap-1.5 rounded-lg border border-border bg-white p-3 text-center text-[#1F2937] print:break-inside-avoid">
      <QrCodeDisplay value={bicycle.qrIdentifier} size={120} />
      <p className="text-sm font-bold">{bicycle.bicycleId}</p>
      <p className="text-xs text-gray-500">Cycle Bank</p>
    </div>
  );
}
