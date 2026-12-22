"use client";

import { useState } from "react";
import { Plus, Trash2, Save, Check } from "lucide-react";
import type { AdminHeroSlideRow } from "@/lib/data/hero";

type CatalogImage = {
  url: string;
  productName: string;
};

interface Props {
  initialSlides: AdminHeroSlideRow[];
  catalogImages: CatalogImage[];
}

export default function HeroManager({ initialSlides, catalogImages }: Props) {
  const [slides, setSlides] = useState<AdminHeroSlideRow[]>(initialSlides);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // Qué fotos están usadas en qué slide (para avisar si se repiten)
  const usedByOtherSlides = (currentIdx: number, url: string) =>
    slides.some((s, i) => i !== currentIdx && s.images.includes(url));

  function updateField(idx: number, field: keyof AdminHeroSlideRow, value: any) {
    setSlides((prev) => prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s)));
  }

  function toggleImage(idx: number, url: string) {
    setSlides((prev) =>
      prev.map((s, i) => {
        if (i !== idx) return s;
        if (s.images.includes(url)) {
          return { ...s, images: s.images.filter((img) => img !== url) };
        }
        if (s.images.length >= 3) return s;
        return { ...s, images: [...s.images, url] };
      })
    );
  }

  function addSlide() {
    setSlides((prev) => [
      ...prev,
      {
        id: `new-${Date.now()}`,
        title: "Nuevo slide",
        subtitle: "Descripción del slide...",
        cta: "Ver productos",
        href: "/productos",
        images: [],
        active: true,
        sortOrder: prev.length,
      },
    ]);
  }

  function removeSlide(idx: number) {
    setSlides((prev) => prev.filter((_, i) => i !== idx));
  }

  async function saveAll() {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/hero", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slides }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo guardar");
      setMsg("Cambios guardados. Ya se ven en la portada.");
    } catch (e: any) {
      setMsg(`Error: ${e.message}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Banner principal (Hero)</h1>
          <p className="text-sm text-zinc-400">
            Editá el texto y elegí hasta 3 fotos ya publicadas por cada slide.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={addSlide}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:border-white/30"
          >
            <Plus size={16} /> Agregar slide
          </button>
          <button
            type="button"
            onClick={saveAll}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full bg-lime-400 px-5 py-2 text-sm font-bold text-zinc-950 hover:bg-lime-300 disabled:opacity-50"
          >
            <Save size={16} /> {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </div>

      {msg && (
        <div className="rounded-xl border border-lime-400/30 bg-lime-400/10 px-4 py-2.5 text-sm text-lime-300">
          {msg}
        </div>
      )}

      <div className="space-y-6">
        {slides.map((slide, idx) => (
          <div key={slide.id} className="space-y-4 rounded-2xl border border-white/10 bg-zinc-900/70 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white">
                  Slide {idx + 1}
                </span>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
                  <input
                    type="checkbox"
                    checked={slide.active}
                    onChange={(e) => updateField(idx, "active", e.target.checked)}
                    className="accent-lime-400"
                  />
                  Visible
                </label>
              </div>
              <button
                type="button"
                onClick={() => removeSlide(idx)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-red-400 hover:bg-red-500/10"
              >
                <Trash2 size={14} /> Quitar
              </button>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <input
                value={slide.title}
                onChange={(e) => updateField(idx, "title", e.target.value)}
                placeholder="Título (ej. Especial Navidad · NEXO 24)"
                className="rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-lime-400"
              />
              <input
                value={slide.cta}
                onChange={(e) => updateField(idx, "cta", e.target.value)}
                placeholder="Texto del botón (ej. Ver camisetas)"
                className="rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-lime-400"
              />
              <input
                value={slide.subtitle}
                onChange={(e) => updateField(idx, "subtitle", e.target.value)}
                placeholder="Subtítulo"
                className="rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-lime-400 md:col-span-2"
              />
              <input
                value={slide.href}
                onChange={(e) => updateField(idx, "href", e.target.value)}
                placeholder="Enlace (ej. /productos o /#destacados)"
                className="rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-lime-400 md:col-span-2"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-zinc-400">
                Fotos elegidas ({slide.images.length}/3) — hacé clic en las camisetas de tu catálogo:
              </p>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
                {catalogImages.map((img) => {
                  const selected = slide.images.includes(img.url);
                  const repeated = !selected && usedByOtherSlides(idx, img.url);
                  return (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => toggleImage(idx, img.url)}
                      title={`${img.productName}${repeated ? " (ya usada en otro slide)" : ""}`}
                      className={`relative aspect-square overflow-hidden rounded-lg border transition ${
                        selected
                          ? "border-lime-400 ring-2 ring-lime-400/50"
                          : repeated
                          ? "border-amber-500/50 opacity-50 hover:opacity-90"
                          : "border-white/10 opacity-80 hover:opacity-100"
                      }`}
                    >
                      <img src={img.url} alt={img.productName} className="h-full w-full object-cover" />
                      {selected && (
                        <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-lime-400 text-zinc-950">
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
