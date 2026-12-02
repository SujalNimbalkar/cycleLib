import { Bike } from "lucide-react";
import { QrCodeDisplay } from "@/components/qr/qr-code-display";
import type { Student } from "@/lib/types/student.types";

export function MembershipCard({ student }: { student: Student }) {
  return (
    <div className="flex w-[324px] items-center gap-3 rounded-xl border border-border bg-white p-4 text-[#1F2937] shadow-sm print:break-inside-avoid print:shadow-none">
      <div className="flex-1 space-y-1.5">
        <div className="flex items-center gap-1.5 text-[#174B3B]">
          <Bike className="size-4" />
          <span className="text-xs font-bold uppercase tracking-wide">Cycle Bank</span>
        </div>
        <p className="text-base font-semibold leading-tight">{student.name}</p>
        <p className="text-xs text-gray-500">{student.studentId}</p>
        <p className="text-xs text-gray-500">{student.school}</p>
        <p className="text-xs text-gray-500">
          Class {student.class} &middot; {student.village}
        </p>
      </div>
      <QrCodeDisplay value={student.qrIdentifier} size={88} />
    </div>
  );
}
