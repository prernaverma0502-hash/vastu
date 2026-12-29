import * as React from "react";
import { cn } from "@/lib/utils/cn";
import { TRADITION_META, type Tradition } from "@/lib/types/tradition";

interface PackageOrnateFrameProps {
  tradition: Tradition;
  children: React.ReactNode;
  className?: string;
}

/** Royal maroon & antique-gold paisley/floral corner ornament, mirrored into all 4 corners. */
function CornerPaisleyFiligree({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden
      className={cn("pointer-events-none h-9 w-9 sm:h-10 sm:w-10", className)}
    >
      {/* Deep maroon corner arch shield */}
      <path
        d="M2 15C2 7.82 7.82 2 15 2H34C28.2 5.2 24.4 9.2 21 14.2C17.2 19.8 11.4 25.2 2 30.5V15Z"
        fill="#681B2B"
        stroke="#C9A04A"
        strokeWidth="1.25"
      />
      {/* Paisley curl & floral scrollwork in antique gold */}
      <path
        d="M6 23.5C7.6 17 12.2 11.8 19.2 8.2C16.2 12.6 12.6 15.6 8.8 17C12.8 16.2 17.5 13.4 22.4 8.8"
        stroke="#EAD7A5"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      {/* Paisley teardrop */}
      <path
        d="M7.2 12.5C8 8.8 11 6.2 15 5.8C13.2 8.4 10.6 10.4 7.2 12.5Z"
        fill="#C9A04A"
        stroke="#EAD7A5"
        strokeWidth="0.6"
      />
      <circle cx="11.8" cy="11.6" r="1.4" fill="#FFF9ED" />
      <circle cx="27" cy="5.4" r="1.05" fill="#C9A04A" />
      <circle cx="5.4" cy="26.8" r="1.05" fill="#C9A04A" />
    </svg>
  );
}

/** Delicate temple-style hanging bell & dotted gold rail for left/right side borders. */
function SideTempleRail({ side }: { side: "left" | "right" }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-[3px]",
        side === "left" ? "left-[2px]" : "right-[2px]"
      )}
    >
      <span className="h-[2.5px] w-[2.5px] rounded-full bg-[#C9A04A]/80" />
      <span className="h-[2.5px] w-[2.5px] rounded-full bg-[#C9A04A]" />
      {/* Miniature hanging temple bell (desktop/tablet) */}
      <svg
        viewBox="0 0 12 18"
        fill="none"
        className="my-0.5 hidden h-5 w-3 sm:block"
      >
        <line x1="6" y1="0.5" x2="6" y2="4" stroke="#C9A04A" strokeWidth="1" />
        <circle cx="6" cy="4.3" r="1.1" fill="#C9A04A" />
        <path
          d="M6 5.2C3.8 5.4 3 7.6 2.6 10.8L1.8 12.6H10.2L9.4 10.8C9 7.6 8.2 5.4 6 5.2Z"
          fill="#EAD7A5"
          stroke="#681B2B"
          strokeWidth="0.75"
          strokeLinejoin="round"
        />
        <line x1="2.4" y1="12.6" x2="9.6" y2="12.6" stroke="#C9A04A" strokeWidth="1" />
        <circle cx="6" cy="14.4" r="1.15" fill="#C9A04A" stroke="#681B2B" strokeWidth="0.5" />
      </svg>
      {/* Compact lotus diamond dot on small mobile */}
      <span className="my-0.5 h-1.5 w-1.5 rotate-45 rounded-[1px] bg-[#C9A04A] sm:hidden" />
      <span className="h-[2.5px] w-[2.5px] rounded-full bg-[#C9A04A]" />
      <span className="h-[2.5px] w-[2.5px] rounded-full bg-[#C9A04A]/80" />
    </div>
  );
}

/** Decorative golden divider with a small centered lotus motif for card titles. */
export function LotusDivider({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("flex items-center justify-center gap-1.5 py-0.5", className)}
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C9A04A]/65 to-[#C9A04A]" />
      <svg viewBox="0 0 20 12" fill="none" className="h-3 w-5 shrink-0">
        <path
          d="M10 1.2C8.7 3.8 8.4 6 10 9C11.6 6 11.3 3.8 10 1.2Z"
          fill="#C9A04A"
          stroke="#681B2B"
          strokeWidth="0.55"
        />
        <path
          d="M10 9C7.4 8.5 5.4 7 4.4 4.8C6.8 5.1 8.5 6.4 10 9Z"
          fill="#EAD7A5"
          stroke="#C9A04A"
          strokeWidth="0.55"
        />
        <path
          d="M10 9C12.6 8.5 14.6 7 15.6 4.8C13.2 5.1 11.5 6.4 10 9Z"
          fill="#EAD7A5"
          stroke="#C9A04A"
          strokeWidth="0.55"
        />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C9A04A]/65 to-[#C9A04A]" />
    </div>
  );
}

/**
 * Reusable Royal Pooja & Vastu CSS/SVG ornamental border frame
 * inspired by luxury Indian wedding invitations & temple artwork.
 */
