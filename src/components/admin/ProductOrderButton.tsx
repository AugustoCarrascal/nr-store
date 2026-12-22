"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronsUp, Loader2, Save, X } from "lucide-react";

export type OrderItem = {
  id: string;
  name: string;
  image: string | null;
  active: boolean;
};

export default function ProductOrderButton({ initialItems }: { initialItems: OrderItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<OrderItem[]>(initialItems);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openModal() {
    setItems(initialItems);
    setError(null);
    setOpen(true);
  }

  function move(index: number, delta: number) {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  }

  function moveToTop(index: number) {
    if (index === 0) return;
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.unshift(moved);
      return copy;
    });
  }

  function setPosition(index: number, rawPos: string) {
    const parsed = Number.parseInt(rawPos, 10);
    if (Number.isNaN(parsed)) return;
    const targetIdx = Math.max(0, Math.min(items.length - 1, parsed - 1));
    if (targetIdx === index) return;
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIdx, 0, moved);
      return copy;
    });
  }

  async function saveOrder() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/products/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: items.map((i) => i.id) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error ?? "No se pudo guardar el orden");
        return;
      }
      setOpen(false);
      router.refresh();
    } catch {
      setError("Error de conexión al guardar");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="flex items-center gap-2 rounded-full border border-white/15 bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:border-lime-400 hover:text-lime-400"
      >
        <ArrowUpDown size={15} /> Ordenar
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => !saving && setOpen(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-zinc-950 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-white">Orden de camisetas</h2>
                <p className="text-xs text-zinc-400">
                  Escribí el número de puesto (1 = primera) o usá las flechas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => !saving && setOpen(false)}
                className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                aria-label="Cerrar"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto p-4">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/70 p-2.5"
                >
                  <label className="flex shrink-0 items-center gap-1 text-xs font-bold text-lime-400">
                    #
                    <input
                      key={`${item.id}-${idx}`}
                      type="number"
                      min={1}
                      max={items.length}
                      defaultValue={idx + 1}
                      onBlur={(e) => setPosition(idx, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          setPosition(idx, (e.currentTarget as HTMLInputElement).value);
                        }
                      }}
                      aria-label={`Posición de ${item.name}`}
                      className="w-12 rounded-lg border border-white/15 bg-zinc-950 px-1.5 py-1 text-center text-xs font-bold text-white outline-none focus:border-lime-400"
                    />
                  </label>
                  <div className="h-12 w-10 shrink-0 overflow-hidden rounded bg-zinc-800">
                    {item.image && (
                      <img src={item.image} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">{item.name}</p>
                    {!item.active && (
                      <span className="text-[11px] text-zinc-500">Oculto</span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveToTop(idx)}
                      disabled={idx === 0 || saving}
                      title="Poner primero"
                      className="rounded-lg border border-white/10 p-1.5 text-zinc-300 transition hover:border-lime-400 hover:text-lime-400 disabled:opacity-30"
                    >
                      <ChevronsUp size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(idx, -1)}
                      disabled={idx === 0 || saving}
                      title="Subir"
                      className="rounded-lg border border-white/10 p-1.5 text-zinc-300 transition hover:border-lime-400 hover:text-lime-400 disabled:opacity-30"
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(idx, 1)}
                      disabled={idx === items.length - 1 || saving}
                      title="Bajar"
                      className="rounded-lg border border-white/10 p-1.5 text-zinc-300 transition hover:border-lime-400 hover:text-lime-400 disabled:opacity-30"
                    >
                      <ArrowDown size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {error && (
              <p className="border-t border-red-500/20 bg-red-500/10 px-5 py-2 text-xs text-red-300">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 border-t border-white/10 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={saving}
                className="rounded-full px-4 py-2 text-sm text-zinc-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={saveOrder}
                disabled={saving}
                className="flex items-center gap-2 rounded-full bg-lime-400 px-5 py-2 text-sm font-bold text-zinc-950 hover:bg-lime-300 disabled:opacity-60"
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                Guardar orden
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
