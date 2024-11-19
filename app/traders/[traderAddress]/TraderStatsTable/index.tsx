import React, { useState } from "react"
import { useParams } from "next/navigation"

import { useIsDesktop } from "../../../../hooks"
import { useTierStatsQueries } from "../../hooks"

import { Cell, DurationCell } from "../../../../components/tableCells"
import { Skeleton } from "../../../../components/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../components/ui/Select"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
  TableWrapper,
} from "../../../../components/ui/Table"

import { ProtocolKeys } from "../../../../constants/protocols"
import { statsKeysLabelMap, Tier, tierLabelMap, TierStatsKeys } from "../../../../types"
import { formatAmount } from "../../../../utils/format"

const tiers = Object.values(Tier)

interface TableRowYProps {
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

  const TableRowY = ({
    stat,
    standard = false,
    leverage = false,
    duration = false,
    format = true,
    colorCoded = true,
    percentage = false,
  }: TableRowYProps) => {
    return (
      <TableRow>
        <TableCell className="flex-1">{statsKeysLabelMap[stat]}</TableCell>

        {tiers
          .filter((tier) => (isDesktop ? true : tier === selectedTier))
          .map((tier) => {
            const tierData = data[tier]
            const hasData = data && tierData

            return (
              <TableCell className="flex-1 justify-end" key={tier}>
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
                    {leverage && tierData[stat] && "x"}
                  </>
                ) : (
                  <Cell percentage={percentage} colorCoded={colorCoded} value={tierData[stat]} />
                )}
              </TableCell>
            )
          })}
      </TableRow>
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

      <TableWrapper>
        <Table>
          <TableHeader>
            <HeaderTableRow>
              <th
                scope="col"
                className="flex w-full flex-1 items-center gap-1 truncate px-2 py-1.5 font-normal text-text-secondary lg:px-4 lg:py-3 lg:leading-none [&:has([role=checkbox])]:pr-0"
              >
                Stats
              </th>

              {tiers
                .filter((tier) => isDesktop || tier === selectedTier)
                .map((tier) => (
                  <th
                    key={tier}
                    scope="col"
                    className="flex w-full flex-1 items-center justify-end gap-1 truncate px-2 py-1.5 font-normal text-text-secondary lg:px-4 lg:py-3 lg:leading-none [&:has([role=checkbox])]:pr-0"
                  >
                    {tierLabelMap[tier]}
                  </th>
                ))}
            </HeaderTableRow>
          </TableHeader>

          <TableBody>
            <TableRowY stat="pnl" />
            <TableRowY stat="total_gain" />
            <TableRowY stat="total_loss" />
            <TableRowY stat="avg_volume" colorCoded={false} />
            <TableRowY stat="roi" percentage />
            <TableRowY stat="min_roi" percentage />
            <TableRowY stat="max_roi" percentage />
            <TableRowY stat="trade_count" standard format={false} />
            <TableRowY stat="wins" standard format={false} />
            <TableRowY stat="losses" standard format={false} />
            <TableRowY stat="win_rate" percentage colorCoded={false} />
            <TableRowY stat="profit_rate" percentage colorCoded={false} />
            <TableRowY stat="win_loss_ratio" standard />
            <TableRowY stat="order_pos_ratio" standard />
            <TableRowY stat="pnl_ratio" standard />
            <TableRowY stat="profit_factor" standard />
            <TableRowY stat="avg_leverage" standard leverage />
            <TableRowY stat="min_leverage" standard leverage />
            <TableRowY stat="max_leverage" standard leverage />
            <TableRowY stat="avg_duration" standard duration />
            <TableRowY stat="min_duration" standard duration />
            <TableRowY stat="max_duration" standard duration />
            <TableRowY stat="max_drawdown" />
            <TableRowY stat="max_drawdown_pnl" />
          </TableBody>
        </Table>
      </TableWrapper>
    </div>
  )
}

export default TraderStatsTable
