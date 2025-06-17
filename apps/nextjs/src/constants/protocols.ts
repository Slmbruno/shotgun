import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { env } from "~/env"

export const envEnabledProtocols = env.NEXT_PUBLIC_ENABLED_PROTOCOLS.split(
  ","
) as PerpsProtocolKeys[]
