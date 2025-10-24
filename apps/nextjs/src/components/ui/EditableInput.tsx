import React, { useEffect, useRef, useState } from "react"
import { Pencil } from "lucide-react"
import { toast } from "sonner"

import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { cn } from "@shotgun/utils"

interface EditableInputProps {
  value: string
  onUpdate: (newValue: string) => void
  placeholder?: string
  emptyErrorMessage?: string
  maxWidth?: number
  minWidth?: number
  className?: string
  disabled?: boolean
}

const EditableInput = ({
  value,
  onUpdate,
  placeholder = "Rename Wallet",
  emptyErrorMessage = "Name cannot be empty",
  maxWidth = 100,
  minWidth = 16,
  className = "",
  disabled = false,
}: EditableInputProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const [inputValue, setInputValue] = useState(value)

  const inputRef = useRef<HTMLInputElement>(null)

  const handleBlur = () => {
    const newValue = inputValue.trim()

    if (!newValue) {
      toast.error(emptyErrorMessage)
      setInputValue(value)
      setIsEditing(false)
      return
    }

    if (newValue !== placeholder && newValue !== value) {
      onUpdate(newValue)
    }

    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.currentTarget.blur()
      setIsEditing(false)
    }
  }

  const handleEditClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()

    if (!isEditing) {
      setIsEditing(true)
      // Focus synchronously on iOS - setTimeout breaks the user interaction chain
      inputRef.current?.focus()
    } else {
      inputRef.current?.blur()
      setIsEditing(false)
    }
  }

  // Update local state when external value changes
  useEffect(() => {
    setInputValue(value)
  }, [value])

  return (
    <div className="flex items-center gap-0.5">
      <input
        ref={inputRef}
        className={cn(
          "truncate bg-transparent text-base outline-none focus:cursor-text! focus:border-b lg:text-xs",
          className
        )}
        title={placeholder}
        disabled={!isEditing || disabled}
        type="text"
        value={inputValue}
        data-resize-observer="true"
        onChange={(e) => setInputValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        style={{ width: Math.min(Math.max(inputValue.length * 8, minWidth), maxWidth) }}
      />

      <Tooltip>
        <TooltipTrigger asChild>
          <button onClick={handleEditClick} disabled={disabled}>
            <Pencil className="stroke-foreground-tertiary" size={12} />
          </button>
        </TooltipTrigger>
        <TooltipContent>Edit name</TooltipContent>
      </Tooltip>
    </div>
  )
}

export default EditableInput
