export const queryKeys = {
  profile: (username: string) => ["twitterProfile", username],
  community: (id: string) => ["twitterCommunity", id],
}
