"use client";

import { useEffect, useRef, useState } from "react";
import type { Html5Qrcode as Html5QrcodeType } from "html5-qrcode";

export function QrScanner({
  active,
  onScan,
  onError,
}: {
  active: boolean;
  onScan: (value: string) => void;
  onError?: (message: string) => void;
}) {
  const [elementId] = useState(() => `qr-reader-${Math.random().toString(36).slice(2)}`);
  const hasScannedRef = useRef(false);

  useEffect(() => {
    if (!active) return;

    hasScannedRef.current = false;
    let cancelled = false;
    let scanner: Html5QrcodeType | null = null;

    import("html5-qrcode").then(({ Html5Qrcode }) => {
      if (cancelled) return;
      scanner = new Html5Qrcode(elementId);

      const onDecoded = (decodedText: string) => {
        if (hasScannedRef.current || cancelled) return;
        hasScannedRef.current = true;
        onScan(decodedText);
      };
      const onDecodeError = () => {
        // Per-frame decode misses are expected while aiming the camera; ignore.
      };
      const config = { fps: 10, qrbox: 240 };

      // Prefer the rear camera (phones), but most laptops only have a front
      // camera and reject a hard "environment" request outright — fall back
      // to whatever camera is available rather than failing the whole scan.
      scanner.start({ facingMode: "environment" }, config, onDecoded, onDecodeError).catch(() => {
        if (cancelled || !scanner) return;
        scanner.start({ facingMode: "user" }, config, onDecoded, onDecodeError).catch(() => {
          if (!cancelled) {
            onError?.(
              "Could not access the camera. Check camera permissions, or use manual entry below."
            );
          }
        });
      });
    });

    return () => {
      cancelled = true;
      scanner
        ?.stop()
        .then(() => scanner?.clear())
        .catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, elementId]);

  if (!active) return null;

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-black">
      <div id={elementId} className="aspect-square w-full" />
    </div>
  );
}
