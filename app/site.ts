import type { Metadata } from "next";

export const origin = "https://www.atsoc.com.br";
export const isProduction = process.env.VERCEL_ENV === "production";

export function pageMetadata(path: "/" | "/conecta-base", title: string, description: string): Metadata {
  const url = new URL(path, origin).href;
  const image = { url: origin + "/og.png", width: 1200, height: 630, alt: "ATSOC" };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      title, description, url, siteName: "ATSOC", locale: "pt_BR", type: "website", images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}
