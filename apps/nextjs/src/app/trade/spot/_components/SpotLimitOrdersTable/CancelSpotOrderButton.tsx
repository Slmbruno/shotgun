import Button from "~/components/ui/Button"

import { useAccountStore } from "@shotgun/zustand"

import { deleteSpotOrder, useUserPendingLimitOrders } from "./utils"

const CancelSpotOrderButton = ({ orderID }: { orderID: string }) => {
  const authToken = useAccountStore((s) => s.authToken)
  const { refetch } = useUserPendingLimitOrders(authToken)
  return (
    <Button
      variant="link"
      size="sm"
      className="text-primary px-0"
      onClick={async () => {
        await deleteSpotOrder(authToken, orderID)
        await refetch()
      }}
    >
      Cancel
    </Button>
  )
}

export default CancelSpotOrderButton
