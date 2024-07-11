'use client'

import { Copy } from 'react-feather'
import Identicon from 'react-identicons'
import { createColumnHelper } from '@tanstack/react-table'

import { Image, ImagesStack } from '../../../components/ui'
import { Cell, DurationCell } from '../../../components/tableCells'
import { Tooltip, TooltipContent, TooltipTrigger } from '../../../components/ui/Tooltip'

import { MARKETS } from '../../../constants/markets'
import { TraderStats, statsKeysLabelMap } from '../../../types'
import { copyClipboard, getTimeDifference } from '../../../utils'
import { formatAddress, formatAmount } from '../../../utils/format'

const columnHelper = createColumnHelper<TraderStats>()

export const columns = [
  columnHelper.display({
    header: 'Account',
    cell: ({ row }) => (
      <div className="relative flex items-center gap-3">
        <div className="relative grid size-8">
          <div className="size-8 shrink-0 place-items-center overflow-hidden rounded-full border border-background-surface3">
            <Identicon string={row.original.wallet_address} size={32} />
            {row.original.has_open_trade && (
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
                  copyClipboard(row.original.wallet_address)
                }}
              >
                <p className="text-text group-hover:text-text group-hover:underline">
                  {formatAddress(row.original.wallet_address)}
                </p>
                <Copy className="stroke-text-muted group-hover:stroke-text-secondary" size={12} />
              </button>
            </TooltipTrigger>

            <TooltipContent>
              <p>Copy</p>
            </TooltipContent>
          </Tooltip>
          {row.original.protocol ? (
            <Image
              alt=""
              src={MARKETS[row.original.protocol]?.image}
              className="size-[14px] rounded-full border border-border-secondary"
            />
          ) : (
            <ImagesStack
              images={row.original.interacted_protocols.map((protocol) => MARKETS[protocol].image)}
            />
          )}
        </div>
      </div>
    ),
  }),
  // columnHelper.accessor('first_open_trade', {
  //   header: statsKeysLabelMap['first_open_trade'],
  //   cell: ({ row }) => <p>{getTimeDifference(row.original.first_open_trade)}</p>,
  // }),
  columnHelper.accessor('last_closed_trade', {
    header: statsKeysLabelMap['last_closed_trade'],
    cell: ({ row }) => <p>{getTimeDifference(row.original.last_closed_trade)}</p>,
  }),
  columnHelper.accessor('pnl', {
    header: statsKeysLabelMap['pnl'],
    cell: ({ row }) => <Cell value={row.original.pnl} />,
  }),
  columnHelper.accessor('total_gain', {
    header: statsKeysLabelMap['total_gain'],
    cell: ({ row }) => <Cell value={row.original.total_gain} />,
  }),
  columnHelper.accessor('total_loss', {
    header: statsKeysLabelMap['total_loss'],
    cell: ({ row }) => <Cell value={row.original.total_loss} />,
  }),
  columnHelper.accessor('avg_volume', {
    header: statsKeysLabelMap['avg_volume'],
    cell: ({ row }) => <Cell colorCoded={false} value={row.original.avg_volume} />,
  }),
  columnHelper.accessor('roi', {
    header: statsKeysLabelMap['roi'],
    cell: ({ row }) => <Cell percentage value={row.original.roi} />,
  }),
  columnHelper.accessor('min_roi', {
    header: statsKeysLabelMap['min_roi'],
    cell: ({ row }) => <Cell percentage value={row.original.min_roi} />,
  }),
  columnHelper.accessor('max_roi', {
    header: statsKeysLabelMap['max_roi'],
    cell: ({ row }) => <Cell percentage value={row.original.max_roi} />,
  }),
  columnHelper.accessor('trade_count', {
    header: statsKeysLabelMap['trade_count'],
    cell: ({ row }) => <p>{row.original.trade_count}</p>,
  }),
  columnHelper.accessor('wins', {
    header: statsKeysLabelMap['wins'],
    cell: ({ row }) => <p>{row.original.wins}</p>,
  }),
  columnHelper.accessor('losses', {
    header: statsKeysLabelMap['losses'],
    cell: ({ row }) => <p>{row.original.losses}</p>,
  }),
  columnHelper.accessor('win_rate', {
    header: statsKeysLabelMap['win_rate'],
    cell: ({ row }) => <Cell percentage colorCoded={false} value={row.original.win_rate} />,
  }),
  columnHelper.accessor('profit_rate', {
    header: statsKeysLabelMap['profit_rate'],
    cell: ({ row }) => <Cell percentage colorCoded={false} value={row.original.profit_rate} />,
  }),
  columnHelper.accessor('win_loss_ratio', {
    header: statsKeysLabelMap['win_loss_ratio'],
    cell: ({ row }) => <p>{row.original.win_loss_ratio}</p>,
  }),
  columnHelper.accessor('order_pos_ratio', {
    header: statsKeysLabelMap['order_pos_ratio'],
    cell: ({ row }) => <p>{row.original.order_pos_ratio}</p>,
  }),
  columnHelper.accessor('pnl_ratio', {
    header: statsKeysLabelMap['pnl_ratio'],
    cell: ({ row }) => <p>{row.original.pnl_ratio}</p>,
  }),
  columnHelper.accessor('profit_factor', {
    header: statsKeysLabelMap['profit_factor'],
    cell: ({ row }) => <p>{formatAmount(row.original.profit_factor)}</p>,
  }),
  columnHelper.accessor('avg_leverage', {
    header: statsKeysLabelMap['avg_leverage'],
    cell: ({ row }) => <p>{row.original.avg_leverage}x</p>,
  }),
  columnHelper.accessor('min_leverage', {
    header: statsKeysLabelMap['min_leverage'],
    cell: ({ row }) => <p>{row.original.min_leverage}x</p>,
  }),
  columnHelper.accessor('max_leverage', {
    header: statsKeysLabelMap['max_leverage'],
    cell: ({ row }) => <p>{row.original.max_leverage}x</p>,
  }),
  columnHelper.accessor('avg_duration', {
    header: statsKeysLabelMap['avg_duration'],
    cell: ({ row }) => <DurationCell value={row.original.avg_duration} />,
  }),
  columnHelper.accessor('min_duration', {
    header: statsKeysLabelMap['min_duration'],
    cell: ({ row }) => <DurationCell value={row.original.min_duration} />,
  }),
  columnHelper.accessor('max_duration', {
    header: statsKeysLabelMap['max_duration'],
    cell: ({ row }) => <DurationCell value={row.original.max_duration} />,
  }),
  // columnHelper.accessor('max_drawdown', {
  //   header: statsKeysLabelMap['max_drawdown'],
  //   cell: ({ row }) => <Cell value={row.original.max_drawdown} percentage />,
  // }),
  columnHelper.accessor('max_drawdown_pnl', {
    header: statsKeysLabelMap['max_drawdown_pnl'],
    cell: ({ row }) => <Cell value={row.original.max_drawdown_pnl} percentage />,
  }),
]
