import React, { useCallback, useRef } from "react"

import { Input } from "~/components/ui"

import { cn } from "@shotgun/utils"

interface ClickableInputProps extends React.ComponentProps<typeof Input> {
  onInputClick?: () => void
  editMode?: boolean
}

const ClickableInput = React.forwardRef<HTMLInputElement, ClickableInputProps>(
  ({ onInputClick, editMode = false, className, ...props }, ref) => {
    const localRef = useRef<HTMLInputElement>(null)
    const inputRef = (ref as React.RefObject<HTMLInputElement>) || localRef

    const handleClick = useCallback(
      (e: React.MouseEvent<HTMLInputElement>) => {
        if (!editMode) {
          // Prevent default to avoid any readonly focus behavior
          e.preventDefault()
          onInputClick?.()
        } else {
          // In edit mode, allow normal input behavior
          onInputClick?.()
        }
      },
      [editMode, onInputClick]
    )

    const handleTouchEnd = useCallback(
      (e: React.TouchEvent<HTMLInputElement>) => {
        if (editMode && inputRef.current) {
          // Force focus on iOS after touch
          e.preventDefault()
          inputRef.current.focus()
          // Trigger click event for consistency
          inputRef.current.click()
        }
      },
      [editMode, inputRef]
    )

    return (
      <Input
        ref={inputRef}
        {...props}
        readOnly={!editMode}
        onClick={handleClick}
        onTouchEnd={handleTouchEnd}
        className={cn(
          "cursor-pointer text-base disabled:opacity-100",
          !editMode && "pointer-events-auto",
          className
        )}
        style={{
          pointerEvents: "auto",
        }}
      />
    )
  }
)

ClickableInput.displayName = "ClickableInput"

export default ClickableInput
