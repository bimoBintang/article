"use client";

import Image from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import {
  useEffect, useRef, useState, useSyncExternalStore,
  type KeyboardEvent, type PointerEvent,
} from "react";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import type { HeroTemplateProps } from "./types";

const SWIPE_THRESHOLD = 40;
const SLIDE_DELAY_MS = 2500;
const MOTION_PREFERENCE = "(prefers-reduced-motion: reduce)";
const IMAGE_SIZES =
  "(min-width: 1280px) 246px, (min-width: 1024px) calc(21vw - 24px), (min-width: 720px) 216px, (min-width: 640px) calc(32vw - 15px), (min-width: 472px) calc(32vw - 10px), calc(58vw - 19px)";
const PLACEHOLDER_CLASS = "bg-zinc-200 dark:bg-zinc-200 [&>span]:sr-only";

const carouselClass = "@container mx-auto w-full max-w-2xl";
const stageClass = "relative aspect-[1/0.97] @min-[440px]:aspect-5/3 lg:@min-[440px]:aspect-10/7";
const frameClass = "absolute left-1/2 top-1/2 aspect-2/3 w-[58%] rounded-[10px] @min-[940px]:w-[32%] lg:@min-[940px]:w-[42%]";
const cardClass = `${frameClass}
  pointer-events-none shadow-[0_8px_15px_-9px_rgb(0_0_0/0.35)]
  [transform:translate3d(calc(-50%_+_var(--coverflow-x)),-50%,var(--coverflow-depth))_scale(var(--coverflow-scale))]
  transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.25,0.72,0.25,1)] motion-reduce:transition-none`;

// Horizontal shifts from center, ordered by slot offset (-3 through 3).
const slotShiftClasses = [
  "[--coverflow-x:-156%] @min-[440px]:[--coverflow-x:-188%] lg:@min-[440px]:[--coverflow-x:-176%]",
  "[--coverflow-x:-104%] @min-[440px]:[--coverflow-x:-136%] lg:@min-[440px]:[--coverflow-x:-128%]",
  "[--coverflow-x:-58%] @min-[440px]:[--coverflow-x:-86%] lg:@min-[440px]:[--coverflow-x:-76%]",
  "[--coverflow-x:0%]",
  "[--coverflow-x:58%] @min-[440px]:[--coverflow-x:86%] lg:@min-[440px]:[--coverflow-x:76%]",
  "[--coverflow-x:104%] @min-[440px]:[--coverflow-x:136%] lg:@min-[440px]:[--coverflow-x:128%]",
  "[--coverflow-x:156%] @min-[440px]:[--coverflow-x:188%] lg:@min-[440px]:[--coverflow-x:176%]",
];
const depthClasses = [
  "[--coverflow-depth:0px] [--coverflow-scale:1]",
  "[--coverflow-depth:-16px] [--coverflow-scale:0.76] @min-[440px]:[--coverflow-scale:0.75]",
  "[--coverflow-depth:-32px] [--coverflow-scale:0.6]",
  "[--coverflow-depth:-48px] [--coverflow-scale:0.6]",
];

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

  if (count === 0) {
    return (
      <div className={carouselClass}>
        <div className={stageClass}>
          <ImagePlaceholder
            className={`${frameClass} ${PLACEHOLDER_CLASS} h-auto -translate-x-1/2 -translate-y-1/2 overflow-hidden`}
          />
        </div>
      </div>
    );
  }

  const current = wrap(position, count);
  const activeProduct = products[current];
  // Keep adjacent positions mounted as cards cross the start/end of the product list.
  const offsets = count === 1 ? [0] : [-3, -2, -1, 0, 1, 2, 3];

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
      className={`${carouselClass} relative`}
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
          aria-label={paused ? "Lanjutkan pergantian foto" : "Jeda pergantian foto"}
          className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:top-2 focus-visible:left-2 focus-visible:z-20 focus-visible:grid focus-visible:size-11 focus-visible:place-items-center focus-visible:rounded-full focus-visible:border focus-visible:border-ink focus-visible:bg-paper focus-visible:text-ink"
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
        </button>
      )}
      <div
        className={`${stageClass} overflow-visible [touch-action:pan-y_pinch-zoom] select-none`}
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
        <div className="absolute inset-0 perspective-[1200px] transform-3d">
          {offsets.map((offset) => {
            const slot = position + offset;
            const product = products[wrap(slot, count)];
            const distance = Math.abs(offset);
            const hidden = distance > 2
              || (offset === -1 && count === 2)
              || (distance === 2 && (count < 4 || (count === 4 && offset < 0)));
            const selectable = distance === 1 && !hidden;
            const preload = priority && slot === 0;
            const visibilityClass = hidden ? "opacity-0" : distance === 2 ? "opacity-0 @min-[440px]:opacity-100" : "";

            return (
              <div
                key={slot}
                data-distance={distance}
                data-hidden={hidden || undefined}
                aria-hidden={!selectable || undefined}
                className={`${cardClass} ${slotShiftClasses[offset + 3]} ${depthClasses[distance]} ${visibilityClass}`}
              >
                <div
                  aria-hidden
                  className="relative size-full overflow-hidden rounded-[inherit] bg-paper"
                >
                  {product.thumbnail_url ? (
                    <Image
                      src={product.thumbnail_url}
                      alt=""
                      fill
                      draggable={false}
                      preload={preload}
                      loading={preload ? undefined : "lazy"}
                      quality={85}
                      sizes={priority ? IMAGE_SIZES : "224px"}
                      className="object-cover"
                    />
                  ) : (
                    <ImagePlaceholder label={product.name} className={PLACEHOLDER_CLASS} />
                  )}
                </div>
                {selectable && (
                  <button
                    type="button"
                    aria-label={`Tampilkan ${product.name}`}
                    tabIndex={-1}
                    className={`pointer-events-auto absolute inset-0 size-full cursor-pointer rounded-[inherit] ${frameFocus}`}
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
          className={`${frameClass} z-10 block -translate-x-1/2 -translate-y-1/2 ${frameFocus}`}
          />
      </div>
    </div>
  );
}
