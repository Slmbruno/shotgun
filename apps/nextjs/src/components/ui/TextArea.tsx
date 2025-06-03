import React from "react"

import { cn } from "@shotgun/utils"

const TextArea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "border-border bg-background-surface1 placeholder:text-muted-foreground flex min-h-[80px] w-full resize-none rounded-[10px] border px-4 py-2 text-sm focus-visible:border-white focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
TextArea.displayName = "TextArea"

export default TextArea
