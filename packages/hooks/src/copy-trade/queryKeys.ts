export const queryKeys = {
  getCopyWallets: ({ orgId, userId }: { orgId: string; userId: string }) => [
    "copy-trade",
    "copy-wallets",
    orgId,
    userId,
  ],
}
