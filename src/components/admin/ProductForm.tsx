"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ImagePlus, Star, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { saveProduct } from "@/lib/admin/actions";
import { compressImageToWebP } from "@/lib/admin/image-compress";
import { SIZES, type Product } from "@/types";

const BUCKET = "product-images";
const MAX_IMAGES = 6;
const MAX_VIDEO_MB = 50;
const CATEGORIES = ["Clubes", "Selecciones", "Ropa deportiva"];

const inputCls = "w-full rounded-lg border border-white/15 bg-zinc-900 px-3 py-2 text-sm outline-none focus:border-lime-400";
const labelCls = "mb-1 block text-xs font-semibold uppercase tracking-wider text-zinc-400";

async function uploadFile(file: File) {
  const supabase = createClient();
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "webp";
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { cacheControl: "31536000", contentType: file.type });
  if (error) throw new Error(error.message);
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

type Props = {
  product?: Product;
  cost?: number;
  suggestions: { regions: string[]; countries: string[]; teams: string[] };
};

export default function ProductForm({ product, cost = 0, suggestions }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(String(product?.price ?? ""));
  const [costPrice, setCostPrice] = useState(String(cost || ""));
  const [category, setCategory] = useState(product?.category ?? "Clubes");
  const [region, setRegion] = useState(product?.region ?? "");
  const [country, setCountry] = useState(product?.country ?? "");
  const [team, setTeam] = useState(product?.team ?? "");
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [active, setActive] = useState(product?.active ?? true);
  const [stock, setStock] = useState<Record<string, string>>(
    Object.fromEntries(SIZES.map((s) => [s, String(product?.stock?.[s] ?? 0)]))
  );
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [video, setVideo] = useState<string | null>(product?.video ?? null);

  const numPrice = Number(price) || 0;
  const numCost = Number(costPrice) || 0;
  const profit = numPrice - numCost;
  const margin = numPrice > 0 ? Math.round((profit / numPrice) * 100) : 0;

  async function processImageFiles(rawFiles: File[]) {
    const valid = rawFiles.filter((f) => f.type.startsWith("image/")).slice(0, MAX_IMAGES - images.length);
    if (!valid.length) return;
    setUploading(true);
    setError(null);
    try {
      const urls: string[] = [];
      for (const f of valid) {
        const optimized = await compressImageToWebP(f);
        urls.push(await uploadFile(optimized));
      }
      setImages((prev) => [...prev, ...urls].slice(0, MAX_IMAGES));
    } catch (err) {
      setError(`Error subiendo foto: ${(err as Error).message}`);
    }
    setUploading(false);
  }

  async function handleVideo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
      setError(`El video supera los ${MAX_VIDEO_MB} MB.`);
      return;
    }
    setUploading(true);
    setError(null);
    try {
      setVideo(await uploadFile(file));
    } catch (err) {
      setError(`Error subiendo video: ${(err as Error).message}`);
    }
    setUploading(false);
  }

  function moveImage(from: number, to: number) {
    if (to < 0 || to >= images.length) return;
    const copy = [...images];
    const [item] = copy.splice(from, 1);
    copy.splice(to, 0, item);
    setImages(copy);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await saveProduct(
        {
          name,
          description,
          price: numPrice,
          cost: numCost,
          category,
          region,
          country,
          team,
          featured,
          active,
          stock: Object.fromEntries(SIZES.map((s) => [s, Number(stock[s]) || 0])),
          images,
          video,
        },
        product?.id
      );
      if (res.error) return setError(res.error);
      router.push("/admin/productos");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
      <section className="space-y-4 rounded-2xl border border-white/10 bg-zinc-900/70 p-6">
        <h2 className="font-bold text-lime-400">1. Información y precios</h2>
        <div>
          <label className={labelCls}>Nombre de la prenda *</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="Ej: Camiseta Argentina Titular 2026" />
        </div>
        <div>
          <label className={labelCls}>Descripción</label>
          <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} placeholder="Tela respirable, escudo bordado, versión jugador/hincha..." />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Precio de venta ($) *</label>
            <input required type="number" min={0} step={1} value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Tu costo ($)</label>
            <input type="number" min={0} step={1} value={costPrice} onChange={(e) => setCostPrice(e.target.value)} className={inputCls} />
          </div>
          <div className="flex flex-col justify-center rounded-lg border border-white/10 bg-zinc-950 px-3 py-2">
            <span className="text-[11px] uppercase text-zinc-400">Ganancia estimada</span>
            <span className={`text-sm font-bold ${profit >= 0 ? "text-lime-400" : "text-red-400"}`}>
              ${profit.toLocaleString("es-AR")} ({margin}%)
            </span>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/10 bg-zinc-900/70 p-6">
        <h2 className="font-bold text-lime-400">2. Categoría y equipo</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Categoría</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Equipo / Marca</label>
            <input list="teams" value={team} onChange={(e) => setTeam(e.target.value)} className={inputCls} placeholder="Ej: Boca Juniors, Real Madrid, Nike" />
          </div>
          <div>
            <label className={labelCls}>Liga / Región</label>
            <input list="regions" value={region} onChange={(e) => setRegion(e.target.value)} className={inputCls} placeholder="Ej: Liga Argentina, Europa" />
          </div>
          <div>
            <label className={labelCls}>País</label>
            <input list="countries" value={country} onChange={(e) => setCountry(e.target.value)} className={inputCls} placeholder="Ej: Argentina, España" />
          </div>
        </div>
        <datalist id="regions">{suggestions.regions.map((v) => <option key={v} value={v} />)}</datalist>
        <datalist id="countries">{suggestions.countries.map((v) => <option key={v} value={v} />)}</datalist>
        <datalist id="teams">{suggestions.teams.map((v) => <option key={v} value={v} />)}</datalist>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/10 bg-zinc-900/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-lime-400">3. Stock inicial por talle</h2>
          <button
            type="button"
            onClick={() => setStock((prev) => Object.fromEntries(SIZES.map((s) => [s, String((Number(prev[s]) || 0) + 1)])))}
            className="rounded-full border border-lime-400/40 px-3 py-1 text-xs font-semibold text-lime-400 hover:bg-lime-400/10"
          >
            +1 en todos los talles
          </button>
        </div>
        <div className="grid grid-cols-5 gap-3">
          {SIZES.map((s) => (
            <div key={s}>
              <label className={`${labelCls} text-center`}>{s}</label>
              <input
                type="number"
                min={0}
                step={1}
                value={stock[s]}
                onChange={(e) => setStock((prev) => ({ ...prev, [s]: e.target.value }))}
                className={`${inputCls} text-center font-bold`}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/10 bg-zinc-900/70 p-6">
        <h2 className="font-bold text-lime-400">4. Fotos ({images.length}/{MAX_IMAGES}) y Video</h2>
        {images.length < MAX_IMAGES && (
          <label
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              processImageFiles(Array.from(e.dataTransfer.files));
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
              dragging ? "border-lime-400 bg-lime-400/10" : "border-white/15 bg-zinc-950/60 hover:border-lime-400/50"
            }`}
          >
            <ImagePlus size={28} className="mb-2 text-lime-400" />
            <span className="text-sm font-semibold">{uploading ? "Optimizando y subiendo fotos…" : "Arrastrá fotos acá o hacé clic para elegir"}</span>
            <span className="mt-1 text-xs text-zinc-400">Se convierten automáticamente a WebP liviano (máx. {MAX_IMAGES} fotos)</span>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={uploading}
              onChange={(e) => { processImageFiles(Array.from(e.target.files ?? [])); e.target.value = ""; }}
              className="hidden"
            />
          </label>
        )}

        {images.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {images.map((url, i) => (
              <div key={url} className="relative h-40 w-32 overflow-hidden rounded-xl border border-white/15 bg-zinc-950">
                <Image src={url} alt="" fill sizes="128px" className="object-cover" />
                {i === 0 && (
                  <span className="absolute left-1.5 top-1.5 rounded bg-lime-400 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-zinc-950">
                    Portada
                  </span>
                )}
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/80 px-1.5 py-1">
                  <button type="button" onClick={() => moveImage(i, i - 1)} disabled={i === 0} className="text-zinc-300 hover:text-lime-400 disabled:opacity-30">
                    <ArrowLeft size={14} />
                  </button>
                  {i !== 0 && (
                    <button type="button" onClick={() => moveImage(i, 0)} title="Poner de portada" className="text-zinc-300 hover:text-lime-400">
                      <Star size={14} />
                    </button>
                  )}
                  <button type="button" onClick={() => moveImage(i, i + 1)} disabled={i === images.length - 1} className="text-zinc-300 hover:text-lime-400 disabled:opacity-30">
                    <ArrowRight size={14} />
                  </button>
                  <button type="button" onClick={() => setImages((p) => p.filter((_, idx) => idx !== i))} className="text-zinc-300 hover:text-red-400">
                    <X size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="pt-2">
          <label className={labelCls}>Video corto (opcional, máx. {MAX_VIDEO_MB} MB)</label>
          {video ? (
            <div className="space-y-2">
              <video src={video} controls className="h-44 rounded-lg" />
              <button type="button" onClick={() => setVideo(null)} className="text-xs text-red-400 hover:underline">Quitar video</button>
            </div>
          ) : (
            <input type="file" accept="video/mp4,video/webm" onChange={handleVideo} disabled={uploading} className="text-xs text-zinc-400 file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-white" />
          )}
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-900/70 p-6">
        <div className="flex flex-wrap gap-6 text-sm">
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="accent-lime-400" />
            Publicado en tienda
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="accent-lime-400" />
            Destacado en portada
          </label>
        </div>

        <button
          disabled={pending || uploading}
          className="rounded-full bg-lime-400 px-8 py-3 text-sm font-extrabold uppercase tracking-wider text-zinc-950 hover:bg-lime-300 disabled:opacity-50"
        >
          {pending ? "Guardando…" : product ? "Guardar cambios" : "Publicar producto"}
        </button>
      </section>

      {error && <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">{error}</p>}
    </form>
  );
}
