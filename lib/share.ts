import type { Metadata } from "next";

export const SITE_URL = "https://compliance-attestation-demo.vercel.app";
export const SITE_NAME = "Northbridge Retail — Compliance self-attestation";
export const SITE_DESCRIPTION =
  "A fictional demo of a compliance self-attestation portal: site owners respond, a lead or reviewer decides, and approvals last a year.";
export const OG_IMAGE_PATH = "/og.png";
export const OG_IMAGE_URL = `${SITE_URL}${OG_IMAGE_PATH}`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 627;

export function absoluteUrl(path = "/"): string {
  if (!path || path === "/") return SITE_URL;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const encoded = normalized
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return `${SITE_URL}${encoded}`;
}

export function shareMetadata({
  title = SITE_NAME,
  description = SITE_DESCRIPTION,
  path = "/",
}: {
  title?: string;
  description?: string;
  path?: string;
} = {}): Metadata {
  const url = absoluteUrl(path);
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: SITE_NAME,
      images: [
        {
          url: OG_IMAGE_URL,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          type: "image/png",
          alt: "Northbridge Retail compliance self-attestation audit view with fictional demo data",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE_URL],
    },
  };
}
