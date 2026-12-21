"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AdminReviewRow } from "@/lib/data/reviews";
import { Trash2, Upload, Check, Eye, EyeOff, Plus } from "lucide-react";

const EMPTY_FORM = {
  author: "",
  city: "",
  shirt: "",
  comment: "",
  photoUrl: "",
  rating: 5,
  sortOrder: 0,
  active: true,
};

export default function ReviewsManager({
  initialReviews,
}: {
  initialReviews: AdminReviewRow[];
}) {
  const [reviews, setReviews] = useState<AdminReviewRow[]>(initialReviews);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleFileUpload(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMessage("Elegí un archivo de imagen (JPG, PNG o WEBP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage("La foto no puede superar los 5 MB.");
      return;
    }

    setUploading(true);
    setMessage(null);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath = `reviews/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      const { error } = await supabase.storage
        .from("review-photos")
        .upload(filePath, file, { upsert: false });

      if (error) throw error;

      const { data } = supabase.storage.from("review-photos").getPublicUrl(filePath);
      setForm((prev) => ({ ...prev, photoUrl: data.publicUrl }));
      setMessage("Foto subida correctamente.");
    } catch (err: unknown) {
      setMessage(
        err instanceof Error ? `Error al subir foto: ${err.message}` : "Error al subir foto."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.author.trim() || !form.comment.trim() || !form.photoUrl.trim()) {
      setMessage("Completá nombre, comentario y foto.");
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      const url = editingId ? `/api/admin/reviews/${editingId}` : "/api/admin/reviews";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: form.author,
          city: form.city,
          shirt: form.shirt,
          comment: form.comment,
          photo_url: form.photoUrl,
          rating: form.rating,
          sort_order: form.sortOrder,
          active: form.active,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo guardar.");

      const savedRow: AdminReviewRow = {
        id: String(data.review.id),
        author: String(data.review.author),
        city: String(data.review.city ?? ""),
        shirt: String(data.review.shirt ?? ""),
        comment: String(data.review.comment),
        photoUrl: String(data.review.photo_url),
        rating: Number(data.review.rating ?? 5),
        active: Boolean(data.review.active),
        sortOrder: Number(data.review.sort_order ?? 0),
      };

      if (editingId) {
        setReviews((prev) => prev.map((r) => (r.id === editingId ? savedRow : r)));
        setMessage("Opinión actualizada.");
      } else {
        setReviews((prev) => [savedRow, ...prev]);
        setMessage("Opinión agregada al carrusel.");
      }

      setForm(EMPTY_FORM);
      setEditingId(null);
    } catch (err: unknown) {
      setMessage(err instanceof Error ? err.message : "Error al guardar.");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(review: AdminReviewRow) {
    setEditingId(review.id);
    setForm({
      author: review.author,
      city: review.city,
      shirt: review.shirt,
      comment: review.comment,
      photoUrl: review.photoUrl,
      rating: review.rating ?? 5,
      sortOrder: review.sortOrder,
      active: review.active,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function toggleActive(review: AdminReviewRow) {
    const res = await fetch(`/api/admin/reviews/${review.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !review.active }),
    });
    if (res.ok) {
      setReviews((prev) =>
        prev.map((r) => (r.id === review.id ? { ...r, active: !r.active } : r))
      );
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
    }
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-white/10 bg-zinc-900/80 p-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">
            {editingId ? "Editar opinión" : "Nueva opinión con foto"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
              className="text-xs text-zinc-400 underline"
            >
              Cancelar edición
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Nombre (ej. Lucas M.)"
            value={form.author}
            onChange={(e) => setForm({ ...form, author: e.target.value })}
            className="rounded-xl border border-white/15 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
          />
          <input
            type="text"
            placeholder="Ciudad (ej. Quilmes)"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="rounded-xl border border-white/15 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
          />
          <input
            type="text"
            placeholder="Camiseta (ej. Titular Selección)"
            value={form.shirt}
            onChange={(e) => setForm({ ...form, shirt: e.target.value })}
            className="rounded-xl border border-white/15 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <textarea
          rows={3}
          placeholder="Comentario del cliente..."
          value={form.comment}
          onChange={(e) => setForm({ ...form, comment: e.target.value })}
          className="w-full rounded-xl border border-white/15 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-lime-400/50 bg-zinc-950 px-4 py-3 text-sm font-semibold text-lime-300 hover:bg-zinc-900">
            <Upload size={16} />
            {uploading ? "Subiendo..." : "Subir foto"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={(e) => handleFileUpload(e.target.files?.[0])}
            />
          </label>

          <select
            value={form.rating}
            onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
            className="rounded-xl border border-white/15 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} estrellas
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Orden (0 primero)"
            value={form.sortOrder}
            onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
            className="rounded-xl border border-white/15 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        {form.photoUrl && (
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-950 p-3">
            <img
              src={form.photoUrl}
              alt="Vista previa"
              className="h-16 w-16 rounded-lg object-cover"
            />
            <span className="truncate text-xs text-zinc-400">{form.photoUrl}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
            Visible en la tienda
          </label>

          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 rounded-full bg-lime-400 px-5 py-2.5 text-sm font-black text-zinc-950 hover:bg-lime-300 disabled:opacity-50"
          >
            {editingId ? <Check size={16} /> : <Plus size={16} />}
            {saving ? "Guardando..." : editingId ? "Guardar cambios" : "Publicar opinión"}
          </button>
        </div>

        {message && <p className="text-sm text-amber-300">{message}</p>}
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="flex gap-4 rounded-2xl border border-white/10 bg-zinc-900/60 p-4"
          >
            <img
              src={rev.photoUrl}
              alt={rev.author}
              className="h-24 w-24 shrink-0 rounded-xl object-cover bg-zinc-950"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-white">{rev.author}</p>
                  <p className="text-xs text-zinc-400">
                    {rev.city} · {rev.shirt} · {rev.rating}★
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    rev.active
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-zinc-800 text-zinc-400"
                  }`}
                >
                  {rev.active ? "Activa" : "Oculta"}
                </span>
              </div>
              <p className="mt-2 line-clamp-2 text-sm text-zinc-200">“{rev.comment}”</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => startEdit(rev)}
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-zinc-200 hover:border-lime-400"
                >
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => toggleActive(rev)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-zinc-200 hover:border-amber-300"
                >
                  {rev.active ? <EyeOff size={13} /> : <Eye size={13} />}
                  {rev.active ? "Ocultar" : "Mostrar"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(rev.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-2.5 py-1 text-red-300 hover:bg-red-500/10"
                >
                  <Trash2 size={13} /> Borrar
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
