import { ProposalCategory, ProposalStatus } from "./types"

export const statusColor: Record<ProposalStatus, string> = {
  [ProposalStatus.DONE]: "#A7F3D0",
  [ProposalStatus.PLANNED]: "#F5D0FE",
  [ProposalStatus.IN_PROGRESS]: "#FDE68A",
}

export const textColor: Record<ProposalStatus, string> = {
  [ProposalStatus.DONE]: "profit",
  [ProposalStatus.PLANNED]: "planned",
  [ProposalStatus.IN_PROGRESS]: "progress",
}

export const statusLabel: Record<ProposalStatus, string> = {
  [ProposalStatus.DONE]: "Solved",
  [ProposalStatus.PLANNED]: "Requested",
  [ProposalStatus.IN_PROGRESS]: "In Progress",
}

export const categoryPathLabelMap: Record<string, string> = {
  "reported-bugs": "Reported Bugs",
  "requested-tokens": "Requested Tokens",
  "requested-chains": "Requested Chains",
  "requested-features": "Requested Features",
  "requested-protocols": "Requested Protocols",
}

export const categoryLabelMap: Record<ProposalCategory, string> = {
  BUG_FIX: "Reported Bugs",
  TOKEN: "Requested Tokens",
  CHAIN: "Requested Chains",
  FEATURE: "Requested Features",
  PROTOCOL: "Requested Protocols",
  MY_PROPOSALS: "My Proposals",
}

export const categoryURLPathMap: Record<ProposalCategory, string> = Object.fromEntries(
  Object.entries(categoryLabelMap).map(([key, label]) => [
    key,
    label.toLowerCase().replace(/\s+/g, "-"),
  ])
) as Record<ProposalCategory, string>

export const findCategoryById = (categoryId: string): ProposalCategory => {
  for (const key in categoryURLPathMap) {
    if (categoryURLPathMap[key as ProposalCategory] === categoryId) {
      return key as ProposalCategory
    }
  }

  throw new Error("Invalid category ID")
}
