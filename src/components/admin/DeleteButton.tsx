"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteProduct } from "@/lib/admin/actions";

export default function DeleteButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleDelete() {
    if (!confirm("¿Eliminar este producto? Esta acción no se puede deshacer.")) return;
    startTransition(async () => {
      const res = await deleteProduct(id);
      if (res.error) {
        alert(res.error);
        return;
      }
      router.push("/admin/productos");
      router.refresh();
    });
  }

  return (
    <button
      onClick={handleDelete}
      disabled={pending}
      className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 disabled:opacity-50"
    >
      <Trash2 size={16} /> {pending ? "Eliminando…" : "Eliminar"}
    </button>
  );
}
