"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Upload, Loader2 } from "lucide-react";
import { uploadMaintenancePhotoAction } from "@/app/(dashboard)/actions/maintenance.actions";

export function PhotoUpload({
  maintenanceId,
  kind,
  photos,
}: {
  maintenanceId: string;
  kind: "before" | "after";
  photos: string[];
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File) {
    setUploading(true);
    const formData = new FormData();
    formData.set("maintenanceId", maintenanceId);
    formData.set("kind", kind);
    formData.set("file", file);

    const result = await uploadMaintenancePhotoAction(formData);
    setUploading(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success("Photo uploaded.");
    router.refresh();
  }

  return (
    <div>
      <p className="mb-2 text-sm font-medium capitalize">{kind} photos</p>
      <div className="flex flex-wrap gap-2">
        {photos.map((url) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={url}
            src={url}
            alt={`${kind} photo`}
            className="size-20 rounded-lg border border-border object-cover"
          />
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex size-20 items-center justify-center rounded-lg border border-dashed border-border text-muted-foreground hover:bg-muted"
        >
          {uploading ? <Loader2 className="size-5 animate-spin" /> : <Upload className="size-5" />}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
