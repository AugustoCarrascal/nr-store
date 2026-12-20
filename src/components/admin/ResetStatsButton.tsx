"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export default function ResetStatsButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleReset() {
    const ok1 = window.confirm(
      "¿Seguro que querés borrar TODOS los pedidos y dejar las estadísticas en 0? Esto no se puede deshacer."
    );
    if (!ok1) return;

    const confirmText = window.prompt(
      'Escribí "CERO" para confirmar que querés limpiar los datos de prueba:'
    );
    if (confirmText?.trim().toUpperCase() !== "CERO") return;

    setLoading(true);
    try {
      const res = await fetch("/api/admin/orders/reset", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "No se pudo reiniciar");
      } else {
        alert("Listo: pedidos y estadísticas en 0.");
        router.refresh();
      }
    } catch {
      alert("Error de conexión");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleReset}
      disabled={loading}
      className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/20 disabled:opacity-50"
    >
      <Trash2 size={14} />
      {loading ? "Borrando…" : "Reiniciar estadísticas (0)"}
    </button>
  );
}
