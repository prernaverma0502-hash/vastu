import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-pill text-sm font-medium transition-[transform,background-color,border-color,color,box-shadow] duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-gold text-brand-text font-semibold shadow-soft hover:-translate-y-[1px] hover:bg-brand-gold-light hover:shadow-soft-lg",
        secondary:
          "bg-brand-surface text-brand-green border border-brand-green/80 hover:border-brand-green hover:bg-brand-ivory",
        gold: "bg-brand-gold text-brand-text font-semibold shadow-soft hover:-translate-y-[1px] hover:bg-brand-gold-light hover:shadow-soft-lg",
        outlineGold:
          "border-2 border-brand-gold/80 bg-transparent text-brand-gold-light hover:bg-brand-gold/10",
        ghost: "text-brand-text hover:bg-brand-ivory/70 hover:text-brand-green",
        link: "text-brand-green underline-offset-4 hover:underline rounded-none px-0",
      },
      size: {
        default: "min-h-[44px] px-5 py-2",
        sm: "min-h-[38px] px-4 text-xs",
        lg: "min-h-[48px] px-7 text-base",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
