export enum ProtocolKeys {
  GMX = 'GMX',
  GMX_V2 = 'GMX_V2',
  KWENTA = 'KWENTA',
}

export interface ProtocolInfo {
  key: ProtocolKeys
  name: string
  chainName: string
  image: string
}

export const PROTOCOLS: Record<ProtocolKeys, ProtocolInfo> = {
  [ProtocolKeys.GMX]: {
    key: ProtocolKeys.GMX,
    name: 'Gmx',
    chainName: 'Arbitrum',
    image: '/protocols/GMX-logo.png',
  },
  [ProtocolKeys.GMX_V2]: {
    key: ProtocolKeys.GMX_V2,
    name: 'Gmx v2',
    chainName: 'Arbitrum',
    image: '/protocols/GMX_V2-logo.png',
  },
  [ProtocolKeys.KWENTA]: {
    key: ProtocolKeys.KWENTA,
    name: 'Kwenta',
    chainName: 'Optimism',
    image: '/protocols/Kwenta-logo.png',
  },
}

export const envEnabledProtocols = process.env.NEXT_PUBLIC_ENABLED_PROTOCOLS.split(
  ','
) as ProtocolKeys[]
