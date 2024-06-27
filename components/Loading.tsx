import React from 'react'

interface SpinnerProps {
  children: React.ReactNode
  size?: number
}

const Spinner = ({ children, size }: SpinnerProps) => (
  <svg
    width={size || '50px'}
    height={size || '50px'}
    viewBox="0 0 50 50"
    className="animate-rotate-animation animate-dash left-1/2 top-1/2 stroke-primary"
  >
    {children}
  </svg>
)

interface Props {
  page?: boolean
  size?: number
  content?: boolean
  className?: string
}

const Loading = ({ content, page, size, className = '' }: Props) => {
  if (page) {
    return (
      // <Dimmer>
      <div id="loading" className="flex h-full items-center justify-center">
        <Spinner size={size}>
          <circle className="path" cx="25" cy="25" r="20" fill="none" strokeWidth="5"></circle>
        </Spinner>
      </div>
      // </Dimmer>
    )
  } else if (content) {
    return (
      <div
        id="loading"
        className="flex h-full flex-col items-center justify-center gap-8 p-6 text-center"
      >
        <Spinner size={size}>
          <circle className="path" cx="25" cy="25" r="20" fill="none" strokeWidth="5"></circle>
        </Spinner>
        <p>Please be patient while we load your balances. Thank you!</p>
      </div>
    )
  }
  return (
    <div id="loading" className={className}>
      <Spinner size={size}>
        <circle className="path" cx="25" cy="25" r="20" fill="none" strokeWidth="5"></circle>
      </Spinner>
    </div>
  )
}

export default Loading
