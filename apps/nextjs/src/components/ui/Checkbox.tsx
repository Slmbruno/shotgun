"use client"

import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { Check } from "lucide-react"

import { cn } from "@shotgun/utils"

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "peer ring-offset-background size-4 shrink-0 rounded-sm border disabled:cursor-not-allowed disabled:opacity-50",
      "focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-hidden",
      "data-[state=checked]:border-primary/60 data-[state=checked]:text-primary data-[state=checked]:bg-transparent",
      "data-[state=unchecked]:border-input data-[state=unchecked]:bg-background/10",
      className
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator className={cn("grid size-full place-content-center text-current")}>
      <Check className="size-4" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
))
Checkbox.displayName = CheckboxPrimitive.Root.displayName

export default Checkbox
