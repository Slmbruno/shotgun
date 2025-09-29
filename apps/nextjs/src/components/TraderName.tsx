import React, { useMemo } from "react"

import { useKolsDataQuery } from "@shotgun/hooks"
import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"

import { TraderType } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"

type Props = {
  address: string
  type: TraderType
  className?: string
  cap?: number
}

const TraderName = ({ address, type, cap = 3, className = "" }: Props) => {
  const favoritesQuery = useGetAllFavoritesQuery(apiBaseUrl, { type })

  const { kols } = useKolsDataQuery(apiBaseUrl)

  const favoriteUser = useMemo(() => {
    return favoritesQuery.data?.find((t) => t.wallet === address)
  }, [address, favoritesQuery.data])

  const name = useMemo(() => {
    if (favoriteUser?.name) return favoriteUser.name

    if (kols[address]) return kols[address].name

    return formatAddress(address, cap)
  }, [favoriteUser, address, cap, kols])

  return (
    <span className={cn("truncate", className, { "text-primary-yellow": favoriteUser })}>
      {name}
    </span>
  )
}

export default TraderName
