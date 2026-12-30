import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export const buttonVariants = cva(
  "group/button inline-flex items-center justify-center gap-2.5 rounded-md font-heading font-bold transition-[background-color,border-color,color,box-shadow,transform] duration-200 active:translate-y-px disabled:pointer-events-none disabled:opacity-60 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-fire text-white shadow-sm hover:bg-fire-dark hover:shadow-md",
        outlineLight: "border-2 border-white/85 text-white hover:bg-white hover:text-deep",
        outline: "border border-[#b6c6d3] bg-white text-deep hover:border-navy hover:bg-mist",
        navy: "bg-navy text-white hover:bg-deep",
        ghost: "text-deep hover:bg-mist",
        danger: "border border-fire/40 bg-white text-fire-dark hover:bg-fire hover:text-white",
      },
      size: {
        sm: "min-h-10 px-3.5 py-2 text-sm",
        md: "min-h-11 px-5 py-2.5 text-[0.9375rem]",
        lg: "min-h-13 px-7 py-3.5 text-base",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonProps = React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { loading?: boolean };

export function Button({ className, variant, size, loading, disabled, children, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}
