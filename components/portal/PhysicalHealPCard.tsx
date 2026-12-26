"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import QRCode from "react-qr-code";
import { HealPLogoMark } from "@/components/HealPLogoMark";

interface PhysicalHealPCardProps {
  patientName: string;
  healPId: string;
  badgeLabel: string;
  copyLabel: string;
  copiedLabel: string;
  footerLine: string;
}

export function downloadHealPCardPng({
  patientName,
  healPId,
  badgeLabel,
  footerLine,
}: {
  patientName: string;
  healPId: string;
  badgeLabel: string;
  footerLine: string;
}) {
  const width = 920;
  const height = 540;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background rounded card
  ctx.fillStyle = "#00635D";
  ctx.beginPath();
  ctx.roundRect(0, 0, width, height, 36);
  ctx.fill();

  // Top-left logo square (matching app/icon.svg)
  const logoSize = 52;
  const logoScale = logoSize / 64;
  ctx.save();
  ctx.translate(48, 48);
  ctx.scale(logoScale, logoScale);
  ctx.fillStyle = "#00635D";
  ctx.beginPath();
  ctx.roundRect(0, 0, 64, 64, 16);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.roundRect(13, 16, 7, 32, 2);
  ctx.roundRect(30, 16, 7, 32, 2);
  ctx.roundRect(13, 29, 24, 6.5, 1.5);
  ctx.fill();

  ctx.fillStyle = "#5EEAD4";
  ctx.beginPath();
  ctx.roundRect(44, 19, 4.5, 14, 1.5);
  ctx.roundRect(39.25, 23.75, 14, 4.5, 1.5);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 26px sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText("HealP", 116, 75);

  // Top-right PORTABLE HEALTH ID pill
  ctx.font = "bold 16px monospace";
  const badgeText = badgeLabel.toUpperCase();
  const badgeWidth = Math.max(220, ctx.measureText(badgeText).width + 36);
  ctx.fillStyle = "rgba(94, 234, 212, 0.16)";
  ctx.beginPath();
  ctx.roundRect(width - 48 - badgeWidth, 54, badgeWidth, 40, 20);
  ctx.fill();
  ctx.strokeStyle = "rgba(94, 234, 212, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#5EEAD4";
  ctx.textAlign = "center";
  ctx.fillText(badgeText, width - 48 - badgeWidth / 2, 74);

  // Left patient info
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255,255,255,0.78)";
  ctx.font = "600 18px sans-serif";
  ctx.fillText("PATIENT", 48, 190);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 36px sans-serif";
  ctx.fillText(patientName.slice(0, 26), 48, 236);

  ctx.fillStyle = "#5EEAD4";
  ctx.font = "bold 44px monospace";
  ctx.fillText(healPId, 48, 312);

  // Right white QR box
  const qrBoxSize = 216;
  const qrX = width - 48 - qrBoxSize;
  const qrY = 152;
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.roundRect(qrX, qrY, qrBoxSize, qrBoxSize, 20);
  ctx.fill();

  // Footer divider and line
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(48, height - 92);
  ctx.lineTo(width - 48, height - 92);
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,0.86)";
  ctx.font = "600 20px sans-serif";
  ctx.fillText(footerLine, 48, height - 50);

  const triggerDownload = () => {
    const link = document.createElement("a");
    link.download = `HealP-ID-${healPId}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  // Serialize the real rendered react-qr-code <svg> onto the PNG card
  const safeAttr = healPId.replace(/"/g, '\\"');
  const qrSvg =
    document.querySelector(`[data-healp-qr="${safeAttr}"] svg`) ??
    document.querySelector("[data-healp-qr] svg");

  if (!qrSvg) {
    triggerDownload();
    return;
  }

  const serializer = new XMLSerializer();
  let svgText = serializer.serializeToString(qrSvg);
  if (!svgText.includes('xmlns="http://www.w3.org/2000/svg"')) {
    svgText = svgText.replace(
      "<svg",
      '<svg xmlns="http://www.w3.org/2000/svg"'
    );
  }

  const pad = 18;
  const qrDrawSize = qrBoxSize - pad * 2;
  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, qrX + pad, qrY + pad, qrDrawSize, qrDrawSize);
    triggerDownload();
  };
  img.onerror = () => {
    triggerDownload();
  };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
}

export function PhysicalHealPCard({
  patientName,
  healPId,
  badgeLabel,
  copyLabel,
  copiedLabel,
  footerLine,
}: PhysicalHealPCardProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(healPId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <div className="rounded-2xl bg-[#00635D] text-white p-6 shadow-lg space-y-6">
      {/* Top row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <HealPLogoMark className="h-8 w-8 shrink-0 rounded-lg ring-1 ring-white/30 shadow-xs" />
          <span className="text-lg font-bold tracking-tight">HealP</span>
        </div>

        <span className="inline-flex items-center rounded-full border border-[#5EEAD4]/40 bg-[#5EEAD4]/15 px-3 py-1 font-mono text-[10px] font-bold tracking-wider uppercase text-[#5EEAD4]">
          {badgeLabel}
        </span>
      </div>

      {/* Middle row: Details + Real Scannable QR */}
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <div className="text-lg sm:text-xl font-bold tracking-tight text-white break-words leading-snug">
            {patientName}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xl sm:text-2xl font-extrabold tracking-wide text-[#5EEAD4]">
              {healPId}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={copyLabel}
              className="inline-flex items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/20 transition focus:outline-none focus:ring-2 focus:ring-[#5EEAD4]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#5EEAD4]" />
                  <span>{copiedLabel}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{copyLabel}</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div
          data-healp-qr={healPId}
          aria-label={`QR code for ${healPId}`}
          className="shrink-0 p-2 bg-white rounded-lg shadow-sm"
        >
          <QRCode
            bgColor="#FFFFFF"
            fgColor="#0F172A"
            level="M"
            size={80}
            value={healPId}
          />
        </div>
      </div>

      {/* Bottom line */}
      <div className="pt-3 border-t border-white/15 text-xs font-medium text-white/85 leading-relaxed">
        {footerLine}
      </div>
    </div>
  );
}
