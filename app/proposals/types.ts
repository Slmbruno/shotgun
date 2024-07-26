export enum ProposalCategory {
  TOKEN = 'TOKEN',
  CHAIN = 'CHAIN',
  FEATURE = 'FEATURE',
  BUG_FIX = 'BUG_FIX',
  PROTOCOL = 'PROTOCOL',
  MY_PROPOSALS = 'MY_PROPOSALS',
}

export enum ProposalStatus {
  DONE = 'DONE',
  PLANNED = 'PLANNED',
  IN_PROGRESS = 'IN_PROGRESS',
}

export enum ProposalSorting {
  RECENT = 'date',
  TOPVOTED = 'vote_count',
}

interface ProposalStats {
  total_votes: number
  voters_net_worth: number
}

interface SimpleWallet {
  address: string
  chain: string
}

interface WalletProposalStats extends ProposalStats {
  has_voted: boolean
  votes_casted: number
  wallet: SimpleWallet
}

export interface Proposal {
  category: ProposalCategory
  creator: SimpleWallet
  title: string
  description: string
  id: string
  status: ProposalStatus
  vote_count: number
  date: string
  address: string
  stats: WalletProposalStats
  url: string | null
}

export interface ProposalVote {
  voter: SimpleWallet
  proposal: Proposal
  date: string
}

export interface ProposalsGlobalStats {
  wallet: SimpleWallet
  total: number
  related: number
  category: { [key: string]: number }
  status: { [key: string]: number }
}
