import { ProposalCategory, ProposalStatus } from "./types"

export const statusColor: { [key in ProposalStatus]: string } = {
  [ProposalStatus.DONE]: "#A7F3D0",
  [ProposalStatus.PLANNED]: "#F5D0FE",
  [ProposalStatus.IN_PROGRESS]: "#FDE68A",
}

export const textColor: { [key in ProposalStatus]: string } = {
  [ProposalStatus.DONE]: "profit",
  [ProposalStatus.PLANNED]: "planned",
  [ProposalStatus.IN_PROGRESS]: "progress",
}

export const statusLabel: { [key in ProposalStatus]: string } = {
  [ProposalStatus.DONE]: "Solved",
  [ProposalStatus.PLANNED]: "Requested",
  [ProposalStatus.IN_PROGRESS]: "In Progress",
}

export const categoryPathLabelMap: { [key: string]: string } = {
  "reported-bugs": "Reported Bugs",
  "requested-tokens": "Requested Tokens",
  "requested-chains": "Requested Chains",
  "requested-features": "Requested Features",
  "requested-protocols": "Requested Protocols",
}

export const categoryLabelMap: { [key in ProposalCategory]: string } = {
  BUG_FIX: "Reported Bugs",
  TOKEN: "Requested Tokens",
  CHAIN: "Requested Chains",
  FEATURE: "Requested Features",
  PROTOCOL: "Requested Protocols",
  MY_PROPOSALS: "My Proposals",
}

// those values could be infered from previous object by lower casing and str replace space for -
export const categoryURLPathMap: { [key in ProposalCategory]: string } = {
  BUG_FIX: "reported-bugs",
  TOKEN: "requested-tokens",
  CHAIN: "requested-chains",
  FEATURE: "requested-features",
  PROTOCOL: "requested-protocols",
  MY_PROPOSALS: "my-proposals",
}
