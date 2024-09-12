import React from 'react'
import { X } from 'react-feather'

import { useMarketTokens } from '../../../hooks'

import { Image } from '../../../components/ui'

import { PROTOCOLS, ProtocolKeys } from '../../../constants/protocols'

interface Props {
  tokensState: [string[], React.Dispatch<React.SetStateAction<string[]>>]
  protocolsState: [ProtocolKeys[], React.Dispatch<React.SetStateAction<ProtocolKeys[]>>]
}

//TODO: check for better option other than passing through props DEPRECATED
const FiltersSelection = ({ tokensState, protocolsState }: Props) => {
  const [tokens, setTokens] = tokensState
  const [protocols, setProtocols] = protocolsState

  const { data } = useMarketTokens()

  if (protocols.length === 0 && tokens.length === 0) return null

  return (
    <div className="mb-7 mt-3 flex flex-wrap gap-4 rounded-full">
      <button
        onClick={() => {
          setTokens([])
          setProtocols([])
        }}
        className="flex items-center gap-[6px] whitespace-nowrap rounded-full border border-border px-3 py-2 text-text-secondary hover:bg-hover"
      >
        Clear Filters
      </button>

      {protocols.map((protocol) => (
        <button
          key={protocol}
          onClick={() => setProtocols((prev) => prev.filter((val) => val !== protocol))}
          className="flex items-center gap-2 rounded-full border border-border px-3 py-2 hover:bg-hover"
        >
          <p className="text-text-secondary">Protocols</p>
          <div className="flex items-center gap-1">
            <Image
              alt=""
              src={PROTOCOLS[protocol].image}
              className="size-3 shrink-0 rounded-full border border-secondary"
            />
            <p className="whitespace-nowrap">{PROTOCOLS[protocol].name}</p>
          </div>
          <X size={12} className="shrink-0" />
        </button>
      ))}

      {data &&
        tokens.map((token) => (
          <button
            key={token}
            onClick={() => setTokens((prev) => prev.filter((val) => val !== token))}
            className="flex items-center gap-2 rounded-full border border-border px-3 py-2 hover:bg-hover"
          >
            <p className="text-text-secondary">Tokens</p>
            <div className="flex flex-1 items-center gap-1">
              <Image
                alt=""
                src={data[token].image || ''}
                className="size-3 shrink-0 rounded-full border border-secondary"
              />
              <p className="whitespace-nowrap">{data[token].denom}</p>
            </div>
            <X size={12} className="shrink-0" />
          </button>
        ))}
    </div>
  )
}

export default FiltersSelection
