import React, { useImperativeHandle } from "react"

import { Input } from "~/components/ui"

import { cn } from "@shotgun/utils"

interface ClickableInputProps extends React.ComponentProps<typeof Input> {
  onInputClick?: () => void
  editMode?: boolean
}

const ClickableInput = React.forwardRef<HTMLInputElement, ClickableInputProps>(
  ({ onInputClick, editMode = false, className, ...props }, ref) => {
    const innerRef = React.useRef<HTMLInputElement>(null)

    useImperativeHandle(ref, () => innerRef.current!)

    const openKeyboard = () => {
      const el = innerRef.current

      if (!el) return

      el.focus()

      try {
        const len = el.value.length
        el.setSelectionRange(len, len)
      } catch (error) {
        console.error(error)
      }
    }

    return (
      <Input
        ref={innerRef}
        {...props}
        readOnly={!editMode}
        onClick={() => {
          onInputClick?.()
          if (editMode) openKeyboard()
        }}
        onTouchEnd={() => {
          onInputClick?.()
          if (editMode) openKeyboard()
        }}
        onMouseDown={() => {
          if (editMode) openKeyboard()
        }}
        inputClassname="text-base! lg:text-sm!"
        className={cn(
          "cursor-pointer disabled:opacity-100",
          !editMode && "pointer-events-auto",
          className
        )}
      />
    )
  }
)

ClickableInput.displayName = "ClickableInput"

export default ClickableInput
