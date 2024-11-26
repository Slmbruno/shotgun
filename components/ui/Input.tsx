"use client"

import React from "react"

import { cn } from "../../utils"

interface WrapperProps {
  children: React.ReactNode
  error?: boolean
  size?: "small" | "medium" | "large"
  className?: string
  disabled?: boolean
}

const Wrapper = ({ error, children, className, size, disabled }: WrapperProps) => (
  <div
    className={cn(
      "flex items-center rounded-xl border text-base font-medium lg:text-sm",
      size === "large" ? "h-12" : size === "small" ? "h-8" : "h-9",
      error
        ? "border-destructive focus-within:border-destructive"
        : "border-border focus-within:border-text",
      disabled ? "pointer-events-none opacity-50" : "hover:bg-hover-surface1",

      className
    )}
  >
    {children}
  </div>
)

interface Props extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "prefix"> {
  error?: boolean
  prefix?: string | JSX.Element
  sufix?: string | JSX.Element
  button?: boolean
  inputClassname?: string
  inputSize?: "small" | "medium" | "large"
}

const Input = React.forwardRef<HTMLInputElement, Props>((props, ref) => {
  const {
    placeholder,
    error = false,
    className = "",
    inputClassname = "",
    inputSize = "medium",
    prefix,
    sufix,
    disabled,
    ...otherProps
  } = props

  return (
    <Wrapper className={className} error={error} size={inputSize} disabled={disabled}>
      {prefix && <span className="ml-3 text-text-secondary">{prefix}</span>}

      <input
        ref={ref}
        disabled={disabled}
        className={cn(
          "block size-full truncate bg-transparent px-3 outline-none placeholder:text-text-secondary focus-within:placeholder:text-text-muted",
          inputClassname
        )}
        placeholder={placeholder}
        {...otherProps}
      />

      {sufix && <span className="mr-3 text-text-secondary">{sufix}</span>}
    </Wrapper>
  )
})
Input.displayName = "Input"

export default Input
