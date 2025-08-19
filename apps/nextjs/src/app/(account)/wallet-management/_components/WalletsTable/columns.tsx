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
    cell: ({ row }) => <CheckboxCell wallet={row.original} />,
  }),
  columnHelper.display({
    header: "Wallet",
    cell: ({ row }) => <WalletCell wallet={row.original} />,
  }),
  columnHelper.display({
    header: "SOL Balance",
    cell: ({ row }) => <SolBalanceCell wallet={row.original} />,
  }),
  columnHelper.display({
    header: "USDC Balance",
    cell: ({ row }) => <USDCBalanceCell wallet={row.original} />,
  }),
  columnHelper.display({
    id: "Actions",
    cell: ({ row }) => <ActionCell wallet={row.original} />,
  }),
]
