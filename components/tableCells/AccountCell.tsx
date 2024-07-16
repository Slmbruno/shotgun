'use client'

import { MouseEvent, useMemo } from 'react'
import Identicon from 'react-identicons'
import { Copy, Star } from 'lucide-react'

import useGetUserAccount from '../../app/traders/Favorites/useGetUserAccount'
import useGetFavoritesList from '../../app/traders/Favorites/useGetFavoritesList'
import useCreateUserMutation from '../../app/traders/Favorites/useCreateUserMutation'
import useAddFavoritesListMutation from '../../app/traders/Favorites/useAddFavoritesListMutation'
import useAddUserToFavoritesListMutation from '../../app/traders/Favorites/useAddUserToFavoritesListMutation'
import useDeleteUserToFavoritesListMutation from '../../app/traders/Favorites/useDeleteUserToFavoritesListMutation'

import { Image, ImagesStack } from '../ui'
import { Popover, PopoverTrigger } from '../ui/Popover'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/Tooltip'

import { TraderStats } from '../../types'
import { cn, copyClipboard } from '../../utils'
import { useSettingsStore } from '../../stores'
import { MARKETS } from '../../constants/markets'
import { formatAddress } from '../../utils/format'
import { toast } from 'sonner'

type Props = {
  data: TraderStats
}

const AccountCell = ({ data }: Props) => {
  // const [inputValue, setInputValue] = useState('')

  const wallet = useSettingsStore((s) => s.wallet)
  const { data: favoritesList } = useGetFavoritesList()

  const { mutateAsync: ceateUserMutation } = useCreateUserMutation()
  const { mutateAsync: createListMutation } = useAddFavoritesListMutation()
  const { mutateAsync: addUserToFavoritesListMutation } = useAddUserToFavoritesListMutation()
  const { mutateAsync: deleteUserToFavoritesListMutation } = useDeleteUserToFavoritesListMutation()

  const { data: userAccountData } = useGetUserAccount()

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
        list_users.some((address) => address === data.wallet_address)
      ),
    }
  }, [data.wallet_address, favoritesList])

  const handleFavoritesClick = async (e: MouseEvent<HTMLButtonElement>, address: string) => {
    e.stopPropagation()

    if (!wallet) {
      toast('Connect a wallet to proceed!')
      return
    }

    if (isFavorite) {
      await deleteUserToFavoritesListMutation({
        address: address,
        list_id: listId,
      })

      return
    }

    if (!favoritesList || favoritesList?.length === 0) {
      if (!userAccountData) await ceateUserMutation()

      console.log('address', address)

      await createListMutation({ name: 'New List', favWalletAddress: address })
      return
    }

    await addUserToFavoritesListMutation({
      address: address,
      list_id: listId,
    })
  }

  return (
    <div className="relative flex items-center gap-3">
      {isFavorite ? (
        <Popover>
          <PopoverTrigger
            /*  disabled={!wallet}
            onClick={(e) => e.stopPropagation()} */
            asChild
            // disabled
            onClick={(e) => handleFavoritesClick(e, data.wallet_address)}
          >
            <button className="group">
              <Star
                size={16}
                className={cn('stroke-text-secondary group-hover:stroke-primary', {
                  ['fill-primary-light stroke-primary-light']: isFavorite,
                })}
              />
            </button>
          </PopoverTrigger>
          {/* <PopoverContent align="start">
            <p>Add to Favorites</p>
            <Input
              inputSize="small"
              placeholder="Find a list"
              value={inputValue}
              className=""
              onChange={(e) => setInputValue(e.target.value)}
            />

            <button
              onClick={(e) => e.stopPropagation()}
              className="flex w-full items-center gap-4 p-2 hover:bg-hover-surface1"
            >
              <Plus size={16} className="stroke-text-secondary" />
              <p>New List</p>
            </button>

            <div className="flex flex-col">
              {favoritesList
                ?.filter((list) =>
                  inputValue === ''
                    ? true
                    : list.name.toLowerCase().includes(inputValue.toLowerCase())
                )
                .map((list) => (
                  <button
                    key={list.id}
                    onClick={(e) => {
                      e.stopPropagation()
                      e.preventDefault()
                      list.list_users.includes(data.wallet_address)
                        ? deleteUserToFavoritesListMutation({ list_id: list.id, address: data.wallet_address })
                        : addUserToFavoritesListMutation({ list_id: list.id, address: data.wallet_address })
                    }}
                    className="flex items-center justify-between p-2 hover:bg-hover-surface1"
                  >
                    <p>{list.name}</p>
                    {list.list_users.includes(data.wallet_address) && (
                      <Check size={16} className="stroke-primary" />
                    )}
                  </button>
                ))}
            </div>
          </PopoverContent> */}
        </Popover>
      ) : (
        <Tooltip>
          <TooltipTrigger asChild>
            <button className="group" onClick={(e) => handleFavoritesClick(e, data.wallet_address)}>
              <Star
                size={16}
                className={cn('stroke-text-secondary group-hover:stroke-primary', {
                  ['fill-primary-light stroke-primary-light']: isFavorite,
                })}
              />
            </button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Add to Favorites</p>
          </TooltipContent>
        </Tooltip>
      )}

      <div className="relative grid size-8">
        <div className="size-8 shrink-0 place-items-center overflow-hidden rounded-full border border-background-surface3">
          <Identicon string={data.wallet_address} size={32} />
          {data.has_open_trade && (
            <div className="absolute right-0 top-0 size-3 rounded-full border border-border bg-profit-light" />
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              className="group flex items-center gap-2"
              onClick={(e) => {
                e.stopPropagation()
                copyClipboard(data.wallet_address)
              }}
            >
              <p className="text-text group-hover:text-text group-hover:underline">
                {formatAddress(data.wallet_address)}
              </p>
              <Copy className="stroke-text-muted group-hover:stroke-text-secondary" size={12} />
            </button>
          </TooltipTrigger>

          <TooltipContent>
            <p>Copy</p>
          </TooltipContent>
        </Tooltip>

        {data.protocol ? (
          <Image
            alt=""
            src={MARKETS[data.protocol]?.image}
            className="size-[14px] rounded-full border border-border-secondary"
          />
        ) : (
          <ImagesStack images={data.protocols.map((protocol) => MARKETS[protocol].image)} />
        )}
      </div>
    </div>
  )
}

export default AccountCell
