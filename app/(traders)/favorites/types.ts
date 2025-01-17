export type Favorite = {
  id: string
  owner_wallet_address: string
  user_wallet_address: string
  user_name: string
}

export type FavoritesList = {
  id: string
  favorite_list_name: string
  owner_wallet_address: string
  favorite_users_list: string[]
}
