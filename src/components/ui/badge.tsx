import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-orange-200/90 bg-orange-50 text-orange-700",
        secondary:
          "border-slate-200/90 bg-slate-100/80 text-slate-700",
        outline:
          "border-slate-200 bg-white/80 text-slate-700",
        success:
          "border-emerald-200/90 bg-emerald-50 text-emerald-700",
        info:
          "border-sky-200/90 bg-sky-50 text-sky-700",
        warning:
          "border-amber-200/90 bg-amber-50 text-amber-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
