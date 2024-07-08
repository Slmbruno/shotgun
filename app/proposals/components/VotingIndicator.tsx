import { ArrowUp } from 'react-feather'
import { abbreviateNumber } from '../../../utils/format'
import { useSettingsStore } from '../../../stores'

interface WrapperProps {
  children: React.ReactNode
  isConnected: boolean | null
}

const Wrapper = ({ children, isConnected }: WrapperProps) => {
  if (!isConnected) {
    return (
      // <Tooltip title="Connect Wallet">
      <div>{children}</div>
      // </Tooltip>
    )
  }

  return <>{children}</>
}

interface Props {
  hasVoted: boolean
  totalVotes: number
  small?: boolean
  isLoading?: boolean
  isAdmin?: boolean
  onClick?: (e: React.MouseEvent) => void
}

function VotingIndicator({
  hasVoted,
  isLoading = false,
  isAdmin = false,
  totalVotes,
  small,
  onClick,
}: Props) {
  const displayVotes = totalVotes > 1000 ? abbreviateNumber(totalVotes, true) : totalVotes

  // const isDesktop = useIsDesktop()
  const connectedWallet = useSettingsStore((s) => s.wallet)

  const handleClick = (e: React.MouseEvent) => {
    // if (!isDesktop) {
    //   toast('This feature is not yet supported on mobile. Try it on desktop!')
    //   return
    // }

    onClick && onClick(e)
  }

  return (
    <Wrapper isConnected={connectedWallet ? true : false}>
      <button
        className={`flex shrink-0 flex-col items-center overflow-hidden rounded-[10px] shadow-[0px_2px_6px_2px_rgba(0,0,0,15%),_0px_1px_2px_rgba(0,0,0,30%)] disabled:pointer-events-none ${
          small ? 'h-12 w-10' : 'h-[64px] w-[48px]'
        } ${
          hasVoted
            ? 'bg-primary text-background hover:bg-secondary-hover'
            : 'border border-primary bg-background-surface1 text-text-secondary hover:bg-hover-surface1 hover:text-text'
        }`}
        disabled={isLoading || !connectedWallet || isAdmin /* && isDesktop */}
        onClick={(e) => handleClick(e)}
      >
        <ArrowUp
          className={`flex-1 ${small ? 'h-4 w-4' : 'h-5 w-5'} ${hasVoted ? 'stroke-[3px]' : ''}`}
        />
        <p
          className={`flex flex-1 items-center justify-center ${
            small ? 'text-[11px]' : 'text-sm'
          } ${hasVoted ? 'font-bold' : 'font-medium'}`}
        >
          {small ? displayVotes : totalVotes}
        </p>
      </button>
    </Wrapper>
  )
}

export default VotingIndicator
