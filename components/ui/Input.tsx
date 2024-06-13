import React from 'react'

interface WrapperProps {
  children: React.ReactNode
  error?: boolean
  size?: 'small' | 'medium' | 'large'
  className?: string
}

const Wrapper = ({ error, children, className, size }: WrapperProps) => (
  <div
    className={`${
      size === 'large' ? 'h-12' : size === 'small' ? 'h-8' : 'h-10'
    } flex items-center rounded-xl border bg-background-surface1 text-base font-medium hover:bg-hover-surface1 lg:text-sm ${
      error ? 'border-loss focus-within:border-loss' : 'border-border focus-within:border-text'
    } ${className}`}
  >
    {children}
  </div>
)

interface Props extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  error?: boolean
  prefix?: string | JSX.Element
  button?: boolean
  inputClassname?: string
  inputSize?: 'small' | 'medium' | 'large'
}

const Input = React.forwardRef<HTMLInputElement, Props>((props, ref) => {
  const {
    placeholder,
    value,
    onChange,
    onBlur,
    onKeyPress,
    error = false,
    className = '',
    inputClassname = '',
    inputSize = 'medium',
    prefix,
    ...otherProps
  } = props

  return (
    <Wrapper className={className} error={error} size={inputSize}>
      {prefix && <span className="ml-3 stroke-text-secondary">{prefix}</span>}
      <input
        className={`block h-full w-full truncate bg-transparent px-3 outline-none placeholder:text-text-secondary focus-within:placeholder:text-text-muted ${inputClassname}`}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        onKeyPress={onKeyPress}
        ref={ref}
        {...otherProps}
      />
    </Wrapper>
  )
})

export default Input
