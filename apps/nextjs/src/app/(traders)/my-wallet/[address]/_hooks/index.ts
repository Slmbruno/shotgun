import { parseAsStringLiteral, useQueryState } from "nuqs"

const useMyWalletParams = () => {
  return useQueryState("tab", parseAsStringLiteral(["Perps", "Spot"]).withDefault("Perps"))
}

export default useMyWalletParams
