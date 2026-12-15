"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Minus, Plus, Search } from "lucide-react";
import { updateStock } from "@/lib/admin/sales";
import { SIZES } from "@/types";

export type StockRow = { id: string; name: string; team: string | null; active: boolean; stock: Record<string, number> };

function Row({ row }: { row: StockRow }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [values, setValues] = useState<Record<string, number>>(
    Object.fromEntries(SIZES.map((s) => [s, row.stock[s] ?? 0]))
  );
  const [error, setError] = useState<string | null>(null);

  const dirty = SIZES.some((s) => values[s] !== (row.stock[s] ?? 0));
  const total = SIZES.reduce((a, s) => a + (values[s] || 0), 0);

  function stepSize(size: string, delta: number) {
    setSaved(false);
    setValues((prev) => ({ ...prev, [size]: Math.max(0, (prev[size] ?? 0) + delta) }));
  }

  function save() {
    setError(null);
    startTransition(async () => {
      const res = await updateStock(row.id, values);
      if (res.error) return setError(res.error);
      setSaved(true);
      router.refresh();
    });
  }

  return (
    <tr className="border-t border-white/10 hover:bg-white/[0.02]">
      <td className="p-3">
        <p className="font-semibold text-white">{row.name}</p>
        <p className="text-xs text-zinc-500">
          {row.team ?? "Sin equipo"}
          {!row.active && <span className="ml-2 rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">Oculto</span>}
        </p>
      </td>
      {SIZES.map((s) => {
        const n = values[s] ?? 0;
        const badgeCls =
          n === 0 ? "border-red-500/40 text-red-400" : n <= 2 ? "border-amber-400/40 text-amber-300" : "border-white/15 text-white";
        return (
          <td key={s} className="p-2">
            <div className="flex items-center justify-center gap-1">
              <button type="button" onClick={() => stepSize(s, -1)} className="rounded bg-zinc-800 p-1 text-zinc-400 hover:text-white">
                <Minus size={12} />
              </button>
              <input
                type="number"
                min={0}
                value={n}
                onChange={(e) => { setSaved(false); setValues((prev) => ({ ...prev, [s]: Math.max(0, Number(e.target.value) || 0) })); }}
                className={`w-12 rounded-md border bg-zinc-950 py-1 text-center text-sm font-bold outline-none focus:border-lime-400 ${badgeCls}`}
              />
              <button type="button" onClick={() => stepSize(s, 1)} className="rounded bg-zinc-800 p-1 text-zinc-400 hover:text-lime-400">
                <Plus size={12} />
              </button>
            </div>
          </td>
        );
      })}
      <td className="p-3 text-center font-bold text-zinc-300">{total}</td>
      <td className="p-3 text-right">
        {saved && !dirty ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-lime-400">
            <Check size={14} /> Guardado
          </span>
        ) : (
          <button
            onClick={save}
            disabled={!dirty || pending}
            className="rounded-full bg-lime-400 px-4 py-1.5 text-xs font-extrabold uppercase text-zinc-950 hover:bg-lime-300 disabled:bg-zinc-800 disabled:text-zinc-500"
          >
            {pending ? "…" : "Guardar"}
          </button>
        )}
        {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
      </td>
    </tr>
  );
}

export default function StockTable({ rows }: { rows: StockRow[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "low" | "out">("all");

  const filtered = rows.filter((r) => {
    const matchesText = `${r.name} ${r.team ?? ""}`.toLowerCase().includes(query.toLowerCase());
    if (!matchesText) return false;
    const vals = SIZES.map((s) => r.stock[s] ?? 0);
    if (filter === "out") return vals.every((v) => v === 0);
    if (filter === "low") return vals.some((v) => v > 0 && v <= 2);
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar prenda o equipo..."
            className="w-full rounded-full border border-white/15 bg-zinc-900 py-2 pl-9 pr-4 text-sm outline-none focus:border-lime-400"
          />
        </div>
        <div className="flex gap-2 text-xs">
          {[
            { id: "all", label: `Todos (${rows.length})` },
            { id: "low", label: "Stock bajo (≤2)" },
            { id: "out", label: "Agotados" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as "all" | "low" | "out")}
              className={`rounded-full px-3.5 py-1.5 font-semibold transition ${
                filter === tab.id ? "bg-lime-400 text-zinc-950" : "bg-zinc-900 text-zinc-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-900 text-xs uppercase text-zinc-400">
            <tr>
              <th className="p-3 font-semibold">Producto</th>
              {SIZES.map((s) => <th key={s} className="p-3 text-center font-semibold">{s}</th>)}
              <th className="p-3 text-center font-semibold">Total</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <Row key={`${r.id}-${SIZES.map((s) => r.stock[s] ?? 0).join("-")}`} row={r} />
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="p-10 text-center text-zinc-500">
                  No hay productos que coincidan con el filtro.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
