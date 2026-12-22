import Link from "next/link";
import Image from "next/image";
import { Plus, Shirt } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/utils";
import ProductOrderButton from "@/components/admin/ProductOrderButton";
import type { Product } from "@/types";

type CostRel = { cost_price: number };
type Row = Product & { product_costs: CostRel | CostRel[] | null };

function getCost(row: Row) {
  const c = Array.isArray(row.product_costs) ? row.product_costs[0] : row.product_costs;
  return c?.cost_price ?? 0;
}

export default async function AdminProductsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, product_costs(cost_price)")
    .order("sort_order", { ascending: true }).order("created_at", { ascending: false });
  const rows = (data ?? []) as Row[];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-black tracking-tight">Productos</h1>
        <div className="flex items-center gap-2">
          <ProductOrderButton initialItems={rows.map((p) => ({ id: p.id, name: p.name, image: p.images[0] ?? null, active: p.active }))} />
          <Link
          href="/admin/productos/nuevo"
          className="flex items-center gap-2 rounded-full bg-lime-400 px-5 py-2 text-sm font-bold text-zinc-950 hover:bg-lime-300"
        >
          <Plus size={16} /> Nuevo
        </Link>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-900 text-xs text-zinc-500">
            <tr>
              <th className="p-3 font-medium">Producto</th>
              <th className="p-3 font-medium">Precio</th>
              <th className="p-3 font-medium">Costo</th>
              <th className="p-3 font-medium">Ganancia</th>
              <th className="p-3 font-medium">Stock</th>
              <th className="p-3 font-medium">Estado</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const cost = getCost(p);
              const total = Object.values(p.stock).reduce((a, b) => a + b, 0);
              return (
                <tr key={p.id} className="border-t border-white/10">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded bg-zinc-800">
                        {p.images[0] ? (
                          <Image src={p.images[0]} alt="" fill sizes="44px" className="object-cover" />
                        ) : (
                          <Shirt size={20} className="m-auto mt-4 text-zinc-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold">{p.name}</p>
                        <p className="text-xs text-zinc-500">{p.team ?? p.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">{formatPrice(p.price)}</td>
                  <td className="p-3 text-zinc-400">{formatPrice(cost)}</td>
                  <td className="p-3 font-semibold text-lime-400">{formatPrice(p.price - cost)}</td>
                  <td className={`p-3 ${total === 0 ? "text-red-400" : ""}`}>{total}</td>
                  <td className="p-3">
                    <span className={p.active ? "text-lime-400" : "text-zinc-500"}>
                      {p.active ? "Publicado" : "Oculto"}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <Link href={`/admin/productos/${p.id}`} className="text-lime-400 hover:underline">
                      Editar
                    </Link>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="p-10 text-center text-zinc-500">
                  Todavía no cargaste productos.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
