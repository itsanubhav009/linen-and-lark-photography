import type { MetadataRoute } from "next"

/** Crawling allowed so engines can read the noindex tag (sample business). */
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/" }] }
}
