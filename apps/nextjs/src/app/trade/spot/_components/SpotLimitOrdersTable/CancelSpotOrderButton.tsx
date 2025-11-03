import { useDeleteLimitOrderMutation } from "@shotgun/hooks/execution"

import Button from "~/components/ui/Button"

import { executionApiBaseUrl } from "~/constants"

const CancelSpotOrderButton = ({ orderID }: { orderID: string }) => {
  const { mutate: deleteLimitOrder } = useDeleteLimitOrderMutation(executionApiBaseUrl)

  return (
    <Button
      size="sm"
      variant="link"
      className="text-primary px-0"
      onClick={() => deleteLimitOrder(orderID)}
    >
      Cancel
    </Button>
  )
}

export default CancelSpotOrderButton
