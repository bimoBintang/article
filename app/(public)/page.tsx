import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { query } from "@/lib/db";
import { getHeroTemplate, getSettings } from "@/lib/settings";
import { HeroVisual, type HomeProduct } from "@/components/home/hero-visual";
import { HomeProductCard } from "@/components/home/product-card";
import { EmptyCollection } from "@/components/home/empty-collection";
import { Reveal } from "@/components/home/reveal";
import {
  HowItWorks,
  Features,
  Testimonials,
  CtaBand,
  Kicker,
} from "@/components/home/sections";
import { JsonLd } from "@/components/seo/json-ld";
import { organizationSchema } from "@/lib/seo-schema";
import type { Testimonial } from "@/types";
import {
  absoluteUrl,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_PATH,
  OG_IMAGE_WIDTH,
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_LOCALE,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/lib/seo";

// ISR: di-cache 60 detik; perubahan admin memanggil revalidatePublic() (lib/revalidate.ts) agar langsung terlihat
export const revalidate = 60;

const PAGE_TITLE = "Booking Foto Produk Fashion UMKM dengan Preview 3D 360°";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: SITE_LOCALE,
    url: absoluteUrl("/"),
    siteName: SITE_NAME,
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: OG_IMAGE_PATH,
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
        alt: `${SITE_NAME} — ${SITE_TAGLINE}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE_PATH],
  },
};

/**
 * GANTI DENGAN DATA RIIL STUDIO ANDA.
 * Ditampilkan di bawah tombol CTA hero.
 */
const SOCIAL_PROOF = [
  { value: "500+", label: "Brand UMKM ditangani" },
  { value: "3 Hari", label: "Estimasi pengerjaan" },
  { value: "Konsultasi Gratis", label: "Foto berkualitas profesional" },
];

/** Ambil produk terbit untuk ditampilkan di beranda. */
async function getFeaturedProducts(): Promise<HomeProduct[]> {
  try {
    return await query<HomeProduct>(
      `SELECT id, name, slug, category, thumbnail_url, base_price
       FROM products
       WHERE is_published = true
       ORDER BY created_at DESC
       LIMIT 12`
    );
  } catch {
    return [];
  }
}

/** Produk yang memiliki model 3D (untuk label "3D"). */
async function getProductsWith3d(): Promise<string[]> {
  try {
    const rows = await query<{ product_id: string }>(
      `SELECT DISTINCT product_id FROM model_assets`
    );
    return rows.map((r) => r.product_id);
  } catch {
    return [];
  }
}

/** Testimoni terbit untuk marquee; kosong bila tabel belum ada atau belum diisi. */
async function getTestimonials(): Promise<
  Pick<Testimonial, "id" | "quote" | "name" | "title">[]
> {
  try {
    return await query<Pick<Testimonial, "id" | "quote" | "name" | "title">>(
      `SELECT id, quote, name, title
       FROM testimonials
       WHERE is_published = true
       ORDER BY sort_order ASC, created_at ASC
       LIMIT 20`
    );
  } catch {
    return [];
  }
}

export default async function Home() {
  const [products, ids3d, settings, testimonials, heroTemplate] =
    await Promise.all([
      getFeaturedProducts(),
      getProductsWith3d(),
      getSettings(),
      getTestimonials(),
      getHeroTemplate(),
    ]);

  // Hero memakai 7 produk terbaru (1 di piring tengah + 6 di orbit); daftar
  // koleksi memakai berikutnya agar tidak berulang. Bila katalog masih
  // sedikit, pakai yang ada.
  const heroProducts = products.slice(0, 7);
  const rest = products.slice(7);
  const featured = rest.length >= 2 ? rest.slice(0, 4) : products.slice(0, 4);
  const with3d = new Set(ids3d);



  return (
    <>
      {/* Structured data: Organization + WebSite + LocalBusiness */}
      <JsonLd data={organizationSchema()} />

      {/* ===================== HERO ===================== */}
      <section>
        <div className="mx-auto grid max-w-7xl gap-16 px-4 pb-24 pt-10 sm:px-10 sm:pt-16 lg:grid-cols-12 lg:gap-12 lg:px-2 lg:pb-32 lg:pt-8">
          <div className="flex flex-col lg:col-span-6 lg:pt-4">
            <div className="animate-rise">
              <Kicker>Studio foto produk · Fashion UMKM</Kicker>
            </div>

            <h1
              className="animate-rise mt-6 font-display font-extrabold text-[2.15rem] leading-[0.98] tracking-[-0.03em] [word-spacing:0.06em] text-ink sm:text-6xl lg:text-7xl"
              style={{ animationDelay: "60ms" }}
            >
              Foto produk yang membuat brand Anda terlihat{" "}
              <span className="text-muted">serius.</span>
            </h1>

            <p
              className="animate-rise mt-4 max-w-md text-base leading-relaxed text-muted sm:text-lg"
              style={{ animationDelay: "120ms" }}
            >
              Lihat koleksi dengan preview 3D, pilih model dan paket
              pemotretan, lalu kirim permintaan lewat satu formulir. Jadwal
              dan biaya kami konfirmasi lewat email.
            </p>

            <div
              className="animate-rise mt-10 flex flex-wrap items-center gap-x-8 gap-y-4"
              style={{ animationDelay: "180ms" }}
            >
              <Link
                href="/katalog"
                className="inline-flex items-center justify-center bg-accent px-7 py-3.5 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
              >
                Lihat katalog
              </Link>
              <Link
                href="/request"
                className="text-sm font-medium text-ink underline decoration-ink/30 underline-offset-[6px] transition-colors hover:decoration-ink"
              >
                Ajukan pemotretan
              </Link>
            </div>

            <dl
              className="animate-rise mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-6"
              style={{ animationDelay: "240ms" }}
            >
              {SOCIAL_PROOF.map((item) => (
                <div key={item.label}>
                  <dd className="font-display text-lg font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-xl">
                    {item.value}
                  </dd>
                  <dt className="mt-1 text-[11px] leading-snug text-muted sm:text-xs">
                    {item.label}
                  </dt>
                </div>
              ))}
            </dl>
          </div>

          <div
            className="animate-rise lg:col-span-5 lg:grid lg:place-items-center lg:pt-4"
            style={{ animationDelay: "120ms" }}
          >
            <HeroVisual products={heroProducts} template={heroTemplate} />
          </div>
        </div>
      </section>

      {/* ===================== KOLEKSI TERBARU ===================== */}
      <section
        id="produk-unggulan"
        className="scroll-mt-24 border-t border-line py-16 sm:py-32"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {featured.length > 0 ? (
            <>
              <Reveal className="flex flex-col gap-6 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between sm:pb-10">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-[11px] tracking-[0.18em] text-accent">01</span>
                    <Kicker>Koleksi terbaru</Kicker>
                  </div>
                  <h2 className="mt-4 font-display font-extrabold text-3xl leading-[0.95] tracking-[-0.03em] [word-spacing:0.06em] text-ink sm:text-5xl">
                    Baru masuk katalog
                  </h2>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-muted sm:text-base">
                    Pilihan terbaru dari studio, ditampilkan dengan detail yang rapi agar brand Anda terlihat lebih bernilai.
                  </p>
                </div>
                <Link
                  href="/katalog"
                  className="group inline-flex items-center gap-2 text-sm font-medium text-ink"
                >
                  <span className="border-b border-ink/30 pb-0.5 transition-colors group-hover:border-accent group-hover:text-accent">
                    Lihat semua produk
                  </span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                </Link>
              </Reveal>

              <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:mt-14 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
                {featured.map((product, i) => (
                  <Reveal key={product.id} delay={i * 0.06}>
                    <HomeProductCard
                      product={product}
                      has3d={with3d.has(product.id)}
                      showPrice={settings.show_product_price}
                    />
                  </Reveal>
                ))}
              </div>
            </>
          ) : (
            // Katalog kosong: judul section digantikan oleh empty state
            <Reveal>
              <EmptyCollection />
            </Reveal>
          )}
        </div>
      </section>

      <HowItWorks />
      <Features />
      <Testimonials items={testimonials} />
      <CtaBand />
    </>
  );
}
