'use client'

import { useState } from 'react'
import { ChevronUp } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'

import { cn } from '../utils'

const Dropdown = ({
  children,
  name,
  sub = '',
  show = true,
}: {
  children: React.ReactNode
  name: string
  sub?: string
  show?: boolean
}) => {
  const [showDropdown, setShowDropdown] = useState(show)

  return (
    <div className={cn('relative flex flex-col', showDropdown ? 'min-h-0 flex-1' : '')}>
      <div
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex w-full cursor-pointer justify-between border-b border-border-background bg-[#1E2034] px-4 py-2"
      >
        <p>
          {name} <span className="text-text-secondary">{sub}</span>
        </p>

        <div className="grid content-center p-1">
          <motion.div
            initial={{ rotate: 0, transformOrigin: 'center' }}
            animate={{ rotate: showDropdown ? 0 : 180 }}
            transition={{ duration: 0.2 }}
            style={{ display: 'inline-block' }}
          >
            <ChevronUp size={16} className="stroke-text-secondary" />
          </motion.div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {showDropdown && (
          <motion.div
            initial="collapsed"
            animate="open"
            exit="collapsed"
            variants={{
              open: { height: 'auto', opacity: 1 },
              collapsed: { height: 0, opacity: 0 },
            }}
            transition={{ height: { duration: 0.2 }, opacity: { duration: 0.2 } }}
            className="custom-scrollbar min-h-0 flex-1 overflow-auto"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Dropdown
