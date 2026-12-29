import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-pill border px-3 py-0.5 text-xs font-medium tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-brand-green text-brand-cream",
        secondary: "border-brand-border bg-brand-ivory text-brand-text",
        gold: "border-brand-gold/40 bg-brand-gold/15 text-brand-gold-dark",
        mint: "border-brand-mint-dark/60 bg-brand-mint text-brand-on-mint",
        outline: "border-brand-border text-brand-muted bg-transparent",
        HINDU: "border-[#D97706]/30 bg-[#FEF3C7] text-[#92400E]",
        ISLAMIC: "border-[#047857]/30 bg-[#D1FAE5] text-[#065F46]",
        JAIN: "border-[#B45309]/30 bg-[#FFEDD5] text-[#9A3412]",
        SIKH: "border-[#1D4ED8]/30 bg-[#DBEAFE] text-[#1E40AF]",
        BUDDHIST: "border-[#9333EA]/30 bg-[#F3E8FF] text-[#6B21A8]",
        CHRISTIAN: "border-[#4338CA]/30 bg-[#E0E7FF] text-[#3730A3]",
        JEWISH: "border-[#0369A1]/30 bg-[#E0F2FE] text-[#075985]",
        CHINESE: "border-[#BE123C]/30 bg-[#FFE4E6] text-[#9F1239]",
        GLOBAL_CULTURAL: "border-[#0F766E]/30 bg-[#CCFBF1] text-[#115E59]",
        VASTU: "border-brand-gold/40 bg-brand-ivory text-brand-gold-dark",
        FENG_SHUI: "border-brand-green/30 bg-brand-green/10 text-brand-green",
        UNIVERSAL: "border-brand-border bg-brand-surface text-brand-muted",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
