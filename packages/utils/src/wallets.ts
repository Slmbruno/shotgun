import { PerpsProtocolKeys } from "@shotgun/types/protocols"

const ProtocolAddressMatcher: Partial<Record<PerpsProtocolKeys, RegExp>> = {
  [PerpsProtocolKeys.BINANCE]: /^[a-zA-Z0-9]{64}-[a-zA-Z0-9]{64}$/,
  [PerpsProtocolKeys.OKX]: /^.{36}_.{32}-.*/,
  [PerpsProtocolKeys.GATE]: /^.{32}-.{64}$/,
  [PerpsProtocolKeys.KRAKEN]: /^.{56}-.{88}$/,
  [PerpsProtocolKeys.BYBIT]: /^.{18}-.{36}$/,
  [PerpsProtocolKeys.COINBASE]:
    /organizations\/[a-f0-9-]+\/apiKeys\/[a-f0-9-]+_-----BEGIN EC PRIVATE KEY-----\\n[\s\S]*?-----END EC PRIVATE KEY-----\\n$|.{16}-.{32}$/,
}

export const validateAddress = (
  protocol: PerpsProtocolKeys,
  apiKey: string,
  apiSecret: string,
  passphrase?: string
): string | null => {
  try {
    const matcher = ProtocolAddressMatcher[protocol]

    let address = `${apiKey}-${apiSecret}`

    if (requiresPassphrase(protocol)) {
      address = `${apiKey}_${apiSecret}-${passphrase}`
    }

    if (!matcher) {
      throw new Error(`No matcher found for protocol '${protocol}'`)
    }

    if (!matcher.test(address)) {
      return null
    }

    return address
  } catch {
    console.error(`Validation error`)

    return null
  }
}

export function requiresPassphrase(protocol: PerpsProtocolKeys) {
  return protocol === PerpsProtocolKeys.BITGET || protocol === PerpsProtocolKeys.OKX
}
