"use client";

/**
 * SignaturePad - draw-a-signature canvas (mouse, touch, stylus). Returns a PNG data URL.
 *
 * Props
 *   value?     string | null  current data URL (null/"" clears the canvas; used to restore after remount)
 *   onChange   (dataUrl: string | null) => void   called when a stroke ends (data URL) or on Clear (null)
 *   disabled?  bool           view only
 *   hasError?  bool           red outline
 *
 * The export is a small 600x180 PNG (a few KB), far below the 300 KB the server accepts.
 */

import { useCallback, useEffect, useRef } from "react";
import { Eraser } from "lucide-react";
import { useT } from "@/lib/i18n/useT";

const W = 600;
const H = 180;

export default function SignaturePad({ value, onChange, disabled = false, hasError = false }) {
  const t = useT("patient");
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const last = useRef(null);
  const dirty = useRef(false);

  const prepare = useCallback(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return null;
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#111827";
    return ctx;
  }, []);

  // Restore / clear when the controlled value changes from outside.
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = prepare();
    if (!canvas || !ctx) return;
    if (dirty.current && value) return; // our own stroke - already on the canvas
    ctx.clearRect(0, 0, W, H);
    if (value) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, W, H);
      img.src = value;
    } else {
      dirty.current = false;
    }
  }, [value, prepare]);

  const point = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  };

  const start = (e) => {
    if (disabled) return;
    const ctx = prepare();
    if (!ctx) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drawing.current = true;
    last.current = point(e);
    // a tap leaves a dot
    ctx.beginPath();
    ctx.arc(last.current.x, last.current.y, 1.2, 0, Math.PI * 2);
    ctx.fillStyle = "#111827";
    ctx.fill();
    dirty.current = true;
  };

  const move = (e) => {
    if (!drawing.current || disabled) return;
    const ctx = prepare();
    const p = point(e);
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
  };

  const end = () => {
    if (!drawing.current) return;
    drawing.current = false;
    onChange?.(canvasRef.current.toDataURL("image/png"));
  };

  const clear = () => {
    const ctx = prepare();
    ctx?.clearRect(0, 0, W, H);
    dirty.current = false;
    onChange?.(null);
  };

  return (
    <div className="flex flex-col gap-2">
      <div
        className={`relative overflow-hidden rounded-lg border-2 border-dashed bg-white ${
          hasError ? "border-red-400" : "border-gray-300"
        } ${disabled ? "opacity-60" : ""}`}
      >
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          dir="ltr"
          aria-label={t("registration.consent.signature.pad")}
          className="block h-36 w-full touch-none cursor-crosshair"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onPointerLeave={end}
        />
        {!value && !dirty.current && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-gray-400">
            {t("registration.consent.signature.placeholder")}
          </span>
        )}
        <div className="pointer-events-none absolute inset-x-6 bottom-6 border-b border-gray-300" />
      </div>
      {!disabled && (
        <button
          type="button"
          onClick={clear}
          className="inline-flex w-fit items-center gap-1.5 rounded border border-gray-300 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
        >
          <Eraser size={14} />
          {t("registration.consent.signature.clear")}
        </button>
      )}
    </div>
  );
}
