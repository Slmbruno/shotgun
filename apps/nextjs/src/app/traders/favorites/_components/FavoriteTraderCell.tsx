import React, { useState } from "react"
import { useRouter } from "next/navigation"

import { useKolsDataQuery } from "@shotgun/hooks"
import { useUpdateFavoriteMutation } from "@shotgun/hooks/favorites"

import EmojiPickerDialog from "~/components/EmojiPickerDialog"
import { Image } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import EditableInput from "~/components/ui/EditableInput"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { Favorite } from "@shotgun/types/favorites"
import { formatAddress } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"

const FavoriteTraderCell = ({ favorite }: { favorite: Favorite }) => {
  const [openEmojiPicker, setOpenEmojiPicker] = useState(false)

  const router = useRouter()

  const { kols } = useKolsDataQuery(apiBaseUrl)
  const { mutate: updateFavorite } = useUpdateFavoriteMutation(apiBaseUrl, { type: favorite.type })

  const handleUpdateName = (newName: string) => {
    updateFavorite({ id: favorite._id, name: newName, extra: favorite.extra })
  }

  const kol = kols[favorite.wallet]

  return (
    <div
      className="group/favorite flex flex-1 items-center gap-2.5 hover:cursor-pointer"
      onClick={() => {
        router.push(`/traders/spot/${favorite.wallet}`)
      }}
    >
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

      <EditableInput
        value={favorite.name ?? kol?.name ?? "Rename Wallet"}
        onUpdate={handleUpdateName}
        placeholder="Rename Wallet"
        emptyErrorMessage="Wallet name cannot be empty"
        className="group-hover/favorite:cursor-pointer group-hover/favorite:underline"
      />

      <div className="flex items-center gap-1.5">
        <p className="text-foreground-tertiary text-xs">{formatAddress(favorite.wallet)}</p>
        <CopyButton text={favorite.wallet} size={12} />
      </div>
    </div>
  )
}

export default FavoriteTraderCell
