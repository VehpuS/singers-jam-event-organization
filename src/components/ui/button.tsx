import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// shadcn/ui-style button. Every size keeps a 44px touch target.
export const buttonVariants = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-[14px] px-4 font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:opacity-90",
        ghost: "border border-border bg-transparent text-primary hover:bg-accent-soft",
        danger: "bg-bad text-white hover:opacity-90 dark:text-background",
        link: "min-h-11 px-0 text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "text-base",
        big: "w-full py-3.5 text-[17px]",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

export type ButtonProps = React.ComponentProps<"button"> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
