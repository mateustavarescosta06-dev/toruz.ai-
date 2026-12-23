import type { MetadataRoute } from "next";
import { sectorPages } from "@/lib/sectorPages";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${siteUrl}/` }, { url: `${siteUrl}/plataforma` }, { url: `${siteUrl}/ia-na-operacao` }, ...sectorPages.map((p) => ({ url: `${siteUrl}/setores/${p.id}` }))];
}
