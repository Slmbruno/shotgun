"useClient"

import React, { MouseEvent, useMemo } from "react"
import { Star } from "lucide-react"
import { toast } from "sonner"

import useAddFavoritesListMutation from "../../hooks/favorites/useAddFavoritesListMutation"
import useAddUserToFavoritesListMutation from "../../hooks/favorites/useAddUserToFavoritesListMutation"
import useDeleteUserToFavoritesListMutation from "../../hooks/favorites/useDeleteUserToFavoritesListMutation"
import useGetFavoritesList from "../../hooks/favorites/useGetFavoritesList"

import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { useSettingsStore } from "~/stores"
import { cn } from "~/utils"

type Props = {
  traderAddress: string
  size?: number
}

const FavoritesButton = ({ traderAddress, size = 20 }: Props) => {
  const wallet = useSettingsStore((s) => s.wallet)

  const { data: favoritesList } = useGetFavoritesList()

  const { mutateAsync: createListMutation } = useAddFavoritesListMutation()
  const { mutateAsync: addUserToFavoritesListMutation } = useAddUserToFavoritesListMutation()
  const { mutateAsync: deleteUserToFavoritesListMutation } = useDeleteUserToFavoritesListMutation()

  const { isFavorite, listId } = useMemo(() => {
    if (!favoritesList || favoritesList.length === 0) {
      return {
        listId: "",
        isFavorite: false,
      }
    }

    return {
      listId: favoritesList[0].id,
      isFavorite: favoritesList.some(({ list_users }) =>
        list_users.some((address) => address === traderAddress)
      ),
    }
  }, [favoritesList, traderAddress])

  const handleFavoritesClick = async (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()

    if (!wallet) {
      toast.info("Connect a wallet to proceed!")
      return
    }

    if (isFavorite) {
      await deleteUserToFavoritesListMutation({ address: traderAddress, list_id: listId })

      return
    }

    if (!favoritesList || favoritesList?.length === 0) {
      await createListMutation({ name: "New List", favWalletAddress: traderAddress })
      return
    }

    await addUserToFavoritesListMutation({ address: traderAddress, list_id: listId })
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button className={"group"} onClick={(e) => handleFavoritesClick(e)}>
          <Star
            size={size}
            className={cn("stroke-text-muted group-hover:stroke-primary", {
              ["fill-primary-light stroke-primary-light"]: isFavorite,
            })}
          />
        </button>
      </TooltipTrigger>

      <TooltipContent>
        <p>{isFavorite ? "Remove" : "Add"} Favorite</p>
      </TooltipContent>
    </Tooltip>
  )
}

export default FavoritesButton
