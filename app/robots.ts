import type { MetadataRoute } from "next";
import { getPublicBrandConfig } from "../content/brand";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const isPreviewOrTest =
    process.env.ALLOW_DEMO_CASES === "true" ||
    process.env.LOCAL_TEST_MODE === "true";

  if (isPreviewOrTest) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  const { siteUrl } = getPublicBrandConfig();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
