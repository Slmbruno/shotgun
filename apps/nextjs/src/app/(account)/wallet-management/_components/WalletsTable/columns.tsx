"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { Wallet } from "@shotgun/types/account"

import ActionCell from "./ActionCell"
import CheckboxCell from "./CheckboxCell"
import SolBalanceCell from "./SolBalanceCell"
import USDCBalanceCell from "./USDCBalanceCell"
import WalletCell from "./WalletCell"

const columnHelper = createColumnHelper<Wallet>()

export const columns = [
  columnHelper.display({
    header: "",
    id: "Checkbox",
    cell: ({ row }) => (
      <div onClick={(e) => e.stopPropagation()}>
        <CheckboxCell wallet={row.original} />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Wallet",
    cell: ({ row }) => (
      <div onClick={(e) => e.stopPropagation()}>
        <WalletCell wallet={row.original} />
      </div>
    ),
  }),
  columnHelper.display({
    header: "SOL Balance",
    cell: ({ row }) => (
      <div onClick={(e) => e.stopPropagation()}>
        <SolBalanceCell wallet={row.original} />
      </div>
    ),
  }),
  columnHelper.display({
    header: "USDC Balance",
    cell: ({ row }) => (
      <div onClick={(e) => e.stopPropagation()}>
        <USDCBalanceCell wallet={row.original} />
      </div>
    ),
  }),
  columnHelper.display({
    id: "Actions",
    cell: ({ row }) => (
      <div onClick={(e) => e.stopPropagation()}>
        <ActionCell wallet={row.original} />
      </div>
    ),
  }),
]
