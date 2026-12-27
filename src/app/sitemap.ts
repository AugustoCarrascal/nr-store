import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://nr-store.vercel.app";
  return [
    { url: base, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${base}/contacto`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/como-comprar`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/politica-de-devolucion`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.4 },
  ];
}
