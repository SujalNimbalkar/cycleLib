"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getQrDataUrl } from "@/components/qr/qr-code-display";

export function DownloadQrButton({ value, filename }: { value: string; filename: string }) {
  async function handleDownload() {
    const dataUrl = await getQrDataUrl(value, 512);
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleDownload}>
      <Download className="size-4" />
      Download QR
    </Button>
  );
}
