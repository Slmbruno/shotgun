import React, { useState } from 'react'
import { useParams } from 'next/navigation'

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
import { ProtocolKeys } from '../../../../constants/protocols'
import { Tier, TierStatsKeys, statsKeysLabelMap, tierLabelMap } from '../../../../types'
import { Table, TableBody, TableHead, TableHeader } from '../../../../components/ui/Table'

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

type Props = {
  protocol: ProtocolKeys | null
}

const TraderStatsTable = ({ protocol }: Props) => {
  const [selectedTier, setTier] = useState(Tier.TWO_MONTHS)

  const { traderAddress } = useParams<{ traderAddress: string }>()

  const isDesktop = useIsDesktop()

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
      <tr className="flex w-full cursor-pointer even:bg-[#13141D] hover:bg-hover">
        <td className="flex flex-1 items-center truncate px-1.5 py-2 lg:px-4 lg:py-3">
          {statsKeysLabelMap[stat]}
        </td>

        {tiers
          .filter((tier) => (isDesktop ? true : tier === selectedTier))
          .map((tier) => {
            const tierData = data[tier]
            const hasData = data && tierData

            return (
              <td
                key={tier}
                className="flex flex-1 items-center justify-end truncate px-1.5 py-2 lg:px-4 lg:py-3"
              >
                {isLoading ? (
                  <Skeleton />
                ) : !hasData ? (
                  <p className="text-text-muted">--/--</p>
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
    <div className="lg:mb-8">
      <div className="flex items-center justify-between px-3 py-2 lg:flex-col lg:items-start lg:px-0 lg:py-4">
        <h2 className="text-base font-semibold">Global Statistics</h2>

        {!isDesktop && (
          <Select defaultValue={selectedTier} onValueChange={(val) => setTier(val as Tier)}>
            <SelectTrigger size="sm" className="lg:w-24">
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

      <Table>
        <TableHeader>
          <tr className="flex border-y border-border-secondary">
            <TableHead scope="col" className="flex-1">
              Stats
            </TableHead>

            {tiers
              .filter((tier) => (isDesktop ? true : tier === selectedTier))
              .map((tier) => (
                <TableHead key={tier} scope="col" className="flex-1 justify-end">
                  {tierLabelMap[tier]}
                </TableHead>
              ))}
          </tr>
        </TableHeader>

        <TableBody>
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
        </TableBody>
      </Table>
    </div>
  )
}

export default TraderStatsTable
