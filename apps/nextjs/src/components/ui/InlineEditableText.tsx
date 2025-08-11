import { useState } from "react"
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

  const handleSave = () => {
    setIsEditing(false)

    if (name.trim() !== "") {
      onUpdate(name)
    } else {
      setName(text)
    }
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
          autoFocus
          value={name}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          onChange={(e) => setName(e.target.value)}
          className="rounded-sm bg-transparent focus:outline-hidden"
        />
      ) : (
        <p className={cn("", className)}>{text}</p>
      )}

      <button onClick={() => setIsEditing(true)} disabled={disabled}>
        <Pen
          size={12}
          className="stroke-foreground-tertiary hover:stroke-white disabled:opacity-50"
        />
      </button>
    </div>
  )
}

export default InlineEditableText
