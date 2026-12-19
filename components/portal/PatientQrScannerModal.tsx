"use client";

import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, ImageUp, X } from "lucide-react";
import { HEALP_ID_PATTERN } from "@/lib/patients-store";

interface PatientQrScannerModalProps {
  onClose: () => void;
  onDetected: (healPId: string) => void;
  copy: {
    scannerModalTitle: string;
    scannerCameraTab: string;
    scannerUploadTab: string;
    scannerCameraHint: string;
    scannerUploadHint: string;
    scannerUploadButton: string;
    scannerScanningFile: string;
    scannerCameraError: string;
    scannerInvalidQrError: string;
    scannerClose: string;
  };
}

function extractHealPIdFromQr(rawText: string): string | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  if (HEALP_ID_PATTERN.test(trimmed)) {
    return trimmed;
  }

  // Fallback if QR encodes a HealP dashboard URL or query string
  const urlMatch = trimmed.match(/\/dashboard\/([^/?#\s]+)/i);
  if (urlMatch?.[1]) {
    const candidate = decodeURIComponent(urlMatch[1]).trim();
    if (HEALP_ID_PATTERN.test(candidate)) {
      return candidate;
    }
  }

  const hpCodeMatch = trimmed.match(/\b(HP-\d{4}-\d{4})\b/i);
  if (hpCodeMatch?.[1]) {
    return hpCodeMatch[1].toUpperCase();
  }

  return null;
}

export function PatientQrScannerModal({
  onClose,
  onDetected,
  copy,
}: PatientQrScannerModalProps) {
  const [mode, setMode] = useState<"camera" | "upload">("camera");
  const [scanError, setScanError] = useState<string | null>(null);
  const [decodingFile, setDecodingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (mode !== "camera") return;

    let cancelled = false;
    let handledDetection = false;
    const scanner = new Html5Qrcode("qr-camera-feed");

    async function stopAndClear() {
      try {
        if (scanner.isScanning) {
          await scanner.stop();
        }
      } catch {
        // Ignore stop error if stream already halted
      }
      try {
        scanner.clear();
      } catch {
        // Ignore clear errors during unmount
      }
    }

    scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          if (cancelled || handledDetection) return;
          const validId = extractHealPIdFromQr(decodedText);
          if (!validId) {
            setScanError(copy.scannerInvalidQrError);
            return;
          }
          handledDetection = true;
          void stopAndClear().finally(() => {
            if (!cancelled) {
              onDetected(validId);
            }
          });
        },
        () => {
          // Ignore routine per-frame non-detection ticks
        }
      )
      .catch(() => {
        if (!cancelled) {
          setScanError(copy.scannerCameraError);
        }
      });

    return () => {
      cancelled = true;
      void stopAndClear();
    };
  }, [mode, copy.scannerCameraError, copy.scannerInvalidQrError, onDetected]);

  async function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setScanError(null);
    setDecodingFile(true);
    const fileScanner = new Html5Qrcode("qr-file-scanner");
    try {
      const decodedText = await fileScanner.scanFile(file, true);
      const validId = extractHealPIdFromQr(decodedText);
      if (!validId) {
        setScanError(copy.scannerInvalidQrError);
        return;
      }
      onDetected(validId);
    } catch {
      setScanError(copy.scannerInvalidQrError);
    } finally {
      try {
        fileScanner.clear();
      } catch {
        // Ignore DOM cleanup issues
      }
      setDecodingFile(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-scanner-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2
            id="qr-scanner-modal-title"
            className="text-base font-bold text-[#0F172A]"
          >
            {copy.scannerModalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.scannerClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-[#475569] hover:bg-slate-50 hover:text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#00635D]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switch */}
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setScanError(null);
              setMode("camera");
            }}
            className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition ${
              mode === "camera"
                ? "bg-white text-[#00635D] shadow-xs"
                : "text-[#475569] hover:text-[#0F172A]"
            }`}
          >
            <Camera className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{copy.scannerCameraTab}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setScanError(null);
              setMode("upload");
            }}
            className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition ${
              mode === "upload"
                ? "bg-white text-[#00635D] shadow-xs"
                : "text-[#475569] hover:text-[#0F172A]"
            }`}
          >
            <ImageUp className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{copy.scannerUploadTab}</span>
          </button>
        </div>

        {mode === "camera" ? (
          <div className="space-y-3">
            <p className="text-xs text-[#475569] leading-relaxed">
              {copy.scannerCameraHint}
            </p>
            {/* Isolated empty container managed directly by Html5Qrcode */}
            <div
              id="qr-camera-feed"
              className="w-full min-h-[250px] overflow-hidden rounded-xl border border-slate-200 bg-slate-950"
            />
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-[#475569] leading-relaxed">
              {copy.scannerUploadHint}
            </p>
            <div className="rounded-xl border border-dashed border-teal-300 bg-[#ECFDF8]/70 p-6 text-center space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelected}
                className="hidden"
              />
              <button
                type="button"
                disabled={decodingFile}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#00635D] px-5 text-xs sm:text-sm font-semibold text-white hover:bg-[#004D48] disabled:opacity-50"
              >
                <ImageUp className="h-4 w-4" />
                <span>
                  {decodingFile
                    ? copy.scannerScanningFile
                    : copy.scannerUploadButton}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Dedicated hidden container for file-based QR decoding */}
        <div id="qr-file-scanner" className="hidden" />

        {scanError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-[#E5484D]">
            {scanError}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-[#475569] hover:bg-slate-50"
          >
            {copy.scannerClose}
          </button>
        </div>
      </div>
    </div>
  );
}
