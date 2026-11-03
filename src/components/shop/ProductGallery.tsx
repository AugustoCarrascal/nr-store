"use client";

import { useState } from "react";
import Image from "next/image";
import { Play, Shirt } from "lucide-react";

type Media = { type: "image" | "video"; src: string };

export default function ProductGallery({
  images,
  video,
  name,
}: {
  images: string[];
  video: string | null;
  name: string;
}) {
  const media: Media[] = [
    ...images.map((src) => ({ type: "image" as const, src })),
    ...(video ? [{ type: "video" as const, src: video }] : []),
  ];
  const [index, setIndex] = useState(0);

  if (media.length === 0) {
    return (
      <div className="flex aspect-[4/5] items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-zinc-800 to-zinc-950">
        <Shirt size={160} strokeWidth={0.75} className="text-zinc-600" />
      </div>
    );
  }

  const current = media[index];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-zinc-900">
        {current.type === "image" ? (
          <Image key={current.src} src={current.src} alt={name} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        ) : (
          <video key={current.src} src={current.src} controls autoPlay muted loop playsInline className="h-full w-full object-cover" />
        )}
      </div>

      {media.length > 1 && (
        <div className="flex gap-3">
          {media.map((m, i) => (
            <button
              key={m.src}
              onClick={() => setIndex(i)}
              aria-label={m.type === "video" ? "Ver video" : `Ver foto ${i + 1}`}
              className={`relative h-20 w-16 overflow-hidden rounded-lg border transition ${
                i === index ? "border-lime-400" : "border-white/10 hover:border-white/40"
              }`}
            >
              {m.type === "image" ? (
                <Image src={m.src} alt="" fill sizes="64px" className="object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-zinc-800">
                  <Play size={20} />
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
