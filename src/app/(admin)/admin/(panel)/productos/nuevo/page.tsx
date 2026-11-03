import ProductForm from "@/components/admin/ProductForm";
import { getSuggestions } from "@/lib/admin/suggestions";

export default async function NewProductPage() {
  const suggestions = await getSuggestions();
  return (
    <div>
      <h1 className="mb-6 text-2xl font-black tracking-tight">Nuevo producto</h1>
      <ProductForm suggestions={suggestions} />
    </div>
  );
}
