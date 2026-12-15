import Image from "next/image";
import Link from "next/link";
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
}: {
  product: HomeProduct;
  has3d?: boolean;
  showPrice?: boolean;
}) {
  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-zinc-100">
        {product.thumbnail_url ? (
          <Image
            src={product.thumbnail_url}
            alt={product.name}
            fill
            loading="lazy"
            quality={85}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            sizes="(min-width: 1280px) 286px, (min-width: 1024px) calc(25vw - 34px), (min-width: 640px) calc(50vw - 36px), calc(50vw - 22px)"
          />
        ) : (
          <ImagePlaceholder label={product.name} />
        )}

        {has3d && (
          <span className="absolute left-1.5 top-1.5 bg-paper px-1 py-0.5 font-mono text-[9px] sm:left-3 sm:top-3 sm:px-1.5 sm:text-[10px] font-medium tracking-wider text-ink">
            3D
          </span>
        )}
      </div>

      <div className="mt-2 sm:mt-3">
        <h3 className="line-clamp-2 text-sm leading-snug font-medium wrap-anywhere text-ink underline-offset-4 group-hover:underline sm:line-clamp-1">
          {product.name}
        </h3>
        <p className="mt-0.5 text-xs text-muted sm:truncate sm:text-sm">
          <span className="block truncate sm:inline">{product.category || "Fashion"}</span>
          <span aria-hidden className="hidden sm:inline"> · </span>
          <span className="mt-0.5 block font-medium wrap-anywhere text-ink sm:inline sm:font-normal sm:text-muted">
            {displayPrice(product.base_price, showPrice)}
          </span>
        </p>
      </div>
    </Link>
  );
}
