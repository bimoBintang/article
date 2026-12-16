import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { HomeProduct } from "./hero-visual";
import { displayPrice } from "@/lib/price";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";

/**
 * Kartu produk untuk daftar koleksi terbaru di beranda.
 * Foto menjadi fokus, diikuti nama, kategori, dan harga.
 */
export function HomeProductCard({
  product,
  has3d = false,
  showPrice = true,
  featured = false,
}: {
  product: HomeProduct;
  has3d?: boolean;
  showPrice?: boolean;
  featured?: boolean;
}) {
  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      <div className={`relative overflow-hidden bg-[#e8e1d8] ${featured ? "aspect-[4/5] sm:aspect-[5/6] lg:aspect-[4/5]" : "aspect-[3/4]"}`}>
        {product.thumbnail_url ? (
          <Image
            src={product.thumbnail_url}
            alt={product.name}
            fill
            loading="lazy"
            quality={featured ? 90 : 85}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            sizes={featured
              ? "(min-width: 1024px) 42vw, (min-width: 640px) 90vw, 92vw"
              : "(min-width: 1280px) 286px, (min-width: 1024px) 20vw, (min-width: 640px) 46vw, 45vw"}
          />
        ) : (
          <ImagePlaceholder label={product.name} />
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
        <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/5" />

        <div className="absolute left-3 top-3 flex items-center gap-2 sm:left-4 sm:top-4">
          {product.category && (
            <span className="bg-paper/92 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.16em] text-ink backdrop-blur-sm sm:text-[10px]">
              {product.category}
            </span>
          )}
          {has3d && (
            <span className="bg-ink/80 px-2.5 py-1 font-mono text-[9px] font-medium tracking-wider text-paper backdrop-blur-sm sm:text-[10px]">
              3D
            </span>
          )}
        </div>

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-5">
          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/75">
              Koleksi
            </p>
            <h3 className={`mt-2 line-clamp-2 font-display font-extrabold leading-[0.98] tracking-[-0.02em] text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.35)] ${featured ? "max-w-[18rem] text-2xl sm:text-3xl" : "text-base sm:text-lg"}`}>
              {product.name}
            </h3>
          </div>
          <span className="hidden h-10 w-10 flex-shrink-0 items-center justify-center border border-white/35 bg-white/10 text-white backdrop-blur-sm transition-all duration-300 group-hover:bg-white group-hover:text-ink sm:inline-flex">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
            {product.category || "Fashion"}
          </p>
          <p className={`mt-1 truncate font-display font-bold tracking-[-0.01em] text-ink ${featured ? "text-lg sm:text-xl" : "text-sm sm:text-base"}`}>
            {product.name}
          </p>
        </div>
        <p className={`shrink-0 font-medium text-ink ${featured ? "text-sm sm:text-base" : "text-sm"}`}>
          {displayPrice(product.base_price, showPrice)}
        </p>
      </div>
    </Link>
  );
}
