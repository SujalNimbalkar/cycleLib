import Link from "next/link";
import type { VariantProps } from "class-variance-authority";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LinkButtonProps = React.ComponentProps<typeof Link> & VariantProps<typeof buttonVariants>;

/** A Next.js Link styled like <Button>. components/ui/button.tsx wraps a base-ui
 * primitive that uses a `render` prop (not `asChild`), so composing a real <Button>
 * around <Link> is awkward — styling the Link directly is simpler and just as correct. */
export function LinkButton({ className, variant, size, ...props }: LinkButtonProps) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
