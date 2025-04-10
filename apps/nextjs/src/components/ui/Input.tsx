"use client"

import React from "react"

import { cn } from "@shotgun/utils"

interface WrapperProps {
  children: React.ReactNode
  error?: boolean
  size?: "small" | "medium" | "large"
  className?: string
}

const Wrapper = ({ error, children, className, size }: WrapperProps) => (
  <div
    className={cn(
      "flex items-center rounded-lg border text-base font-medium peer-disabled:pointer-events-none peer-disabled:opacity-50 lg:text-sm",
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
    <Wrapper className={cn(className)} error={error} size={inputSize}>
      {prefix && <span className="ml-3 text-muted-foreground">{prefix}</span>}

      <input
        ref={ref}
        disabled={disabled}
        className={cn(
          "peer block size-full truncate bg-transparent px-3 py-1 outline-none placeholder:text-muted-foreground",
          inputClassname
        )}
        placeholder={placeholder}
        {...otherProps}
      />

      {sufix && <span className="mr-3 text-muted-foreground">{sufix}</span>}
    </Wrapper>
  )
})
Input.displayName = "Input"

export default Input
