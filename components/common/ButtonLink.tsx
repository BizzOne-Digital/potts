import type { VariantProps } from "class-variance-authority";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

type Props = React.ComponentProps<typeof Link> & VariantProps<typeof buttonVariants> & { arrow?: boolean };

export function ButtonLink({ className, variant, size, arrow, children, ...props }: Props) {
  return (
    <Link className={cn(buttonVariants({ variant, size }), className)} {...props}>
      {children}
      {arrow ? <ArrowRight className="size-[1.15em] transition-transform duration-200 group-hover/button:translate-x-1" aria-hidden /> : null}
    </Link>
  );
}
