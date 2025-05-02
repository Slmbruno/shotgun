import React, { useState } from "react"
import { useSearchParams } from "next/navigation"

import { useProposalsQuery } from "../_hooks"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../components/ui/Select"

import { ProposalSorting, ProposalStatus } from "../types"
import { statusColor } from "../utils"
import ThreadSummary from "./ThreadSummary"

interface Props {
  status: ProposalStatus
  title: string
  filter: string | null
}

const AdminTable = ({ status, title, filter }: Props) => {
  const [sortingMode, setSortingMode] = useState(ProposalSorting.TOPVOTED)

  const authToken = useSearchParams().get("a")

  const { data } = useProposalsQuery({ status, sortingMode })

  return (
    <div className="border-border bg-background-surface flex h-[450px] flex-1 flex-col gap-4 rounded-xl px-0 py-4 shadow-[0_1px_3px_1px_rgb(17,20,34,15%),0_1px_2px_rgba(17,20,34,0.3)] lg:rounded-[20px]">
      <div className="flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full" style={{ background: statusColor[status] }} />
          <p className="text-base font-medium">{title}</p>
          <p className="text-muted-foreground text-base">{data?.length}</p>
        </div>

        <div className="flex justify-end">
          <Select
            defaultValue={sortingMode}
            onValueChange={(val) => setSortingMode(val as ProposalSorting)}
          >
            <SelectTrigger className="lg:w-[130px]">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ProposalSorting.TOPVOTED}> Top Voted</SelectItem>
              <SelectItem value={ProposalSorting.RECENT}>Most Recent</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-border-secondary mx-4 h-px" />

      {data?.length !== 0 && authToken ? (
        <div className="custom-scrollbar mr-1 flex flex-col gap-3 overflow-y-auto pr-1 pl-4">
          {data
            ?.filter((entry) => {
              if (!filter) return entry

              return entry.title.toLowerCase().includes(filter)
            })
            .map((entry, index) => (
              <ThreadSummary authToken={authToken} proposal={entry} key={index} isAdmin />
            ))}
        </div>
      ) : (
        <p className="text-muted-foreground flex h-full w-full items-center justify-center rounded-2xl p-4 text-center text-base">{`There are no Proposals "${title}"`}</p>
      )}
    </div>
  )
}

export default AdminTable
