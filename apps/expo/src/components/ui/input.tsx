import type { TextInputProps } from "react-native"
import * as React from "react"
import { TextInput } from "react-native"

import { cn } from "@shotgun/utils"

const Input = React.forwardRef<React.ElementRef<typeof TextInput>, TextInputProps>(
  ({ className, placeholderClassName, ...props }, ref) => {
    return (
      <TextInput
        ref={ref}
        className={cn(
          "web:flex native:h-10 web:w-full web:py-2 native:text-lg native:leading-[1.25] web:ring-offset-background web:focus-visible:outline-none web:focus-visible:ring-2 web:focus-visible:ring-ring web:focus-visible:ring-offset-2 h-10 rounded-md border border-white/5 bg-background px-3 text-base text-foreground text-white file:border-0 file:bg-transparent file:font-medium placeholder:text-muted-foreground",
          props.editable === false && "web:cursor-not-allowed opacity-50",
          className
        )}
        placeholderClassName={cn("text-muted-foreground", placeholderClassName)}
        {...props}
      />
    )
  }
)

Input.displayName = "Input"

export { Input }
