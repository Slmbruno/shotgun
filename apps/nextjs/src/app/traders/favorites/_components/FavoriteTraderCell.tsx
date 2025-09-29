import React, { useRef, useState } from "react"
import { Pencil } from "lucide-react"

import { useKolsDataQuery } from "@shotgun/hooks"
import { useUpdateFavoriteMutation } from "@shotgun/hooks/favorites"

import EmojiPickerDialog from "~/components/EmojiPickerDialog"
import { Image } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { Favorite } from "@shotgun/types/favorites"
import { formatAddress } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"

const FavoriteTraderCell = ({ favorite }: { favorite: Favorite }) => {
  const [isEditing, setIsEditing] = useState(false)
  const [openEmojiPicker, setOpenEmojiPicker] = useState(false)

  const { kols } = useKolsDataQuery(apiBaseUrl)

  const [inputValue, setInputValue] = useState(
    favorite.name ?? kols[favorite.wallet]?.name ?? "Rename Wallet"
  )

  const inputRef = useRef<HTMLInputElement>(null)

  const { mutate: updateFavorite } = useUpdateFavoriteMutation(apiBaseUrl, { type: favorite.type })

  const onBlur = () => {
    const newName = inputValue.trim()

    if (newName && newName !== "Rename Wallet" && newName !== favorite.name) {
      updateFavorite({ id: favorite._id, name: newName, extra: favorite.extra })
    }

    setIsEditing(false)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.currentTarget.blur()
      setIsEditing(false)
    }
  }

  const onEditClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()

    if (!isEditing) {
      setTimeout(() => inputRef.current?.focus(), 0)
    } else {
      setTimeout(() => inputRef.current?.blur(), 0)
    }

    setIsEditing(!isEditing)
  }

  const kol = kols[favorite.wallet]

  return (
    <div className="flex flex-1 items-center gap-2.5">
      {kol ? (
        <Image src={kol.avatar} alt={kol.name} width={20} height={20} className="rounded-full" />
      ) : (
        <>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="cursor-pointer text-base" onClick={() => setOpenEmojiPicker(true)}>
                {favorite.extra.emoji}
              </span>
            </TooltipTrigger>
            <TooltipContent>Change emoji</TooltipContent>
          </Tooltip>

          <EmojiPickerDialog
            onSubmit={(emoji) => {
              updateFavorite({
                id: favorite._id,
                name: favorite.name,
                extra: { ...favorite.extra, emoji },
              })
            }}
            open={openEmojiPicker}
            setOpen={setOpenEmojiPicker}
          />
        </>
      )}

      <input
        ref={inputRef}
        className="overflow-hidden bg-transparent text-[12px] text-ellipsis whitespace-nowrap outline-none group-hover:underline focus:border-b"
        title="My Wallet"
        disabled={!isEditing}
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        style={{ width: 64 }}
      />

      <Tooltip>
        <TooltipTrigger asChild>
          <button onClick={onEditClick}>
            <Pencil className="stroke-foreground-tertiary" size={12} />
          </button>
        </TooltipTrigger>
        <TooltipContent>Edit wallet name</TooltipContent>
      </Tooltip>

      <div className="flex items-center gap-1.5">
        <p className="text-foreground-tertiary text-xs">{formatAddress(favorite.wallet)}</p>
        <CopyButton text={favorite.wallet} size={12} />
      </div>
    </div>
  )
}

export default FavoriteTraderCell
