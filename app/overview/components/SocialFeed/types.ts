export type Comment = {
  id: string
  wallet_address: string
  comment: string
  timestamp: number
  up_votes: number
  parent_comment: null
  replies: Comment[]
}
