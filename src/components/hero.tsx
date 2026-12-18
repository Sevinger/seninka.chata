"use client";

import { useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";

import { HeroMedia } from "@/components/hero-media";
import { Tlacitko } from "@/components/tlacitko";
import { texty } from "@/lib/content";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reducedMotion = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reducedMotion ? ["0%", "0%"] : ["0%", "7%"]);

  return (
    <section ref={ref} className="na-tmavem relative isolate bg-smrk text-papir sm:flex sm:min-h-[96svh] sm:items-end">
      <div className="seninka-hero-stage relative isolate overflow-hidden sm:absolute sm:inset-0">
        <HeroMedia y={y} />
      </div>
      <div className="pointer-events-none relative mx-auto w-full max-w-[92rem] px-5 pb-12 pt-5 sm:px-8 sm:pb-24 sm:pt-28 lg:px-12 lg:pb-20">
        <div className="seninka-hero-copy pointer-events-auto w-fit max-w-full sm:max-w-[min(48rem,90%)]">
          <p className="udaj inline-flex w-fit items-center gap-2 border border-papir/40 bg-smrk/80 px-2.5 py-1.5 text-[.65rem] uppercase tracking-[.2em] text-papir">
            <span className="h-1.5 w-1.5 rotate-45 bg-papir" aria-hidden="true" />{texty.hero.stitek}
          </p>
          <h1 className="mt-4 max-w-[9ch] text-[clamp(3.2rem,12.5vw,9rem)] font-normal leading-[.9] tracking-[-.05em] text-papir sm:mt-6">{texty.hero.nadpis}</h1>
          <p className="mt-4 max-w-[34rem] text-base leading-relaxed text-papir/92 sm:mt-6 sm:text-lg">{texty.hero.podnadpis}</p>
          <p className="udaj mt-3 text-[.72rem] tracking-normal text-papir/85 sm:text-xs">{texty.hero.detail}</p>
          <div className="mt-6 sm:mt-8">
            <Tlacitko href="/objednavky" className="sen-button !bg-papir !text-smrk hover:!bg-kamen-tmavy">Vybrat termín <ArrowUpRight size={18} aria-hidden /></Tlacitko>
          </div>
        </div>
      </div>
    </section>
  );
}
