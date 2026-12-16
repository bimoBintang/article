"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Product } from "@/types";
import type { PublicSettings } from "@/lib/settings";
import { displayPrice } from "@/lib/price";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";

export default function KatalogClient({
  products,
  settings,
}: {
  products: Product[];
  settings: PublicSettings;
}) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [category, setCategory] = useState("ALL");

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category).filter(Boolean));
    return Array.from(set).sort();
  }, [products]);

  const filtered = useMemo(() => {
    const keyword = debouncedSearch.trim().toLowerCase();
    return products.filter((product) => {
      const matchCategory = category === "ALL" || product.category === category;
      const matchSearch =
        keyword === "" ||
        product.name.toLowerCase().includes(keyword) ||
        (product.description || "").toLowerCase().includes(keyword);
      return matchCategory && matchSearch;
    });
  }, [products, debouncedSearch, category]);

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Breadcrumb
              items={[
                { name: "Beranda", path: "/" },
                { name: "Katalog", path: "/katalog" },
              ]}
              className="mb-3"
            />
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
              Koleksi
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
              Katalog Produk
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Jelajahi produk fashion UMKM, lihat detailnya, lalu pesan pemotretan.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative block w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari produk..."
                aria-label="Cari produk"
                className="min-h-11 w-full rounded-none border border-line bg-white py-2 pl-10 pr-4 text-sm text-foreground outline-none transition-colors focus:border-ink/30 focus:ring-2 focus:ring-accent/20"
              />
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter kategori"
              className="min-h-11 w-full rounded-none border border-line bg-white px-4 py-2 text-sm text-foreground outline-none transition-colors focus:border-ink/30 focus:ring-2 focus:ring-accent/20 sm:w-auto sm:min-w-44"
            >
              <option value="ALL">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-5 flex items-center justify-between gap-4 border-b border-line pb-4">
          <p className="text-sm text-muted">
            Menampilkan <span className="font-medium text-ink">{filtered.length}</span> dari {products.length} produk
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3">
          {filtered.length > 0 ? (
            filtered.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={index < 4}
                showPrice={settings.show_product_price}
              />
            ))
          ) : (
            <div className="col-span-full py-20 text-center">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">Katalog</p>
              <h3 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.02em] text-ink">
                {products.length === 0 ? "Belum ada produk tersedia" : "Produk tidak ditemukan"}
              </h3>
              <p className="mt-2 text-sm text-muted">
                {products.length === 0
                  ? "Katalog produk akan segera ditambahkan."
                  : "Coba ubah kata kunci atau filter kategori."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProductCard({
  product,
  priority = false,
  showPrice = true,
}: {
  product: Product;
  priority?: boolean;
  showPrice?: boolean;
}) {
  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#e8e1d8]">
        {product.thumbnail_url ? (
          <Image
            src={product.thumbnail_url}
            alt={product.name}
            fill
            priority={priority}
            loading={priority ? undefined : "lazy"}
            quality={85}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            sizes="(min-width: 1280px) 389px, (min-width: 1024px) 30vw, (min-width: 640px) 46vw, 45vw"
          />
        ) : (
          <ImagePlaceholder label={product.name} />
        )}
        <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/5" />
      </div>

      <div className="pt-3 sm:pt-4">
        {product.category && (
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
            {product.category}
          </p>
        )}
        <h3 className="mt-1.5 line-clamp-2 font-display text-base font-extrabold leading-snug tracking-[-0.02em] text-ink sm:text-lg">
          {product.name}
        </h3>
        {product.description && (
          <p className="mt-2 hidden line-clamp-2 text-sm leading-relaxed text-muted sm:block">
            {product.description}
          </p>
        )}
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="min-w-0 text-sm font-medium text-ink">
            {displayPrice(product.base_price, showPrice)}
          </span>
          <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted transition-colors group-hover:text-accent">
            Lihat detail
          </span>
        </div>
      </div>
    </Link>
  );
}
