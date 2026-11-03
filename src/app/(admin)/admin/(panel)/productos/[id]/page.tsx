import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import DeleteButton from "@/components/admin/DeleteButton";
import { createClient } from "@/lib/supabase/server";
import { getSuggestions } from "@/lib/admin/suggestions";
import type { Product } from "@/types";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: product } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  if (!product) notFound();

  const { data: costRow } = await supabase
    .from("product_costs")
    .select("cost_price")
    .eq("product_id", id)
    .maybeSingle();

  const suggestions = await getSuggestions();

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-black tracking-tight">Editar producto</h1>
        <DeleteButton id={id} />
      </div>
      <ProductForm product={product as Product} cost={costRow?.cost_price ?? 0} suggestions={suggestions} />
    </div>
  );
}