export function PackageOrnateFrame({
  tradition,
  children,
  className,
}: PackageOrnateFrameProps) {
  const isVastuOrHindu = tradition === "VASTU" || tradition === "HINDU";
  const showTraditionSymbol =
    tradition !== "UNIVERSAL" &&
    tradition !== "GLOBAL_CULTURAL" &&
    !isVastuOrHindu;
  const crestSymbol = isVastuOrHindu
    ? "ॐ"
    : TRADITION_META[tradition]?.symbol ?? "✦";

  return (
    <div
      className={cn(
        "relative flex h-full flex-1 flex-col bg-[#FFF9ED] px-[13px] pb-[18px] pt-[18px] sm:px-[15px]",
        className
      )}
    >
      {/* Royal Antique-Gold Outer Border + Thin Golden Inner Border */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[4px] rounded-[14px] border-[1.5px] border-[#C9A04A] shadow-[inset_0_0_10px_rgba(201,160,74,0.2)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[8px] rounded-[11px] border border-[#C9A04A]/55"
      />

      {/* 4 Symmetrical Deep-Maroon & Gold Paisley/Floral Corner Ornaments */}
      <CornerPaisleyFiligree className="absolute left-[3px] top-[3px] z-20" />
      <CornerPaisleyFiligree className="absolute right-[3px] top-[3px] z-20 -scale-x-100" />
      <CornerPaisleyFiligree className="absolute bottom-[3px] left-[3px] z-20 -scale-y-100" />
      <CornerPaisleyFiligree className="absolute bottom-[3px] right-[3px] z-20 -scale-x-100 -scale-y-100" />

      {/* Left & Right Thin Side Rails with Miniature Temple Bells */}
      <SideTempleRail side="left" />
      <SideTempleRail side="right" />

      {/* Top-Center Om / Tradition Crest Medallion */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[2px] z-30 flex -translate-x-1/2 items-center gap-1"
      >
        <svg viewBox="0 0 28 12" fill="none" className="h-3 w-7">
          <circle cx="3" cy="6" r="1.15" fill="#C9A04A" />
          <circle cx="7" cy="6" r="0.95" fill="#EAD7A5" />
          <path
            d="M11 6C15 5.4 20 3.2 26 2C22 5.4 18 7.4 11 6Z"
            fill="#C9A04A"
            stroke="#681B2B"
            strokeWidth="0.45"
          />
          <path
            d="M15 6.5C19 7.8 22.5 9 26 10C21.5 9.6 18 8.5 15 6.5Z"
            fill="#EAD7A5"
          />
        </svg>

        <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full border-[1.5px] border-[#C9A04A] bg-[#FFF9ED] text-[16px] font-bold leading-none text-[#681B2B] shadow-[0_2px_6px_rgba(104,27,43,0.24)]">
          {isVastuOrHindu || showTraditionSymbol ? (
            crestSymbol
          ) : (
            <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
              <path
                d="M8 2.2C6.4 4.8 6 7 8 10.2C10 7 9.6 4.8 8 2.2Z"
                fill="#C9A04A"
                stroke="#681B2B"
                strokeWidth="0.85"
              />
              <path
                d="M8 10.2C5.4 9.8 3.4 8.2 2.4 5.8C4.8 6 6.7 7.3 8 10.2Z"
                fill="#EAD7A5"
                stroke="#681B2B"
                strokeWidth="0.8"
              />
              <path
                d="M8 10.2C10.6 9.8 12.6 8.2 13.6 5.8C11.2 6 9.3 7.3 8 10.2Z"
                fill="#EAD7A5"
                stroke="#681B2B"
                strokeWidth="0.8"
              />
              <path d="M5 12.2H11" stroke="#681B2B" strokeWidth="1" strokeLinecap="round" />
            </svg>
          )}
        </span>

        <svg viewBox="0 0 28 12" fill="none" className="h-3 w-7 -scale-x-100">
          <circle cx="3" cy="6" r="1.15" fill="#C9A04A" />
          <circle cx="7" cy="6" r="0.95" fill="#EAD7A5" />
          <path
            d="M11 6C15 5.4 20 3.2 26 2C22 5.4 18 7.4 11 6Z"
            fill="#C9A04A"
            stroke="#681B2B"
            strokeWidth="0.45"
          />
          <path
            d="M15 6.5C19 7.8 22.5 9 26 10C21.5 9.6 18 8.5 15 6.5Z"
            fill="#EAD7A5"
          />
        </svg>
      </div>

      {/* Bottom-Center Gold Lotus Flourish */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[2px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-1"
      >
        <span className="h-[2.5px] w-[2.5px] rounded-full bg-[#C9A04A]/75" />
        <span className="h-[3px] w-[3px] rounded-full bg-[#C9A04A]" />
        <svg viewBox="0 0 44 14" fill="none" className="h-4 w-12">
          <path
            d="M2 10C8 9.2 13 7 17 8.5"
            stroke="#C9A04A"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path
            d="M42 10C36 9.2 31 7 27 8.5"
            stroke="#C9A04A"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path
            d="M22 1.8C20.2 5 19.8 7.6 22 11.2C24.2 7.6 23.8 5 22 1.8Z"
            fill="#C9A04A"
            stroke="#681B2B"
            strokeWidth="0.65"
          />
          <path
            d="M22 11.2C18.8 10.6 16.5 8.8 15.5 6.2C18.4 6.5 20.4 8 22 11.2Z"
            fill="#EAD7A5"
            stroke="#C9A04A"
            strokeWidth="0.65"
          />
          <path
            d="M22 11.2C25.2 10.6 27.5 8.8 28.5 6.2C25.6 6.5 23.6 8 22 11.2Z"
            fill="#EAD7A5"
            stroke="#C9A04A"
            strokeWidth="0.65"
          />
        </svg>
        <span className="h-[3px] w-[3px] rounded-full bg-[#C9A04A]" />
        <span className="h-[2.5px] w-[2.5px] rounded-full bg-[#C9A04A]/75" />
      </div>

      {/* Inner Framed Card Content */}
      <div className="relative z-10 flex flex-1 flex-col overflow-hidden rounded-xl border border-[#C9A04A]/45 bg-[#FFF9ED]">
        {children}
      </div>
    </div>
  );
}
