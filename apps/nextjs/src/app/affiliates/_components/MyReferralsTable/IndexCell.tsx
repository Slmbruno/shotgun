import React from "react"
import { parseAsInteger, useQueryState } from "nuqs"

const IndexCell = ({ index }: { index: number }) => {
  const [page] = useQueryState("page", parseAsInteger)

  return <p className="text-foreground-tertiary">{page ? page * 10 + index + 1 : index}</p>
}

export default IndexCell
