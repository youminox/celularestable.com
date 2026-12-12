"use client";

import { useEffect } from "react";

/**
 * 60fps UI effects inspired by prunex1.com:
 * - [data-reveal] & .split viewport entrance via IntersectionObserver
 * - .spot radial cursor spotlight
 * - [data-magnetic] subtle pointer attraction on fine-pointer devices
 */
export default function ClientEffects() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px" }
    );

    const scan = () => {
      document
        .querySelectorAll("[data-reveal]:not(.is-in), .split:not(.is-in)")
        .forEach((el) => io.observe(el));
    };
    scan();

    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    const fine =
      window.matchMedia("(pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let magnet: HTMLElement | null = null;

    const onMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const spot = target?.closest?.(".spot") as HTMLElement | null;
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${e.clientX - r.left}px`);
        spot.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      if (!fine) return;
      const mag = target?.closest?.("[data-magnetic]") as HTMLElement | null;
      if (magnet && magnet !== mag) {
        magnet.style.transform = "";
        magnet = null;
      }
      if (mag) {
        const r = mag.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        mag.style.transform = `translate3d(${x * 0.18}px, ${y * 0.24}px, 0)`;
        magnet = mag;
      }
    };

    const onLeave = () => {
      if (magnet) magnet.style.transform = "";
      magnet = null;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return null;
}
