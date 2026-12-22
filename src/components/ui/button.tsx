import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F8FC] disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-[#FF6B00] to-[#FF8A1F] text-white shadow-[0_10px_24px_-8px_rgba(255,107,0,0.55)] hover:shadow-[0_14px_30px_-8px_rgba(255,107,0,0.68)] hover:brightness-[1.04] active:scale-[0.98]",
        secondary:
          "bg-white/90 text-slate-800 border border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.05)] hover:bg-white hover:border-slate-300 hover:shadow-[0_6px_16px_-6px_rgba(15,23,42,0.12)] backdrop-blur-md active:scale-[0.98]",
        outline:
          "border border-slate-200/90 bg-white/70 text-slate-700 hover:bg-orange-50/70 hover:text-orange-700 hover:border-orange-300/80 active:scale-[0.98]",
        ghost:
          "text-slate-600 hover:bg-slate-100/90 hover:text-slate-900",
        destructive:
          "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-6 text-sm font-semibold",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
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
