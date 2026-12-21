import { getAllReviewsAdmin } from "@/lib/data/reviews";
import ReviewsManager from "@/components/admin/ReviewsManager";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await getAllReviewsAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white">Opiniones de clientes</h1>
        <p className="text-sm text-zinc-400">
          Subí fotos reales y administrá las reseñas que aparecen en el carrusel de la portada.
        </p>
      </div>
      <ReviewsManager initialReviews={reviews} />
    </div>
  );
}
