"use client"

import type { VariantProps } from "class-variance-authority"
import React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority"

import { cn } from "@shotgun/utils"

const buttonVariants = cva(
  // "focus-visible:ring-ring ring-offset-background inline-flex items-center justify-center rounded-md font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50",
  "focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "from-primary to-primary/80 text-background text-primary-foreground bg-gradient-to-b hover:opacity-90",
        secondary:
          "from-secondary to-secondary/80 text-secondary-foreground bg-gradient-to-b hover:opacity-90",
        "secondary/80":
          "from-secondary to-secondary/80 bg-gradient-to-b opacity-80 hover:opacity-90",
        destructive: "from-destructive to-destructive/80 bg-gradient-to-b hover:opacity-90",
        outline: "border-foreground/20 hover:bg-accent border",
        ghost: "hover:bg-foreground/[0.03]",
        link: "underline-offset-4 hover:underline",
        positive: "from-positive to-positive/80 bg-gradient-to-b hover:opacity-90",
        white: "bg-accent-foreground text-primary text-black",
      },
      size: {
        default: "h-9 gap-2 px-4 py-2",
        sm: "h-8 gap-1.5 px-3 py-2",
        lg: "h-12 px-8 py-2",
        icon: "size-9 p-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export default Button
export { buttonVariants }
