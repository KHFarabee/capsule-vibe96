"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Camera } from "lucide-react";
import type { PhotoItem } from "@/lib/types";
import type { CapsuleTheme } from "@/lib/themes";
import { playPaperSlide } from "@/lib/audio";

export function PolaroidStack({
  photos,
  theme,
}: {
  photos: PhotoItem[];
  theme: CapsuleTheme;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const swipeStartX = useRef<number | null>(null);

  if (!photos || photos.length === 0) return null;

  function cycleNext() {
    playPaperSlide();
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(8);
    }
    setActiveIdx((prev) => (prev + 1) % photos.length);
  }

  function cyclePrev() {
    playPaperSlide();
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(8);
    }
    setActiveIdx((prev) => (prev - 1 + photos.length) % photos.length);
  }

  function handlePointerDown(e: React.PointerEvent) {
    swipeStartX.current = e.clientX;
  }

  function handlePointerUp(e: React.PointerEvent) {
    if (swipeStartX.current === null || photos.length <= 1) return;
    const dx = e.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(dx) > 42) {
      if (dx < 0) cycleNext();
      else cyclePrev();
    }
  }

  const rotations = [-3, 2.4, -1.8, 3.2];

  return (
    <div className="my-6">
      <div className="mb-3 flex items-center justify-between px-1">
        <div
          className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em]"
          style={{ color: theme.accent }}
        >
          <Camera className="h-3.5 w-3.5" />
          <span>Memory Stack</span>
        </div>
        {photos.length > 1 && (
          <span
            className="text-[11px] font-medium"
            style={{ color: theme.cardMuted }}
          >
            {activeIdx + 1} / {photos.length} · Swipe or tap
          </span>
        )}
      </div>

      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="relative mx-auto flex h-[304px] max-w-[300px] items-center justify-center touch-pan-y"
      >
        {photos.map((photo, idx) => {
          const offset = (idx - activeIdx + photos.length) % photos.length;
          const isTop = offset === 0;
          const rot = isTop ? 0 : rotations[idx % rotations.length];
          const translateY = offset * 6;
          const translateX = offset === 1 ? 10 : offset === 2 ? -10 : 0;
          const scale = Math.max(0.88, 1 - offset * 0.045);

          return (
            <button
              key={`${photo.url.slice(0, 32)}-${idx}`}
              type="button"
              onClick={photos.length > 1 ? cycleNext : undefined}
              style={{
                zIndex: photos.length - offset,
                transform: `translate(${translateX}px, ${translateY}px) rotate(${rot}deg) scale(${scale})`,
                opacity: offset > 2 ? 0 : 1 - offset * 0.14,
              }}
              className="absolute inset-x-0 mx-auto w-[258px] rounded-md bg-[#FCFBF7] p-3 pb-5 text-left shadow-[0_14px_34px_rgba(0,0,0,0.28)] transition-all duration-500 ease-out hover:scale-[1.015] focus:outline-none"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-stone-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt={photo.caption || "Memory"}
                  draggable={false}
                  className="h-full w-full object-cover select-none"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-white/10" />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-2 px-0.5">
                <p className="font-hand text-lg leading-tight text-stone-800">
                  {photo.caption || "A moment worth keeping"}
                </p>
                {photo.date && (
                  <span className="shrink-0 font-mono text-[10px] uppercase text-stone-400">
                    {photo.date}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {photos.length > 1 && (
        <div className="mt-2 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={cyclePrev}
            aria-label="Previous memory"
            className="flex h-8 w-8 items-center justify-center rounded-full border transition hover:scale-105"
            style={{
              borderColor: theme.cardBorder,
              color: theme.cardText,
            }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex gap-1.5">
            {photos.map((_, idx) => (
              <span
                key={idx}
                className="h-1.5 rounded-full transition-all"
                style={{
                  width: idx === activeIdx ? "18px" : "6px",
                  backgroundColor:
                    idx === activeIdx ? theme.accent : theme.cardBorder,
                }}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={cycleNext}
            aria-label="Next memory"
            className="flex h-8 w-8 items-center justify-center rounded-full border transition hover:scale-105"
            style={{
              borderColor: theme.cardBorder,
              color: theme.cardText,
            }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
