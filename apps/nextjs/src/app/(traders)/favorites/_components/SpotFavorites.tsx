"use client"

import { Compass, Star } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import SpotTable from "../../spot/_components/SpotTable"
import Card from "~/components/Card"
import { Image } from "~/components/ui"

import mockdata from "../mockdata.json"
import mockdata2 from "../mockdata2.json"
import FavoritesMenu from "./FavoritesMenu"

const SpotFavorites = () => {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="flex min-h-0 flex-1 gap-2">
      <SpotTable data={mockdata} isLoading={false} />

      <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
        <Card title="My Lists" className="min-h-0 flex-1" Icon={Star}>
          <FavoritesMenu />
        </Card>

        <Card title="Top Buys (7d)" className="min-h-0 flex-1" Icon={Compass}>
          {mockdata2.map((token) => (
            <div className="flex justify-between px-4 py-2">
              <div className="flex items-center gap-3">
                <Image className="size-5 rounded-full" src={token.token.image} />
                <p>{token.token.denom}</p>
              </div>

              <div className="text-end">
                <p>{formatCurrency(token.buy_avg_amount)}</p>
                <p className="text-muted-foreground">251 Traders</p>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}

export default SpotFavorites
