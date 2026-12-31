import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import {
  OG_IMAGE_HEIGHT,
  OG_IMAGE_URL,
  OG_IMAGE_WIDTH,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  shareMetadata,
} from "../lib/share";

const ROUTES = [
  "app/layout.tsx",
  "app/page.tsx",
  "app/programs/page.tsx",
  "app/programs/[slug]/page.tsx",
  "app/work/page.tsx",
  "app/review/page.tsx",
  "app/audit/page.tsx",
  "app/how-it-was-built/page.tsx",
  "app/enterprise/page.tsx",
  "app/sites/[slug]/page.tsx",
  "app/items/[programSlug]/[siteSlug]/page.tsx",
  "app/not-found.tsx",
];

describe("link preview metadata", () => {
  it("builds absolute Open Graph and Twitter tags for the public demo", () => {
    const meta = shareMetadata({ path: "/audit", title: "Audit — Northbridge Retail" });
    expect(absoluteUrl("/")).toBe(SITE_URL);
    expect(absoluteUrl("/audit")).toBe(`${SITE_URL}/audit`);
    expect(absoluteUrl("/programs/privacy notice")).toBe(`${SITE_URL}/programs/privacy%20notice`);
    expect(absoluteUrl("/items/cookie consent/harbor & pine")).toBe(
      `${SITE_URL}/items/cookie%20consent/harbor%20%26%20pine`,
    );
    expect(meta.metadataBase?.toString()).toBe(`${SITE_URL}/`);
    expect(meta.openGraph).toMatchObject({
      title: "Audit — Northbridge Retail",
      description: SITE_DESCRIPTION,
      url: `${SITE_URL}/audit`,
      type: "website",
    });
    expect(meta.openGraph?.images).toEqual([
      expect.objectContaining({
        url: OG_IMAGE_URL,
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
        type: "image/png",
      }),
    ]);
    expect(meta.twitter).toMatchObject({
      card: "summary_large_image",
      images: [OG_IMAGE_URL],
    });
    expect(OG_IMAGE_URL).toBe(`${SITE_URL}/og.png`);
    expect(SITE_NAME).toMatch(/Northbridge Retail/);
    expect(SITE_DESCRIPTION.length).toBeGreaterThanOrEqual(100);
    expect(meta.openGraph?.description).toBe(SITE_DESCRIPTION);
    expect(meta.twitter?.description).toBe(SITE_DESCRIPTION);
  });

  it("adds share metadata on every HTML route", () => {
    for (const file of ROUTES) {
      const source = fs.readFileSync(path.join(process.cwd(), file), "utf8");
      expect(source, file).toMatch(/shareMetadata/);
    }
  });

  it("ships a 1200x627 PNG card under 300 KB", () => {
    const file = path.join(process.cwd(), "public/og.png");
    const bytes = fs.readFileSync(file);
    expect(bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))).toBe(true);
    expect(bytes.readUInt32BE(16)).toBe(1200);
    expect(bytes.readUInt32BE(20)).toBe(627);
    expect(bytes.length).toBeLessThan(300 * 1024);
  });
});
