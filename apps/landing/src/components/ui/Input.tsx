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
      disabled && "pointer-events-noneopacity-50",
      size === "large" ? "h-10" : size === "small" ? "h-8" : "h-9",
      error
        ? "border-destructive focus-within:border-destructive"
        : "border-foreground/[0.12] focus-within:border-text",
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
    <Wrapper className={cn(className)} error={error} size={inputSize}>
      {prefix && <span className="text-muted-foreground ml-3">{prefix}</span>}

      <input
        ref={ref}
        disabled={disabled}
        className={cn(
          "text-muted-foreground placeholder:text-muted-foreground focus:text-foreground block size-full truncate bg-transparent px-3 py-1 outline-hidden [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
          inputClassname
        )}
        placeholder={placeholder}
        {...otherProps}
      />

      {suffix && <span className="text-muted-foreground mr-3">{suffix}</span>}
    </Wrapper>
  )
})
Input.displayName = "Input"

export default Input
