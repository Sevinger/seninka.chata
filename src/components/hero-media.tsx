"use client";

import { motion, type MotionValue } from "framer-motion";
import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { fotkaHero } from "@/lib/content";

const motionQuery = "(prefers-reduced-motion: reduce)";
const preference = () => window.matchMedia(motionQuery).matches;
const subscribe = (update: () => void) => {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
};

export function HeroMedia({ y }: { y: MotionValue<string> }) {
  const reduce = useSyncExternalStore(subscribe, preference, () => true);
  const [pripraveno,setPripraveno]=useState(false);
  return (
    <>
      <motion.div style={{ y }} className="absolute inset-0 overflow-hidden bg-smrk sm:bottom-[-7%]">
        <Image src={fotkaHero.src ?? "/fotky/hero.webp"} alt="" fill preload sizes="100vw" className="object-cover" />
        {!reduce ? <video className="seninka-hero-video absolute inset-0 h-full w-full object-cover"
          style={{opacity:pripraveno?1:0}} onPlaying={()=>setPripraveno(true)} onError={()=>setPripraveno(false)}
          muted playsInline autoPlay preload="none" aria-hidden="true">
          <source src="/video/seninka-teaser-mobile.mp4" media="(max-width: 767px)" type="video/mp4"/>
          <source src="/video/seninka-teaser-desktop.mp4" type="video/mp4"/>
        </video> : null}
        <div className="seninka-hero-shade pointer-events-none absolute inset-0" aria-hidden="true" />
      </motion.div>
      <svg className="seninka-hero-map pointer-events-none absolute text-papir" viewBox="0 0 640 430" fill="none" aria-hidden="true">
        <path className="seninka-map-contour" d="M47 441C16 374 97 319 163 298c84-26 94-88 93-132-3-63 26-101 82-117 88-25 190 36 283 16m-581 340c5-39 61-74 129-97 105-35 111-100 110-141-2-50 26-78 62-89 95-30 170 39 300 11M75 433c13-34 51-65 115-86 110-37 117-109 116-160-2-42 12-73 51-85 79-25 172 49 293 10M127 431c21-26 53-45 87-57 96-36 125-97 121-178-1-31 16-58 44-64 75-16 150 56 258 13M190 426c39-15 80-31 107-64 46-55 56-94 59-152 3-37 18-51 52-48 59 7 125 48 235 9M270 432c68-32 99-111 109-211 4-42 34-40 65-28 60 25 139 22 199 1" />
        <path className="seninka-map-trail" pathLength="1" d="M84 348c66-12 75-54 116-57 45-3 72 5 107-19 31-21 29-65 72-83 39-16 58 3 98-10 33-11 60-44 97-47" />
        <rect className="seninka-map-marker" x="569" y="127" width="10" height="10" transform="rotate(45 574 132)" fill="currentColor" />
      </svg>
    </>
  );
}
