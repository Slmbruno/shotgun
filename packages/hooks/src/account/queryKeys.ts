export const queryKeys = {
  userAccount: () => ["me"],
  seenWallets: () => ["seen-wallets"],
  missions: ["missions"],
  userTokenTransactions: (wallet: string, tokenAddress: string, cursor?: string) => [
    "userTransactions",
    wallet,
    tokenAddress,
    cursor ?? null,
  ],
}
