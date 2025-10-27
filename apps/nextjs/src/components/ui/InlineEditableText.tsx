import { useRef, useState } from "react"
import { Pen } from "lucide-react" // Ensure you have Lucide installed or replace with your icon

import { cn } from "@shotgun/utils"

type Props = {
  text: string
  onUpdate: (name: string) => void
  className?: string
  disabled?: boolean
}

const InlineEditableText = ({ text, onUpdate, className, disabled }: Props) => {
  const [name, setName] = useState(text)
  const [isEditing, setIsEditing] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const openKeyboard = () => {
    const el = inputRef.current

    if (!el) return

    el.focus()

    try {
      const len = el.value.length
      el.setSelectionRange(len, len)
    } catch (error) {
      console.error(error)
    }
  }

  const handleEdit = () => {
    setIsEditing(true)
    setTimeout(() => openKeyboard(), 0)
  }

  const handleSave = () => {
    setIsEditing(false)
    onUpdate(name)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSave()
    }

    if (e.key === "Escape") {
      setIsEditing(false)
      setName(text)
    }
  }

  return (
    <div className="flex items-center gap-2">
      {isEditing ? (
        <input
          ref={inputRef}
          value={name}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          onChange={(e) => setName(e.target.value)}
          className="rounded-sm bg-transparent underline focus:outline-hidden"
        />
      ) : (
        <p className={cn("", className)}>{name}</p>
      )}

      <button onClick={handleEdit} disabled={disabled}>
        <Pen
          size={12}
          className="stroke-foreground-tertiary hover:stroke-white disabled:opacity-50"
        />
      </button>
    </div>
  )
}

export default InlineEditableText
