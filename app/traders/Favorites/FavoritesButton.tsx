'useClient'

import React, { MouseEvent, useMemo } from 'react'
import { toast } from 'sonner'
import { Star } from 'lucide-react'

import useGetUserAccount from './useGetUserAccount'
import useGetFavoritesList from './useGetFavoritesList'
import useCreateUserMutation from './useCreateUserMutation'
import useAddFavoritesListMutation from './useAddFavoritesListMutation'
import useAddUserToFavoritesListMutation from './useAddUserToFavoritesListMutation'
import useDeleteUserToFavoritesListMutation from './useDeleteUserToFavoritesListMutation'

import { Tooltip, TooltipContent, TooltipTrigger } from '../../../components/ui/Tooltip'

import { cn } from '../../../utils'
import { useSettingsStore } from '../../../stores'

type Props = {
  traderAddress: string
  size?: number
}

const FavoritesButton = ({ traderAddress, size = 20 }: Props) => {
  const wallet = useSettingsStore((s) => s.wallet)

  const { data: favoritesList } = useGetFavoritesList()
  const { data: userAccountData } = useGetUserAccount()

  const { mutateAsync: ceateUserMutation } = useCreateUserMutation()
  const { mutateAsync: createListMutation } = useAddFavoritesListMutation()
  const { mutateAsync: addUserToFavoritesListMutation } = useAddUserToFavoritesListMutation()
  const { mutateAsync: deleteUserToFavoritesListMutation } = useDeleteUserToFavoritesListMutation()

  const { isFavorite, listId } = useMemo(() => {
    if (!favoritesList || favoritesList.length === 0) {
      return {
        listId: '',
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
      toast('Connect a wallet to proceed!')
      return
    }

    if (isFavorite) {
      await deleteUserToFavoritesListMutation({ address: traderAddress, list_id: listId })

      return
    }

    if (!favoritesList || favoritesList?.length === 0) {
      if (!userAccountData) {
        await ceateUserMutation()
      }

      await createListMutation({ name: 'New List', favWalletAddress: traderAddress })
      return
    }

    await addUserToFavoritesListMutation({ address: traderAddress, list_id: listId })
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button className={'group p-[10px]'} onClick={(e) => handleFavoritesClick(e)}>
          <Star
            size={size}
            className={cn('stroke-text-muted group-hover:stroke-primary', {
              ['fill-primary-light stroke-primary-light']: isFavorite,
            })}
          />
        </button>
      </TooltipTrigger>

      <TooltipContent>
        <p>{isFavorite ? 'Remove' : 'Add'} Favorite</p>
      </TooltipContent>
    </Tooltip>
  )
}

export default FavoritesButton
