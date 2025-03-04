export type Favorite = {
  _id: string
  // user_id: string
  wallet: string
  type: "SPOT" | "PERPS"
  name?: string
}

export type FavoritesList = {
  _id: string
  // user_id: string
  name: string
  type: "SPOT" | "PERPS"
  favorites: string[]
}
