"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Crop, Loader2, Move, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";
import type { ImageSpec } from "@frontend/lib/image-specs";
import {
  ensurePersistentSourceUrl,
  resolveCropSource,
  tagCroppedFile,
  type CropViewState,
} from "@frontend/lib/crop-source-cache";
import { cn } from "@frontend/lib/utils";

export interface CropPreset {
  label: string;
  aspect: number; // width / height
  outputWidth: number;
  outputHeight: number;
  defaultAlignTop?: boolean;
  defaultFit?: "cover" | "contain";
}

export const GENERAL_CROP_PRESETS: CropPreset[] = [
  { label: "16:9 Landscape", aspect: 16 / 9, outputWidth: 1280, outputHeight: 720 },
  { label: "16:10 Card", aspect: 16 / 10, outputWidth: 1200, outputHeight: 750 },
  { label: "4:3 Standard", aspect: 4 / 3, outputWidth: 1000, outputHeight: 750 },
  { label: "1:1 Square", aspect: 1, outputWidth: 800, outputHeight: 800 },
  {
    label: "Logo (2.3:1)",
    aspect: 320 / 140,
    outputWidth: 640,
    outputHeight: 280,
    defaultFit: "contain",
  },
];

export function presetFromSpec(
  spec: ImageSpec,
  opts?: { defaultAlignTop?: boolean; defaultFit?: "cover" | "contain" },
): CropPreset {
  const isLogo =
    spec.format.toLowerCase().includes("transparent") ||
    spec.label.toLowerCase().includes("logo");
  return {
    label: spec.label,
    aspect: spec.width / spec.height,
    outputWidth: spec.width,
    outputHeight: spec.height,
    defaultAlignTop: opts?.defaultAlignTop,
    defaultFit: opts?.defaultFit ?? (isLogo ? "contain" : "cover"),
  };
}

function computeCropBounds(
  z: number,
  nat: { w: number; h: number },
  frame: { w: number; h: number },
  mode: "cover" | "contain",
) {
  const baseScale =
    mode === "contain"
      ? Math.min(frame.w / nat.w, frame.h / nat.h)
      : Math.max(frame.w / nat.w, frame.h / nat.h);
  const displayW = nat.w * baseScale * z;
  const displayH = nat.h * baseScale * z;
  const maxX = Math.abs(displayW - frame.w) / 2;
  const maxY = Math.abs(displayH - frame.h) / 2;
  return { baseScale, displayW, displayH, maxX, maxY };
}

