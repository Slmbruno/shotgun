import { ProtocolKeys } from "~/constants/protocols"

const ProtocolAddressMatcher: Partial<Record<ProtocolKeys, RegExp>> = {
  [ProtocolKeys.BINANCE]: /^[a-zA-Z0-9]{64}-[a-zA-Z0-9]{64}$/,
  [ProtocolKeys.OKX]: /^.{36}_.{32}-.*/,
  [ProtocolKeys.GATE]: /^.{32}-.{64}$/,
  [ProtocolKeys.KRAKEN]: /^.{56}-.{88}$/,
  [ProtocolKeys.BYBIT]: /^.{18}-.{36}$/,
  [ProtocolKeys.COINBASE]:
    /organizations\/[a-f0-9\-]+\/apiKeys\/[a-f0-9\-]+_-----BEGIN EC PRIVATE KEY-----\\n[\s\S]*?-----END EC PRIVATE KEY-----\\n$|.{16}-.{32}$/,
}

export const validateAddress = (
  protocol: ProtocolKeys,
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
  } catch (error) {
    console.error(`Validation error: ${error}`)

    return null
  }
}

export function requiresPassphrase(protocol: ProtocolKeys) {
  return protocol === ProtocolKeys.BITGET || protocol === ProtocolKeys.OKX
}
