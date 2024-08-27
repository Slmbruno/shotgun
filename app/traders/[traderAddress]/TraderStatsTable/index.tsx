import React, { useState } from 'react'
import { useParams } from 'next/navigation'
import { parseAsStringEnum, useQueryState } from 'nuqs'

import { useIsDesktop } from '../../../../hooks'
import { useTierStatsQueries } from '../../hooks'

import {
  Select,
  SelectItem,
  SelectValue,
  SelectTrigger,
  SelectContent,
} from '../../../../components/ui/Select'
import { Skeleton } from '../../../../components/ui'
import { Cell, DurationCell } from '../../../../components/tableCells'

import { formatAmount } from '../../../../utils/format'
import { envEnabledProtocols } from '../../../../constants/markets'
import { Tier, TierStatsKeys, statsKeysLabelMap, tierLabelMap } from '../../../../types'

const tiers = Object.values(Tier)

interface TableRowProps {
  stat: TierStatsKeys
  standard?: boolean
  format?: boolean
  leverage?: boolean
  duration?: boolean
  percentage?: boolean
  colorCoded?: boolean
}

const TraderStatsTable = () => {
  const [selectedTier, setTier] = useState(Tier.TWO_MONTHS)
  const { traderAddress } = useParams<{ traderAddress: string }>()

  const isDesktop = useIsDesktop()

  const [protocol] = useQueryState('protocol', parseAsStringEnum(envEnabledProtocols))
  const { data, isLoading } = useTierStatsQueries(traderAddress, protocol)

  const TableRow = ({
    stat,
    standard = false,
    leverage = false,
    duration = false,
    format = true,
    colorCoded = true,
    percentage = false,
  }: TableRowProps) => {
    return (
      <tr className="bg-background">
        <td className="whitespace-nowrap px-6 py-4 text-sm text-text-muted">
          {statsKeysLabelMap[stat]}
        </td>

        {tiers
          .filter((tier) => (isDesktop ? true : tier === selectedTier))
          .map((tier) => {
            const tierData = data[tier]
            const hasData = data && tierData

            return (
              <td key={tier} className="whitespace-nowrap px-6 py-4 text-end text-sm">
                {isLoading ? (
                  <Skeleton />
                ) : !hasData ? (
                  <p className="text-text-muted">N / A</p>
                ) : standard ? (
                  <>
                    {duration ? (
                      <DurationCell value={tierData[stat]} />
                    ) : format ? (
                      formatAmount(tierData[stat])
                    ) : (
                      tierData[stat]
                    )}
                    {leverage && tierData[stat] && 'x'}
                  </>
                ) : (
                  <Cell percentage={percentage} colorCoded={colorCoded} value={tierData[stat]} />
                )}
              </td>
            )
          })}
      </tr>
    )
  }

  return (
    <div className="mb-8">
      <div className="mb-4 flex items-center justify-between lg:flex-col lg:items-start">
        <h2 className="text-base font-semibold">Global Statistics</h2>

        {!isDesktop && (
          <Select defaultValue={selectedTier} onValueChange={(val) => setTier(val as Tier)}>
            <SelectTrigger size="sm" className="w-[150px]">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(Tier).map((entry) => (
                <SelectItem key={entry} value={entry}>
                  {tierLabelMap[entry]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <div className="custom-scrollbar overflow-auto rounded-[10px] border border-border-background">
        <table className="size-full border-collapse">
          <thead className="border-b border-border-background">
            <tr>
              <th
                scope="col"
                className="px-6 py-2 text-left text-xs font-normal text-text-secondary"
              >
                Stats
              </th>

              {tiers
                .filter((tier) => (isDesktop ? true : tier === selectedTier))
                .map((tier) => (
                  <th
                    key={tier}
                    scope="col"
                    className="px-6 py-2 text-end text-xs font-normal text-text-secondary"
                  >
                    {tierLabelMap[tier]}
                  </th>
                ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-border-background">
            <TableRow stat="pnl" />
            <TableRow stat="total_gain" />
            <TableRow stat="total_loss" />
            <TableRow stat="avg_volume" colorCoded={false} />
            <TableRow stat="roi" percentage />
            <TableRow stat="min_roi" percentage />
            <TableRow stat="max_roi" percentage />
            <TableRow stat="trade_count" standard format={false} />
            <TableRow stat="wins" standard format={false} />
            <TableRow stat="losses" standard format={false} />
            <TableRow stat="win_rate" percentage colorCoded={false} />
            <TableRow stat="profit_rate" percentage colorCoded={false} />
            <TableRow stat="win_loss_ratio" standard />
            <TableRow stat="order_pos_ratio" standard />
            <TableRow stat="pnl_ratio" standard />
            <TableRow stat="profit_factor" standard />
            <TableRow stat="avg_leverage" standard leverage />
            <TableRow stat="min_leverage" standard leverage />
            <TableRow stat="max_leverage" standard leverage />
            <TableRow stat="avg_duration" standard duration />
            <TableRow stat="min_duration" standard duration />
            <TableRow stat="max_duration" standard duration />
            <TableRow stat="max_drawdown" />
            <TableRow stat="max_drawdown_pnl" />
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default TraderStatsTable
