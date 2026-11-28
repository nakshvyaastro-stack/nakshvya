import React, { useState, useRef, useEffect } from "react";
import { X, ZoomIn, Move, Check } from "lucide-react";

interface AvatarCropModalProps {
  file: File;
  onCancel: () => void;
  onConfirm: (croppedBlob: Blob, fileName: string) => void;
}

export const AvatarCropModal: React.FC<AvatarCropModalProps> = ({
  file,
  onCancel,
  onConfirm,
}) => {
  const [imageUrl, setImageUrl] = useState<string>("");
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({ w: 1, h: 1 });
  const [zoom, setZoom] = useState<number>(1);
  // Offset in preview pixels (-120 to +120)
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const PREVIEW_SIZE = 240;

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const w = img.naturalWidth || 1;
    const h = img.naturalHeight || 1;
    setNaturalSize({ w, h });

    // Default bias slightly upward for portraits so head is centered nicely
    if (h > w) {
      const baseScale = PREVIEW_SIZE / w;
      const renderedH = h * baseScale;
      const extraH = (renderedH - PREVIEW_SIZE) / 2;
      setOffsetY(Math.min(extraH * 0.45, 60));
    } else {
      setOffsetY(0);
    }
    setOffsetX(0);
    setZoom(1);
  };

  // Base scale so the shorter side covers PREVIEW_SIZE
  const baseScale = Math.max(PREVIEW_SIZE / naturalSize.w, PREVIEW_SIZE / naturalSize.h);
  const effectiveScale = baseScale * zoom;
  const displayW = naturalSize.w * effectiveScale;
  const displayH = naturalSize.h * effectiveScale;
  const maxPanX = Math.max(0, (displayW - PREVIEW_SIZE) / 2);
  const maxPanY = Math.max(0, (displayH - PREVIEW_SIZE) / 2);

  const clamp = (val: number, max: number) => Math.max(-max, Math.min(max, val));
  const clampedX = clamp(offsetX, maxPanX);
  const clampedY = clamp(offsetY, maxPanY);

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, ox: clampedX, oy: clampedY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffsetX(clamp(dragStartRef.current.ox + dx, maxPanX));
    setOffsetY(clamp(dragStartRef.current.oy + dy, maxPanY));
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleCropAndSave = () => {
    const img = imgRef.current;
    if (!img) return;

    const OUT_SIZE = 512;
    const canvas = document.createElement("canvas");
    canvas.width = OUT_SIZE;
    canvas.height = OUT_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Map preview coordinates back to natural image coordinates
    const ratio = OUT_SIZE / PREVIEW_SIZE;
    const drawW = displayW * ratio;
    const drawH = displayH * ratio;
    const drawX = (OUT_SIZE - drawW) / 2 + clampedX * ratio;
    const drawY = (OUT_SIZE - drawH) / 2 + clampedY * ratio;

    ctx.fillStyle = "#0e1428";
    ctx.fillRect(0, 0, OUT_SIZE, OUT_SIZE);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          const cleanName = file.name.replace(/\.[^.]+$/, "") + "-cropped.jpg";
          onConfirm(blob, cleanName);
        }
      },
      "image/jpeg",
      0.92
    );
  };

  return (
    <div className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0e1428] border border-indigo-500/40 rounded-3xl p-5 sm:p-6 max-w-sm w-full space-y-4 shadow-2xl text-xs">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white">Adjust &amp; Crop Photo</h3>
            <p className="text-[11px] text-slate-400">
              Drag photo or use sliders so face &amp; head fit inside the circle
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Circular Crop Preview */}
        <div className="flex justify-center py-2">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: PREVIEW_SIZE, height: PREVIEW_SIZE }}
            className="relative rounded-full overflow-hidden border-2 border-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.25)] bg-slate-950 cursor-grab active:cursor-grabbing touch-none select-none"
          >
            {imageUrl && (
              <img
                ref={imgRef}
                src={imageUrl}
                alt="Crop preview"
                onLoad={handleImageLoad}
                draggable={false}
                style={{
                  width: displayW,
                  height: displayH,
                  left: "50%",
                  top: "50%",
                  transform: `translate(calc(-50% + ${clampedX}px), calc(-50% + ${clampedY}px))`,
                }}
                className="absolute max-w-none pointer-events-none"
              />
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1">
              <span className="flex items-center gap-1">
                <ZoomIn size={12} className="text-indigo-400" /> Zoom
              </span>
              <span className="font-mono text-amber-300">{zoom.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer"
            />
          </div>

          {maxPanY > 1 && (
            <div>
              <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1">
                <span className="flex items-center gap-1">
                  <Move size={12} className="text-indigo-400" /> Vertical Position (Up / Down)
                </span>
              </div>
              <input
                type="range"
                min={-Math.round(maxPanY)}
                max={Math.round(maxPanY)}
                step={1}
                value={Math.round(clampedY)}
                onChange={(e) => setOffsetY(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>
          )}

          {maxPanX > 1 && (
            <div>
              <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1">
                <span className="flex items-center gap-1">
                  <Move size={12} className="text-indigo-400" /> Horizontal Position (Left / Right)
                </span>
              </div>
              <input
                type="range"
                min={-Math.round(maxPanX)}
                max={Math.round(maxPanX)}
                step={1}
                value={Math.round(clampedX)}
                onChange={(e) => setOffsetX(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>
          )}
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-white/5 text-slate-400 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleCropAndSave}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
          >
            <Check size={14} />
            <span>Crop &amp; Upload</span>
          </button>
        </div>
      </div>
    </div>
  );
};
