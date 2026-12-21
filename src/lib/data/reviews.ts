import { createAdminClient } from "@/lib/supabase/admin";
import type { ReviewItem } from "@/components/shop/CustomerReviewsCarousel";

export type AdminReviewRow = ReviewItem & {
  active: boolean;
  sortOrder: number;
  createdAt?: string;
};

export async function getActiveReviews(): Promise<ReviewItem[]> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("customer_reviews")
      .select("id, author, city, shirt, comment, photo_url, rating")
      .eq("active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) return [];

    return data.map((row) => ({
      id: String(row.id),
      author: String(row.author ?? ""),
      city: String(row.city ?? ""),
      shirt: String(row.shirt ?? ""),
      comment: String(row.comment ?? ""),
      photoUrl: String(row.photo_url ?? "/window.svg"),
      rating: Number(row.rating ?? 5),
    }));
  } catch {
    return [];
  }
}

export async function getAllReviewsAdmin(): Promise<AdminReviewRow[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("customer_reviews")
    .select("id, author, city, shirt, comment, photo_url, rating, active, sort_order, created_at")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row) => ({
    id: String(row.id),
    author: String(row.author ?? ""),
    city: String(row.city ?? ""),
    shirt: String(row.shirt ?? ""),
    comment: String(row.comment ?? ""),
    photoUrl: String(row.photo_url ?? "/window.svg"),
    rating: Number(row.rating ?? 5),
    active: Boolean(row.active),
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: row.created_at ? String(row.created_at) : undefined,
  }));
}
