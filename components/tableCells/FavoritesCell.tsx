import React from "react"
import { Check } from "lucide-react"

import FavoritesButton from "~/app/traders/components/FavoritesMenu/FavoritesButton"

import { useSettingsStore } from "../../stores"
import { TraderStats } from "../../types"

type Props = {
  data: TraderStats
}

const FavoritesCell = ({ data }: Props) => {
  const wallet = useSettingsStore((s) => s.wallet)

  if (wallet?.address === data.wallet_address)
    return (
      <div className="grid size-9 place-content-center">
        <div className="grid size-3 place-content-center rounded-full bg-primary">
          <Check className="size-4 stroke-background" />
        </div>
      </div>
    )

  {
    /*   <Popover>
          <PopoverTrigger asChild>
            <FavoritesButton traderAddress={data.wallet_address} size={16} />
          </PopoverTrigger>
        <PopoverContent align="start">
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
          </PopoverContent> 
        </Popover>*/
  }

  return <FavoritesButton traderAddress={data.wallet_address} size={16} />
}

export default FavoritesCell
