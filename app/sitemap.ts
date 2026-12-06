import type { MetadataRoute } from "next";
import { getPublicBrandConfig } from "../content/brand";

export const dynamic = "force-dynamic";

const PUBLIC_ROUTES = ["/", "/about", "/services", "/work", "/contact"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const { siteUrl } = getPublicBrandConfig();

  return PUBLIC_ROUTES.map((route) => ({
    url: route === "/" ? siteUrl : `${siteUrl}${route}`,
    changeFrequency: route === "/work" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : 0.8,
  }));
}
