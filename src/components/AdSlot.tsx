"use client";

import { useEffect, useRef } from "react";
import { ADSENSE_CLIENT, AD_SLOT_ADAPTABLE, AD_SLOT_IN_ARTICLE } from "@/lib/site";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSlotProps {
  variant: "in-article" | "adaptable";
  className?: string;
}

/**
 * Verified numeric AdSense slot with IntersectionObserver lazy-push (boosts Active View Viewability).
 * Zero empty placeholder boxes, zero artificial min-height, collapses cleanly when unfilled (CLS = 0).
 */
export default function AdSlot({ variant, className = "" }: AdSlotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pushedRef = useRef(false);

  const isInArticle = variant === "in-article";
  const slot = isInArticle ? AD_SLOT_IN_ARTICLE : AD_SLOT_ADAPTABLE;

  useEffect(() => {
    if (pushedRef.current) return;

    const pushAd = () => {
      if (pushedRef.current) return;
      pushedRef.current = true;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // Ignore when blocked by browser/adblocker or already pushed
      }
    };

    const el = containerRef.current;
    if (typeof window !== "undefined" && "IntersectionObserver" in window && el) {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              pushAd();
              observer.disconnect();
              break;
            }
          }
        },
        { rootMargin: "250px" }
      );
      observer.observe(el);
      return () => observer.disconnect();
    }

    pushAd();
  }, []);

  return (
    <div ref={containerRef} className={`ad-slot-wrap my-6 w-full overflow-hidden ${className}`}>
      <ins
        className="adsbygoogle"
        style={{ display: "block", textAlign: isInArticle ? "center" : undefined }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format={isInArticle ? "fluid" : "auto"}
        {...(isInArticle
          ? { "data-ad-layout": "in-article" }
          : { "data-full-width-responsive": "true" })}
      />
    </div>
  );
}
