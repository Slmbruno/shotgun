import React from "react"

import { Input } from "~/components/ui"

import { cn } from "@shotgun/utils"

interface ClickableInputProps extends React.ComponentProps<typeof Input> {
  onInputClick?: () => void
  editMode?: boolean
}

const ClickableInput = React.forwardRef<HTMLInputElement, ClickableInputProps>(
  ({ onInputClick, editMode = false, className, ...props }, ref) => {
    return (
      <Input
        ref={ref}
        {...props}
        readOnly={!editMode}
        onClick={onInputClick}
        className={cn(
          "cursor-pointer text-base disabled:opacity-100",
          !editMode && "pointer-events-auto",
          className
        )}
        style={{
          pointerEvents: editMode ? "auto" : "auto",
        }}
      />
    )
  }
)

ClickableInput.displayName = "ClickableInput"

export default ClickableInput
