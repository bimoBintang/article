"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { EmptyHero } from "./shared";
import type { HeroTemplateProps } from "./types";

const SLIDE_DELAY_MS = 3000;
const MOTION_PREFERENCE = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia(MOTION_PREFERENCE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function prefersReducedMotion() {
  return window.matchMedia(MOTION_PREFERENCE).matches;
}

export function HeroFeaturedPhoto({ products, priority = true, autoPlay = true }: HeroTemplateProps) {
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeToMotionPreference, prefersReducedMotion, () => false);
  const rootRef = useRef<HTMLDivElement>(null);

  const count = products.length;
  const rotationAvailable = autoPlay && count > 1 && !reducedMotion;
  const rotating = rotationAvailable && inView && !hovered && !focused && !touching;

  useEffect(() => {
    const element = rootRef.current;
    if (!rotationAvailable || !element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.intersectionRatio >= 0.35);
    }, { threshold: 0.35 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [rotationAvailable]);

  useEffect(() => {
    if (!rotating) return;
    let timer: number | undefined;
    const schedule = () => {
      window.clearTimeout(timer);
      if (!document.hidden) {
        timer = window.setTimeout(() => {
          setIndex((current) => (current + 1) % count);
        }, SLIDE_DELAY_MS);
      }
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [rotating, count, index]);

  const main = products[index % Math.max(count, 1)];

  if (!main) return <EmptyHero />;

  return (
    <div
      ref={rootRef}
      className="relative mx-auto w-full max-w-[34rem] px-3 pt-2 sm:px-0"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setHovered(false);
      }}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onPointerDown={(event) => {
        if (event.pointerType !== "mouse") setTouching(true);
      }}
      onPointerUp={() => setTouching(false)}
      onPointerCancel={() => setTouching(false)}
    >
      {/* Frame dekoratif */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-3 top-8 hidden h-[78%] w-[78%] border border-accent/25 sm:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-2 top-0 hidden h-24 w-24 border-l border-t border-ink/15 sm:block"
      />

      {/* Foto utama */}
      <Link
        href={`/produk/${main.slug}`}
        aria-label={`Lihat detail ${main.name}`}
        className="group relative block aspect-[4/5] overflow-hidden bg-[#e8e1d8] shadow-[0_30px_70px_-30px_rgba(10,10,10,0.45)]"
      >
        {products.map((product, i) => {
          const active = i === (index % count);
          return (
            <div
              key={product.id}
              aria-hidden={!active}
              className={`absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none ${
                active ? "opacity-100" : "opacity-0"
              }`}
            >
              {product.thumbnail_url ? (
                <Image
                  src={product.thumbnail_url}
                  alt={active ? product.name : ""}
                  fill
                  preload={priority && i === 0}
                  loading={priority && i === 0 ? undefined : "lazy"}
                  quality={92}
                  sizes="(min-width: 1024px) 38vw, (min-width: 640px) 68vw, 92vw"
                  className="object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <ImagePlaceholder label={product.name} />
              )}
            </div>
          );
        })}

        {/* Overlay editorial */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/72 via-black/20 to-black/10" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
        <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/5" />

        {/* Label atas */}
        <div className="pointer-events-none absolute left-5 top-5">
          <div className="inline-flex items-center gap-3 bg-black/35 px-3 py-2 backdrop-blur-sm">
            <span className="h-px w-6 bg-white/85" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white">
              Featured Collection
            </span>
          </div>
        </div>

        {/* Caption bawah */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 sm:p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/85 [text-shadow:0_1px_10px_rgba(0,0,0,0.45)]">
            {main.category || "Koleksi"}
          </p>
          <p className="mt-2 max-w-[14rem] font-display text-2xl font-extrabold leading-[0.95] tracking-[-0.03em] text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.55)] sm:max-w-[16rem] sm:text-3xl">
            {main.name}
          </p>
        </div>
      </Link>

      {/* Progress halus */}
      {count > 1 && (
        <div className="pointer-events-none mt-5 flex items-center gap-2">
          {products.map((product, i) => (
            <span
              key={product.id}
              className={`h-px transition-all duration-500 ${
                i === (index % count) ? "w-8 bg-accent" : "w-4 bg-ink/20"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
