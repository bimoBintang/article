"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { EmptyHero } from "./shared";
import type { HeroTemplateProps } from "./types";

const SWIPE_THRESHOLD = 40;
const SLIDE_DELAY_MS = 8000;
const MOTION_PREFERENCE = "(prefers-reduced-motion: reduce)";
const IMAGE_SIZES =
  "(min-width: 1280px) 327px, (min-width: 1024px) 27vw, (min-width: 720px) 376px, (min-width: 640px) calc(56vw - 27px), calc(56vw - 18px)";

const frameFocus =
  "focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ink";

function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia(MOTION_PREFERENCE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function prefersReducedMotion() {
  return window.matchMedia(MOTION_PREFERENCE).matches;
}

function wrap(position: number, count: number) {
  return ((position % count) + count) % count;
}

export function HeroCoverflow({ products, priority = true, autoPlay = true }: HeroTemplateProps) {
  const [position, setPosition] = useState(0);
  const [inView, setInView] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeToMotionPreference, prefersReducedMotion, () => false);
  const carousel = useRef<HTMLDivElement>(null);
  const productLink = useRef<HTMLAnchorElement>(null);
  const pointerStart = useRef<{ id: number; x: number; y: number } | null>(null);
  const suppressClick = useRef(false);

  const count = products.length;
  const rotationAvailable = autoPlay && count > 1 && !reducedMotion;
  const rotating = rotationAvailable && inView && !hovered && !focused && !touching && !paused;

  useEffect(() => {
    const element = carousel.current;
    if (!rotationAvailable || !element || typeof IntersectionObserver === "undefined") return;

    const threshold = 0.35;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.intersectionRatio >= threshold);
    }, { threshold });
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
          setPosition((current) => current === position ? current + 1 : current);
        }, SLIDE_DELAY_MS);
      }
    };

    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [rotating, position]);

  if (count === 0) return <EmptyHero />;

  const current = wrap(position, count);
  const activeProduct = products[current];
  // Keep adjacent positions mounted as cards cross the start/end of the product list.
  const offsets = count === 1 ? [0] : [-2, -1, 0, 1, 2];

  function step(direction: -1 | 1) {
    if (count < 2) return;
    setPosition((index) => index + direction);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (count < 2 || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      step(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary) return;
    suppressClick.current = false;
    if (count < 2 || event.pointerType === "mouse") return;
    pointerStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    setTouching(true);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = pointerStart.current;
    if (!start || event.pointerId !== start.id) return;
    pointerStart.current = null;
    setTouching(false);

    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) >= SWIPE_THRESHOLD && Math.abs(x) > Math.abs(y)) {
      suppressClick.current = true;
      step(x < 0 ? 1 : -1);
    }
  }

  return (
    <div
      ref={carousel}
      role="group"
      aria-label="Koleksi produk terbaru"
      aria-roledescription="karosel"
      className="relative mx-auto w-full max-w-2xl"
      onKeyDown={handleKeyDown}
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
    >
      {rotationAvailable && (
        <button
          type="button"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-20 focus:border focus:border-ink focus:bg-paper focus:px-3 focus:py-2 focus:text-sm focus:text-ink"
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? "Lanjutkan pergantian foto" : "Jeda pergantian foto"}
        </button>
      )}
      <div
        className="relative aspect-5/4 overflow-clip [touch-action:pan-y_pinch-zoom] select-none"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={(event) => {
          if (pointerStart.current?.id !== event.pointerId) return;
          pointerStart.current = null;
          setTouching(false);
        }}
        onClickCapture={(event) => {
          if (!suppressClick.current || event.detail === 0) return;
          suppressClick.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <div className="absolute inset-0 [perspective:1100px] [transform-style:preserve-3d]">
          {offsets.map((offset) => {
            const slot = position + offset;
            const product = products[wrap(slot, count)];
            const distance = Math.abs(offset);
            const centered = offset === 0;
            const visible = distance <= 1 && (count !== 2 || offset >= 0);
            const preload = priority && slot === 0;

            return (
              <div
                key={slot}
                aria-hidden={!visible || undefined}
                className="absolute left-1/2 top-1/2 aspect-4/5 w-[56%] bg-paper shadow-[0_18px_28px_-22px_rgba(0,0,0,0.35)] transition-[transform,opacity] duration-[1100ms] ease-[cubic-bezier(0.25,0.72,0.25,1)] motion-reduce:transition-none"
                style={{
                  opacity: centered ? 1 : visible ? 0.84 : 0,
                  pointerEvents: visible ? undefined : "none",
                  transform: `translate3d(${offset * 50 - 50}%, -50%, ${-distance * 72}px) rotateY(${-Math.sign(offset) * 24}deg) scale(${centered ? 1 : 0.86})`,
                }}
              >
                <div aria-hidden className="relative size-full">
                  {product.thumbnail_url ? (
                    <Image
                      src={product.thumbnail_url}
                      alt=""
                      fill
                      draggable={false}
                      preload={preload}
                      loading={preload ? undefined : "lazy"}
                      quality={85}
                      sizes={IMAGE_SIZES}
                      className="object-cover"
                    />
                  ) : (
                    <ImagePlaceholder label={product.name} />
                  )}
                </div>
                {visible && !centered && (
                  <button
                    type="button"
                    aria-label={`Tampilkan ${product.name}`}
                    tabIndex={-1}
                    className={`absolute inset-0 size-full cursor-pointer ${frameFocus}`}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={(event) => {
                      if (document.activeElement === event.currentTarget) {
                        productLink.current?.focus({ preventScroll: true });
                      }
                      setPosition(slot);
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
        <Link
          ref={productLink}
          href={`/produk/${activeProduct.slug}`}
          aria-label={`Lihat detail ${activeProduct.name}`}
          className={`absolute left-1/2 top-1/2 z-10 block aspect-4/5 w-[56%] -translate-x-1/2 -translate-y-1/2 ${frameFocus}`}
        />
      </div>

      <div className="min-h-18 min-w-0 border-t border-line pt-3 sm:min-h-21 sm:pt-4" aria-live={rotating ? "off" : "polite"} aria-atomic="true">
        {activeProduct.category && (
          <p className="truncate text-xs text-muted">{activeProduct.category}</p>
        )}
        <p className="line-clamp-2 text-sm font-semibold wrap-anywhere text-ink sm:text-base">{activeProduct.name}</p>
      </div>
    </div>
  );
}
