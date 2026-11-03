"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Star, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { saveProduct } from "@/lib/admin/actions";
import { SIZES, type Product } from "@/types";

const BUCKET = "product-images";
const MAX_IMAGES = 4;
const MAX_VIDEO_MB = 50;
const CATEGORIES = ["Clubes", "Selecciones", "Ropa deportiva"];

const inputCls =
  "w-full rounded-lg border border-white/15 bg-zinc-900 px-3 py-2 text-sm outline-none focus:border-lime-400";
const labelCls = "mb-1 block text-xs font-semibold text-zinc-400";
const fileCls =
  "block text-sm text-zinc-400 file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-sm file:text-white hover:file:bg-white/20";

async function uploadFile(file: File) {
  const supabase = createClient();
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
  const path = `${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { cacheControl: "31536000", contentType: file.type });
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

  async function handleImages(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, MAX_IMAGES - images.length);
    e.target.value = "";
    if (files.length === 0) return;

    setUploading(true);
    setError(null);
    try {
      const urls: string[] = [];
      for (const f of files) urls.push(await uploadFile(f));
      setImages((prev) => [...prev, ...urls].slice(0, MAX_IMAGES));
    } catch (err) {
      setError(`No se pudo subir la foto: ${(err as Error).message}`);
    }
    setUploading(false);
  }

  async function handleVideo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
      setError(`El video pesa más de ${MAX_VIDEO_MB} MB. Usá uno más corto o comprimido.`);
      return;
    }

    setUploading(true);
    setError(null);
    try {
      setVideo(await uploadFile(file));
    } catch (err) {
      setError(`No se pudo subir el video: ${(err as Error).message}`);
    }
    setUploading(false);
  }

  function makeMain(index: number) {
    setImages((prev) => [prev[index], ...prev.filter((_, i) => i !== index)]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await saveProduct(
        {
          name,
          description,
          price: Number(price),
          cost: Number(costPrice || 0),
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
      if (res.error) {
        setError(res.error);
        return;
      }
      router.push("/admin/productos");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-8">
      <section className="space-y-4">
        <div>
          <label className={labelCls}>Nombre</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="Real Madrid Titular 2026" />
        </div>
        <div>
          <label className={labelCls}>Descripción</label>
          <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Precio de venta ($)</label>
            <input required type="number" min={0} step={1} value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Costo de compra ($)</label>
            <input type="number" min={0} step={1} value={costPrice} onChange={(e) => setCostPrice(e.target.value)} className={inputCls} />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-bold">Sección en la tienda</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Tipo</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Región</label>
            <input list="regions" value={region} onChange={(e) => setRegion(e.target.value)} className={inputCls} placeholder="Europa" />
          </div>
          <div>
            <label className={labelCls}>País</label>
            <input list="countries" value={country} onChange={(e) => setCountry(e.target.value)} className={inputCls} placeholder="España" />
          </div>
          <div>
            <label className={labelCls}>Equipo</label>
            <input list="teams" value={team} onChange={(e) => setTeam(e.target.value)} className={inputCls} placeholder="Real Madrid" />
          </div>
        </div>
        <datalist id="regions">{suggestions.regions.map((v) => <option key={v} value={v} />)}</datalist>
        <datalist id="countries">{suggestions.countries.map((v) => <option key={v} value={v} />)}</datalist>
        <datalist id="teams">{suggestions.teams.map((v) => <option key={v} value={v} />)}</datalist>
      </section>

      <section className="space-y-3">
        <h2 className="font-bold">Stock por talle</h2>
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
                className={`${inputCls} text-center`}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-bold">
          Fotos ({images.length}/{MAX_IMAGES})
        </h2>
        <div className="flex flex-wrap gap-3">
          {images.map((url, i) => (
            <div key={url} className="relative h-36 w-28 overflow-hidden rounded-lg border border-white/10">
              <Image src={url} alt="" fill sizes="112px" className="object-cover" />
              {i === 0 && (
                <span className="absolute left-1 top-1 rounded bg-lime-400 px-1.5 py-0.5 text-[10px] font-bold text-zinc-950">
                  Principal
                </span>
              )}
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/70 p-1">
                {i !== 0 ? (
                  <button type="button" onClick={() => makeMain(i)} aria-label="Hacer principal" className="text-zinc-300 hover:text-lime-400">
                    <Star size={16} />
                  </button>
                ) : (
                  <span />
                )}
                <button type="button" onClick={() => setImages((p) => p.filter((_, idx) => idx !== i))} aria-label="Quitar" className="text-zinc-300 hover:text-red-400">
                  <X size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
        {images.length < MAX_IMAGES && (
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleImages} disabled={uploading} className={fileCls} />
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-bold">Video (opcional, máx. {MAX_VIDEO_MB} MB)</h2>
        {video ? (
          <div className="space-y-2">
            <video src={video} controls className="h-48 rounded-lg" />
            <button type="button" onClick={() => setVideo(null)} className="text-sm text-red-400 hover:underline">
              Quitar video
            </button>
          </div>
        ) : (
          <input type="file" accept="video/mp4,video/webm" onChange={handleVideo} disabled={uploading} className={fileCls} />
        )}
      </section>

      {uploading && <p className="text-sm text-lime-400">Subiendo archivo…</p>}

      <section className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="accent-lime-400" />
          Publicado (visible en la tienda)
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="accent-lime-400" />
          Destacado en la home
        </label>
      </section>

      {error && <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">{error}</p>}

      <button
        disabled={pending || uploading}
        className="rounded-full bg-lime-400 px-8 py-3 font-bold text-zinc-950 hover:bg-lime-300 disabled:opacity-50"
      >
        {pending ? "Guardando…" : product ? "Guardar cambios" : "Crear producto"}
      </button>
    </form>
  );
}
