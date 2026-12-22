"use client";

import { useState, useEffect, useCallback, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";

interface ProductGalleryProps {
  images: string[];
  video?: string | null;
  name: string;
}

type ZoomState = {
  active: boolean;
  x: number;
  y: number;
};

const INITIAL_ZOOM: ZoomState = { active: false, x: 50, y: 50 };

export default function ProductGallery({ images, video, name }: ProductGalleryProps) {
  const safeImages = images?.length ? images : ["/placeholder.png"];
  const [index, setIndex] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [mainZoom, setMainZoom] = useState<ZoomState>(INITIAL_ZOOM);
  const [modalZoom, setModalZoom] = useState<ZoomState>(INITIAL_ZOOM);

  const resetZooms = useCallback(() => {
    setMainZoom(INITIAL_ZOOM);
    setModalZoom(INITIAL_ZOOM);
  }, []);

  const prev = useCallback(() => {
    setShowVideo(false);
    resetZooms();
    setIndex((i) => (i === 0 ? safeImages.length - 1 : i - 1));
  }, [safeImages.length, resetZooms]);

  const next = useCallback(() => {
    setShowVideo(false);
    resetZooms();
    setIndex((i) => (i === safeImages.length - 1 ? 0 : i + 1));
  }, [safeImages.length, resetZooms]);

  useEffect(() => {
    if (!isOpen) {
      setModalZoom(INITIAL_ZOOM);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, prev, next]);

  function handleZoomMove(
    e: PointerEvent<HTMLElement>,
    setter: (value: ZoomState) => void
  ) {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setter({ active: true, x, y });
  }

  function handleZoomLeave(setter: (value: ZoomState) => void) {
    setter(INITIAL_ZOOM);
  }

  return (
    <>
      <div className="space-y-3">
        <div
          onPointerMove={(e) => {
            if (!showVideo) handleZoomMove(e, setMainZoom);
          }}
          onPointerLeave={() => handleZoomLeave(setMainZoom)}
          className="group relative aspect-square max-h-[480px] w-full overflow-hidden rounded-2xl border border-white/10 bg-zinc-900"
        >
          {showVideo && video ? (
            <video
              src={video}
              controls
              autoPlay
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            <img
              src={safeImages[index]}
              alt={`${name} - ${index + 1}`}
              onClick={() => setIsOpen(true)}
              style={{
                transformOrigin: `${mainZoom.x}% ${mainZoom.y}%`,
                transform: mainZoom.active ? "scale(2.15)" : "scale(1)",
              }}
              className="h-full w-full cursor-zoom-in object-cover object-center transition-transform duration-150 ease-out will-change-transform"
            />
          )}

          {!showVideo && (
            <button
              type="button"
              onClick={() => {
                setMainZoom(INITIAL_ZOOM);
                setIsOpen(true);
              }}
              aria-label="Ver imagen en pantalla completa"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-zinc-950/75 text-zinc-100 backdrop-blur-sm transition hover:border-lime-400 hover:text-lime-400"
            >
              <Maximize2 size={16} />
            </button>
          )}

          {safeImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="Imagen anterior"
                className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-zinc-950/75 text-zinc-100 backdrop-blur-sm transition hover:border-lime-400 hover:text-lime-400"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Siguiente imagen"
                className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-zinc-950/75 text-zinc-100 backdrop-blur-sm transition hover:border-lime-400 hover:text-lime-400"
              >
                <ChevronRight size={20} />
              </button>

              <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-zinc-950/60 px-2.5 py-1 backdrop-blur-sm">
                {safeImages.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setShowVideo(false);
                      resetZooms();
                      setIndex(i);
                    }}
                    aria-label={`Ir a imagen ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      !showVideo && i === index ? "w-4 bg-lime-400" : "w-1.5 bg-white/50 hover:bg-white/80"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {(safeImages.length > 1 || video) && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {safeImages.map((src, i) => (
              <button
                key={src + i}
                type="button"
                onClick={() => {
                  setShowVideo(false);
                  resetZooms();
                  setIndex(i);
                }}
                className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border transition ${
                  !showVideo && i === index
                    ? "border-lime-400 ring-1 ring-lime-400/50"
                    : "border-white/10 opacity-70 hover:opacity-100"
                }`}
              >
                <img src={src} alt={`${name} miniatura ${i + 1}`} className="h-full w-full object-cover" />
              </button>
            ))}
            {video && (
              <button
                type="button"
                onClick={() => {
                  resetZooms();
                  setShowVideo(true);
                }}
                className={`flex h-16 shrink-0 items-center justify-center rounded-lg border px-3 text-xs font-semibold transition ${
                  showVideo
                    ? "border-lime-400 bg-lime-400/10 text-lime-300"
                    : "border-white/10 bg-zinc-900 text-zinc-300 hover:border-white/25"
                }`}
              >
                Video
              </button>
            )}
          </div>
        )}
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Cerrar vista ampliada"
            className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-zinc-900/90 text-white transition hover:border-lime-400 hover:text-lime-400"
          >
            <X size={20} />
          </button>

          {safeImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  prev();
                }}
                aria-label="Imagen anterior"
                className="absolute left-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-zinc-900/90 text-white transition hover:border-lime-400 hover:text-lime-400"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  next();
                }}
                aria-label="Siguiente imagen"
                className="absolute right-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-zinc-900/90 text-white transition hover:border-lime-400 hover:text-lime-400"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            onPointerMove={(e) => handleZoomMove(e, setModalZoom)}
            onPointerLeave={() => handleZoomLeave(setModalZoom)}
            className="relative max-h-[90vh] max-w-[92vw] overflow-hidden rounded-xl"
          >
            <img
              src={safeImages[index]}
              alt={`${name} ampliada`}
              style={{
                transformOrigin: `${modalZoom.x}% ${modalZoom.y}%`,
                transform: modalZoom.active ? "scale(1.85)" : "scale(1)",
              }}
              className="max-h-[90vh] max-w-[92vw] cursor-zoom-in rounded-xl object-contain transition-transform duration-150 ease-out will-change-transform"
            />
          </div>
        </div>
      )}
    </>
  );
}
