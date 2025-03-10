import { useState } from "react"
import { Edit } from "lucide-react" // Ensure you have Lucide installed or replace with your icon

type Props = {
  text: string
  onUpdate: (name: string) => void
}
const InlineEditableText = ({ text, onUpdate }: Props) => {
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
          className="rounded bg-transparent focus:outline-none"
        />
      ) : (
        <p className="leading-none">{text}</p>
      )}

      <button onClick={() => setIsEditing(true)}>
        <Edit size={16} className="stroke-muted-foreground hover:stroke-white" />
      </button>
    </div>
  )
}

export default InlineEditableText
