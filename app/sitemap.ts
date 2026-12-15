import type { MetadataRoute } from "next";
import { origin } from "./site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/conecta-base"].map(path => ({ url: origin + path }));
}
