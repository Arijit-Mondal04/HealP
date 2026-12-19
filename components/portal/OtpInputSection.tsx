"use client";

import { useEffect, useRef } from "react";

interface OtpInputSectionProps {
  digits: string[];
  onChangeDigits: (next: string[]) => void;
  label: string;
  demoNote: string;
  error?: string | null;
  resendSeconds: number;
  resendCountdownPrefix: string;
  resendButtonLabel: string;
  onResend: () => void;
}

export function OtpInputSection({
  digits,
  onChangeDigits,
  label,
  demoNote,
  error,
  resendSeconds,
  resendCountdownPrefix,
  resendButtonLabel,
  onResend,
}: OtpInputSectionProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  function updateAt(index: number, rawValue: string) {
    const cleaned = rawValue.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...digits];
      next[index] = "";
      onChangeDigits(next);
      return;
    }

    // Handle multi-digit typing/autofill cleanly
    const chars = cleaned.split("");
    const next = [...digits];
    let cursor = index;
    for (const ch of chars) {
      if (cursor >= 6) break;
      next[cursor] = ch;
      cursor += 1;
    }
    onChangeDigits(next);

    const nextFocus = Math.min(cursor, 5);
    inputRefs.current[nextFocus]?.focus();
  }

  function handleKeyDown(
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (e.key === "Backspace") {
      if (digits[index]) {
        const next = [...digits];
        next[index] = "";
        onChangeDigits(next);
      } else if (index > 0) {
        const next = [...digits];
        next[index - 1] = "";
        onChangeDigits(next);
        inputRefs.current[index - 1]?.focus();
      }
      e.preventDefault();
      return;
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
      e.preventDefault();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
      e.preventDefault();
    }
  }

  function handlePaste(
    index: number,
    e: React.ClipboardEvent<HTMLInputElement>
  ) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    e.preventDefault();

    const next = [...digits];
    let cursor = index;
    for (const ch of pasted.slice(0, 6)) {
      if (cursor >= 6) break;
      next[cursor] = ch;
      cursor += 1;
    }
    onChangeDigits(next);
    inputRefs.current[Math.min(cursor, 5)]?.focus();
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-sm font-semibold text-[#0F172A]">
          {label}
        </label>
        {resendSeconds > 0 ? (
          <span className="text-xs font-medium text-[#64748B] tabular-nums">
            {resendCountdownPrefix} {resendSeconds}s
          </span>
        ) : (
          <button
            type="button"
            onClick={onResend}
            className="text-xs font-semibold text-[#00635D] hover:underline focus:outline-none focus:ring-2 focus:ring-[#00635D] rounded"
          >
            {resendButtonLabel}
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 sm:gap-3">
        {[0, 1, 2, 3, 4, 5].map((idx) => (
          <input
            key={idx}
            ref={(el) => {
              inputRefs.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={idx === 0 ? "one-time-code" : "off"}
            maxLength={1}
            aria-label={`${label} ${idx + 1}`}
            value={digits[idx] ?? ""}
            onChange={(e) => updateAt(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            onPaste={(e) => handlePaste(idx, e)}
            className={`w-12 h-14 rounded-xl border text-center font-mono text-lg font-bold text-[#0F172A] bg-white transition focus:outline-none focus:ring-2 focus:ring-[#00635D] focus:border-[#00635D] ${
              error ? "border-[#E5484D]" : "border-slate-300"
            }`}
          />
        ))}
      </div>

      <p className="text-xs text-[#64748B] leading-relaxed">{demoNote}</p>

      {error && (
        <p className="text-xs font-medium text-[#E5484D] leading-relaxed">
          {error}
        </p>
      )}
    </div>
  );
}
