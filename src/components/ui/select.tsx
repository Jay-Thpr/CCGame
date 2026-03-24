'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

const SelectContext = React.createContext<{
  value?: string
  onValueChange?: (value: string) => void
  isOpen: boolean
  setIsOpen: (open: boolean) => void
}>({ isOpen: false, setIsOpen: () => {} })

interface SelectProps {
  children: React.ReactNode
  value?: string
  onValueChange?: (value: string) => void
  defaultValue?: string
}

export function Select({
  children,
  value,
  onValueChange,
  defaultValue,
}: SelectProps) {
  const [internalValue, setInternalValue] = React.useState(
    defaultValue || value || ''
  )
  const [isOpen, setIsOpen] = React.useState(false)

  const currentValue = value !== undefined ? value : internalValue

  const handleValueChange = (newValue: string) => {
    setInternalValue(newValue)
    onValueChange?.(newValue)
    setIsOpen(false)
  }

  return (
    <SelectContext.Provider
      value={{ value: currentValue, onValueChange: handleValueChange, isOpen, setIsOpen }}
    >
      <div className="relative w-full">{children}</div>
    </SelectContext.Provider>
  )
}

interface SelectTriggerProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export function SelectTrigger({
  children,
  className,
  ...props
}: SelectTriggerProps) {
  const { isOpen, setIsOpen } = React.useContext(SelectContext)

  return (
    <div
      className={cn(
        'flex h-9 w-full items-center justify-between rounded-md border px-3 py-2 text-sm cursor-pointer',
        className
      )}
      style={{
        borderColor: 'var(--surface-border)',
        background: 'var(--surface)',
        color: 'var(--text-primary)',
      }}
      onClick={() => setIsOpen(!isOpen)}
      {...props}
    >
      {children}
    </div>
  )
}

interface SelectValueProps {
  placeholder?: string
}

export function SelectValue({ placeholder }: SelectValueProps) {
  const { value } = React.useContext(SelectContext)
  return <span>{value || placeholder || 'Select...'}</span>
}

interface SelectContentProps {
  children: React.ReactNode
}

export function SelectContent({ children }: SelectContentProps) {
  const { isOpen } = React.useContext(SelectContext)

  if (!isOpen) return null

  return (
    <div
      className="absolute top-full left-0 right-0 mt-1 rounded-md border z-50 py-1"
      style={{
        borderColor: 'var(--surface-border)',
        background: 'var(--surface)',
      }}
    >
      {children}
    </div>
  )
}

interface SelectItemProps {
  value: string
  children: React.ReactNode
}

export function SelectItem({ value, children }: SelectItemProps) {
  const { onValueChange } = React.useContext(SelectContext)
  return (
    <div
      className="px-3 py-2 text-sm cursor-pointer hover:bg-white/5"
      onClick={() => onValueChange?.(value)}
    >
      {children}
    </div>
  )
}
