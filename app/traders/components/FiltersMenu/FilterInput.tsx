"use client"

import React from "react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { cn } from "~/utils"

interface WrapperProps {
  children: React.ReactNode
  error?: boolean
  size?: "small" | "medium" | "large"
  className?: string
}

const Wrapper = ({ error, children, className, size }: WrapperProps) => (
  <div
    className={`${
      size === "large" ? "h-12" : size === "small" ? "h-8" : "h-9"
    } flex items-center rounded-xl border text-base font-medium hover:bg-hover-surface1 lg:text-sm ${
      error
        ? "border-destructive focus-within:border-destructive"
        : "border-border focus-within:border-text"
    } ${className}`}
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

const FilterInput = React.forwardRef<HTMLInputElement, Props>((props, ref) => {
  const {
    placeholder,
    error = false,
    className = "",
    inputClassname = "",
    inputSize = "medium",
    sufix,
    prefix,
    ...otherProps
  } = props

  return (
    <Wrapper className={className} error={error} size={inputSize}>
      <input
        ref={ref}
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

export default FilterInput
