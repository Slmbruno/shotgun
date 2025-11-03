"use client"

import React from "react"

import { cn } from "@shotgun/utils"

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
      "flex items-center rounded-lg border text-base font-medium lg:text-sm",
      {
        "pointer-events-none opacity-50": disabled,
        "h-10": size === "large",
        "h-8": size === "small",
        "h-9": size === "medium",
      },
      error
        ? "border-destructive focus-within:border-destructive"
        : "border-border-secondary focus-within:border-text",
      className
    )}
  >
    {children}
  </div>
)

interface Props extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "prefix"> {
  error?: boolean
  prefix?: string | JSX.Element
  suffix?: string | JSX.Element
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
    suffix,
    disabled,
    ...otherProps
  } = props

  return (
    <Wrapper className={cn(className)} error={error} size={inputSize} disabled={disabled}>
      {prefix && <span className="text-foreground-tertiary ml-3 shrink-0">{prefix}</span>}

      <input
        ref={ref}
        disabled={disabled}
        className={cn(
          "text-foreground-tertiary placeholder:text-foreground-tertiary/50 focus:text-foreground block size-full truncate bg-transparent px-3 py-1 outline-hidden placeholder:text-xs [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
          inputClassname
        )}
        placeholder={placeholder}
        {...otherProps}
      />

      {suffix && <span className="text-foreground-tertiary mr-3 shrink-0">{suffix}</span>}
    </Wrapper>
  )
})
Input.displayName = "Input"

export default Input