export function ImageCropModal({
  open,
  imageSrc,
  fileName,
  preset,
  allowAspectSwitch = false,
  allowUseOriginal = false,
  confirmLabel = "Crop & Apply",
  onClose,
  onUseOriginal,
  onConfirm,
}: {
  open: boolean;
  imageSrc: string | null;
  fileName: string;
  preset: CropPreset;
  allowAspectSwitch?: boolean;
  allowUseOriginal?: boolean;
  confirmLabel?: string;
  onClose: () => void;
  onUseOriginal?: () => void;
  onConfirm: (croppedFile: File) => Promise<void> | void;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const [activePreset, setActivePreset] = useState<CropPreset>(preset);
  const [fitMode, setFitMode] = useState<"cover" | "contain">(preset.defaultFit ?? "cover");
  const [frameSize, setFrameSize] = useState<{ w: number; h: number }>({ w: 360, h: 260 });
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    startX: number;
    startY: number;
    dragZoom: number;
  } | null>(null);

  useEffect(() => {
    setActivePreset(preset);
    setFitMode(preset.defaultFit ?? "cover");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    open,
    preset.label,
    preset.aspect,
    preset.outputWidth,
    preset.outputHeight,
    preset.defaultFit,
    preset.defaultAlignTop,
  ]);

  const resolvedCropSource = resolveCropSource(imageSrc);
  const effectiveImageSrc = resolvedCropSource.src;
  const savedViewRef = useRef<CropViewState | undefined>(resolvedCropSource.initialView);
  savedViewRef.current = resolvedCropSource.initialView;

  // Use same-origin proxy for external S3/CloudFront images so canvas export never hits CORS issues
  const resolvedSrc =
    effectiveImageSrc &&
    (effectiveImageSrc.startsWith("http://") || effectiveImageSrc.startsWith("https://"))
      ? `/api/admin/about/image-proxy?url=${encodeURIComponent(effectiveImageSrc)}`
      : effectiveImageSrc;

  const clampOffset = useCallback(
    (
      nextX: number,
      nextY: number,
      z: number,
      nat: { w: number; h: number },
      frame: { w: number; h: number },
      mode: "cover" | "contain",
    ) => {
      const { maxX, maxY } = computeCropBounds(z, nat, frame, mode);
      return {
        x: Math.min(maxX, Math.max(-maxX, nextX)),
        y: Math.min(maxY, Math.max(-maxY, nextY)),
      };
    },
    [],
  );

  const updateFrameSize = useCallback(() => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      setFrameSize({ w: rect.width, h: rect.height });
    }
  }, []);

  const initFromImage = useCallback(
    (img: HTMLImageElement, modeOverride?: "cover" | "contain") => {
      const nat = { w: img.naturalWidth, h: img.naturalHeight };
      if (!nat.w || !nat.h) return;
      setNaturalSize(nat);
      setLoadError(null);

      const el = frameRef.current;
      const rect = el?.getBoundingClientRect();
      const frame =
        rect && rect.width > 0 && rect.height > 0
          ? { w: rect.width, h: rect.height }
          : { w: 360, h: 260 };
      setFrameSize(frame);

      const restored = !modeOverride ? savedViewRef.current : undefined;
      if (restored) {
        setFitMode(restored.fitMode);
        setZoom(restored.zoom);
        setOffset(
          clampOffset(
            restored.offset.x,
            restored.offset.y,
            restored.zoom,
            nat,
            frame,
            restored.fitMode,
          ),
        );
        return;
      }

      const mode = modeOverride ?? activePreset.defaultFit ?? "cover";
      setFitMode(mode);
      const { maxY } = computeCropBounds(1, nat, frame, mode);
      setZoom(1);
      setOffset({
        x: 0,
        y: mode === "cover" && activePreset.defaultAlignTop ? maxY : 0,
      });
    },
    [activePreset.defaultAlignTop, activePreset.defaultFit, clampOffset],
  );

  useEffect(() => {
    if (!open) return;
    setNaturalSize(null);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setLoadError(null);
    setExporting(false);

    const raf = requestAnimationFrame(() => {
      updateFrameSize();
      const img = imgRef.current;
      if (img && img.complete && img.naturalWidth > 0) {
        initFromImage(img);
      }
    });
    window.addEventListener("resize", updateFrameSize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", updateFrameSize);
    };
  }, [open, resolvedSrc, updateFrameSize, initFromImage]);

  const handleSelectAspectPreset = (nextPreset: CropPreset) => {
    setActivePreset(nextPreset);
    const nextMode = nextPreset.defaultFit ?? "cover";
    setFitMode(nextMode);
    setZoom(1);
    requestAnimationFrame(() => {
      const el = frameRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nextFrame = { w: rect.width, h: rect.height };
      setFrameSize(nextFrame);
      if (naturalSize) {
        const { maxY } = computeCropBounds(1, naturalSize, nextFrame, nextMode);
        setOffset({
          x: 0,
          y: nextMode === "cover" && nextPreset.defaultAlignTop ? maxY : 0,
        });
      }
    });
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !exporting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, exporting, onClose]);

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    initFromImage(e.currentTarget);
  };

  const minZoom = fitMode === "contain" ? 0.5 : 1;

  const handleFitModeChange = (nextMode: "cover" | "contain") => {
    setFitMode(nextMode);
    setZoom(1);
    if (naturalSize) {
      const { maxY } = computeCropBounds(1, naturalSize, frameSize, nextMode);
      setOffset({
        x: 0,
        y: nextMode === "cover" && activePreset.defaultAlignTop ? maxY : 0,
      });
    } else {
      setOffset({ x: 0, y: 0 });
    }
  };

  const handleZoomChange = (nextZoom: number) => {
    const clampedZoom = Math.min(4, Math.max(minZoom, Number(nextZoom.toFixed(2))));
    setZoom(clampedZoom);
    if (naturalSize) {
      setOffset((prev) => clampOffset(prev.x, prev.y, clampedZoom, naturalSize, frameSize, fitMode));
    }
  };

  const handleReset = () => {
    setZoom(1);
    if (naturalSize) {
      const { maxY } = computeCropBounds(1, naturalSize, frameSize, fitMode);
      setOffset({
        x: 0,
        y: fitMode === "cover" && activePreset.defaultAlignTop ? maxY : 0,
      });
    } else {
      setOffset({ x: 0, y: 0 });
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!naturalSize || exporting) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: offset.x,
      startY: offset.y,
      dragZoom: zoom,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current || !naturalSize) return;
    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;
    setOffset(
      clampOffset(
        dragStartRef.current.startX + dx,
        dragStartRef.current.startY + dy,
        dragStartRef.current.dragZoom,
        naturalSize,
        frameSize,
        fitMode,
      ),
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!naturalSize || exporting) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.12 : -0.12;
    handleZoomChange(zoom + delta);
  };

  const handleCropAndUpload = async () => {
    const img = imgRef.current;
    if (!img || !naturalSize) return;

    setExporting(true);
    setLoadError(null);
    try {
      const { displayW, displayH } = computeCropBounds(zoom, naturalSize, frameSize, fitMode);
      const imgLeft = (frameSize.w - displayW) / 2 + offset.x;
      const imgTop = (frameSize.h - displayH) / 2 + offset.y;

      const outScaleX = activePreset.outputWidth / frameSize.w;
      const outScaleY = activePreset.outputHeight / frameSize.h;

      const dx = imgLeft * outScaleX;
      const dy = imgTop * outScaleY;
      const dw = displayW * outScaleX;
      const dh = displayH * outScaleY;

      const canvas = document.createElement("canvas");
      canvas.width = activePreset.outputWidth;
      canvas.height = activePreset.outputHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable");

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, naturalSize.w, naturalSize.h, dx, dy, dw, dh);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", 0.92),
      );
      if (!blob) throw new Error("Failed to export cropped WebP image");

      const baseName = fileName
        .replace(/\.[^.]+$/, "")
        .replace(/[^a-zA-Z0-9._-]/g, "_")
        .slice(0, 60);
      const croppedFile = new File([blob], `${baseName || "image"}-cropped.webp`, {
        type: "image/webp",
      });

      if (effectiveImageSrc) {
        const persistentOriginalSrc = await ensurePersistentSourceUrl(effectiveImageSrc);
        tagCroppedFile(croppedFile, {
          originalSrc: persistentOriginalSrc,
          viewState: { zoom, offset, fitMode },
        });
      }

      await onConfirm(croppedFile);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Could not crop this image");
    } finally {
      setExporting(false);
    }
  };

  if (!open || !resolvedSrc) return null;

  const computed = naturalSize ? computeCropBounds(zoom, naturalSize, frameSize, fitMode) : null;
  const maxFrameWidth = activePreset.aspect >= 1.5 ? 520 : activePreset.aspect <= 1.05 ? 320 : 380;

  return (
    <div
      onClick={() => {
        if (!exporting) onClose();
      }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#314170] bg-[#0b1129] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1e2949] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#22d3ee]/15 text-[#22d3ee]">
              <Crop className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                Select Image Area — {activePreset.label}
              </h3>
              <p className="text-[11px] text-[#94a3b8]">
                Drag to move &amp; zoom to frame the visible portion ({activePreset.outputWidth} ×{" "}
                {activePreset.outputHeight}px WebP).
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={exporting}
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#060a1b] text-[#94a3b8] hover:text-white disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Optional Aspect Switcher (e.g. Media Library general uploads) */}
        {allowAspectSwitch && (
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[#1e2949] bg-[#070c22] px-5 py-2.5">
            <span className="mr-1 text-[11px] text-[#94a3b8]">Aspect:</span>
            {GENERAL_CROP_PRESETS.map((p) => {
              const selected = p.label === activePreset.label;
              return (
                <button
                  key={p.label}
                  type="button"
                  disabled={exporting}
                  onClick={() => handleSelectAspectPreset(p)}
                  className={cn(
                    "cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition",
                    selected
                      ? "border-[#22d3ee] bg-[#22d3ee]/15 text-[#22d3ee]"
                      : "border-[#1e2949] bg-[#0b1129] text-[#94a3b8] hover:text-white",
                  )}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Crop Viewport */}
        <div className="flex flex-1 flex-col items-center overflow-y-auto bg-[#060a1b] px-5 py-6">
          <div
            ref={frameRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            style={{
              width: "100%",
              maxWidth: `${maxFrameWidth}px`,
              aspectRatio: String(activePreset.aspect),
            }}
            className={cn(
              "relative select-none overflow-hidden rounded-2xl border-2 border-[#22d3ee] shadow-[0_0_0_1px_rgba(34,211,238,0.25),0_16px_44px_rgba(0,0,0,0.6)] touch-none",
              fitMode === "contain" ? "bg-white" : "bg-[#0b1129]",
              dragging ? "cursor-grabbing" : "cursor-grab",
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={imgRef}
              src={resolvedSrc}
              alt="Crop preview"
              draggable={false}
              onLoad={handleImageLoad}
              onError={() => setLoadError("Could not load this image for cropping.")}
              style={
                computed
                  ? {
                      width: `${computed.displayW}px`,
                      height: `${computed.displayH}px`,
                      transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                    }
                  : { opacity: 0 }
              }
              className="pointer-events-none absolute left-1/2 top-1/2 max-w-none select-none"
            />

            {!naturalSize && !loadError && (
              <div className="absolute inset-0 flex items-center justify-center gap-2 text-xs text-[#94a3b8]">
                <Loader2 className="h-4 w-4 animate-spin text-[#22d3ee]" />
                Loading image...
              </div>
            )}

            {/* Rule-of-thirds framing grid */}
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute inset-y-0 left-1/3 w-px bg-white/20" />
              <div className="absolute inset-y-0 left-2/3 w-px bg-white/20" />
              <div className="absolute inset-x-0 top-1/3 h-px bg-white/20" />
              <div className="absolute inset-x-0 top-2/3 h-px bg-white/20" />
            </div>

            {/* Subtle helper pill */}
            <div className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#060a1b]/75 px-2.5 py-1 text-[10px] font-medium text-[#cbd5e1] backdrop-blur">
              <span className="inline-flex items-center gap-1">
                <Move className="h-3 w-3 text-[#22d3ee]" />
                {computed && computed.maxX < 2 && computed.maxY < 2
                  ? "Zoom in to reposition"
                  : "Drag to reposition"}
              </span>
            </div>
          </div>

          {loadError && (
            <p className="mt-3 rounded-lg border border-[#f43f5e]/40 bg-[#f43f5e]/10 px-3 py-1.5 text-xs text-[#fda4af]">
              {loadError}
            </p>
          )}

          {/* Fit/Fill & Zoom Controls */}
          <div className="mt-5 flex w-full max-w-lg flex-wrap items-center justify-center gap-3">
            <div className="inline-flex rounded-lg border border-[#1e2949] bg-[#0b1129] p-0.5">
              <button
                type="button"
                disabled={!naturalSize || exporting}
                onClick={() => handleFitModeChange("contain")}
                className={cn(
                  "cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium transition",
                  fitMode === "contain"
                    ? "bg-[#22d3ee]/15 text-[#22d3ee]"
                    : "text-[#94a3b8] hover:text-white",
                )}
              >
                Fit Whole
              </button>
              <button
                type="button"
                disabled={!naturalSize || exporting}
                onClick={() => handleFitModeChange("cover")}
                className={cn(
                  "cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium transition",
                  fitMode === "cover"
                    ? "bg-[#22d3ee]/15 text-[#22d3ee]"
                    : "text-[#94a3b8] hover:text-white",
                )}
              >
                Fill Crop
              </button>
            </div>

            <div className="flex min-w-[220px] flex-1 items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleZoomChange(zoom - 0.15)}
                disabled={zoom <= minZoom || exporting}
                aria-label="Zoom out"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#0b1129] text-[#cbd5e1] hover:border-[#22d3ee] hover:text-white disabled:opacity-40"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <input
                type="range"
                min={minZoom}
                max={4}
                step={0.05}
                value={zoom}
                disabled={!naturalSize || exporting}
                onChange={(e) => handleZoomChange(Number(e.target.value))}
                className="h-1.5 flex-1 cursor-pointer accent-[#22d3ee]"
              />
              <button
                type="button"
                onClick={() => handleZoomChange(zoom + 0.15)}
                disabled={zoom >= 4 || exporting}
                aria-label="Zoom in"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#1e2949] bg-[#0b1129] text-[#cbd5e1] hover:border-[#22d3ee] hover:text-white disabled:opacity-40"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <span className="w-10 text-right font-mono text-[11px] text-[#94a3b8]">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={handleReset}
                disabled={!naturalSize || exporting}
                title="Reset crop"
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#1e2949] bg-[#0b1129] px-2.5 text-[11px] text-[#cbd5e1] hover:border-[#22d3ee] hover:text-white disabled:opacity-40"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1e2949] px-5 py-3.5">
          <div>
            {allowUseOriginal && onUseOriginal && (
              <button
                type="button"
                disabled={exporting}
                onClick={onUseOriginal}
                className="cursor-pointer rounded-xl border border-[#2b3656] bg-[#060a1b] px-3.5 py-2 text-xs font-medium text-[#cbd5e1] hover:border-[#22d3ee] hover:text-white disabled:opacity-50"
              >
                Use Original (Skip Crop)
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={exporting}
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-[#1e2949] bg-[#060a1b] px-4 py-2 text-xs font-medium text-[#cbd5e1] hover:text-white disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!naturalSize || exporting}
              onClick={handleCropAndUpload}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#ff35bf] to-[#562aff] px-4 py-2 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
            >
              {exporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
              {exporting ? "Uploading..." : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
