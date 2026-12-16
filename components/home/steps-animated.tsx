"use client";

import { motion, useReducedMotion } from "framer-motion";

type Step = { title: string; desc: string };

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Langkah "Cara kerja" yang tampil berurutan saat masuk viewport.
 * Saat pengguna meminta mengurangi gerak, semuanya langsung tampil.
 */
export function StepsAnimated({ steps }: { steps: Step[] }) {
  const reduce = useReducedMotion();
  const t = (duration: number, delay: number) =>
    reduce ? { duration: 0 } : { duration, delay, ease: EASE };

  return (
    <ol className="mt-10 grid grid-cols-3 gap-3 sm:mt-16 sm:gap-6 lg:gap-8">
      {steps.map((step, i) => {
        const base = i * 0.25;
        return (
          <motion.li
            key={step.title}
            className="group min-w-0"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
          >
            {/* garis atas: tergambar dari kiri ke kanan */}
            <motion.div
              aria-hidden
              className="h-px origin-left bg-ink/20"
              variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1 } }}
              transition={t(0.7, base)}
            />

            <div className="relative pt-4 sm:pt-7">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[9px] font-medium uppercase tracking-[0.18em] text-accent sm:text-[10px]">
                    Langkah
                  </p>
                  {/* angka: naik dari balik topeng */}
                  <div className="mt-2 overflow-hidden sm:mt-3">
                    <motion.span
                      className="block font-display text-4xl font-extrabold leading-none tracking-[-0.04em] text-ink sm:text-6xl"
                      variants={{ hidden: { y: "110%" }, show: { y: 0 } }}
                      transition={t(0.6, base + 0.2)}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </motion.span>
                  </div>
                </div>
                <span
                  aria-hidden
                  className="mt-1 hidden h-8 w-8 items-center justify-center border border-line text-muted transition-colors duration-300 group-hover:border-accent/40 group-hover:text-accent sm:inline-flex"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                </span>
              </div>

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  show: { opacity: 1, y: 0 },
                }}
                transition={t(0.6, base + 0.4)}
              >
                <h3 className="mt-5 font-display text-sm font-bold leading-snug tracking-[-0.01em] text-ink sm:mt-8 sm:text-xl">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-xs break-words text-[11px] leading-relaxed text-muted sm:mt-3 sm:text-sm">
                  {step.desc}
                </p>
              </motion.div>
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}
