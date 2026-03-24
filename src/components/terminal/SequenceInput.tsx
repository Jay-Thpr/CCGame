'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface SequenceInputProps {
  items: string[]
  order: string[]
  onReorder: (newOrder: string[]) => void
  disabled?: boolean
}

export function SequenceInput({
  items,
  order,
  onReorder,
  disabled = false,
}: SequenceInputProps) {
  const [selectedOrder, setSelectedOrder] = useState<string[]>(order)

  const unorderedItems = items.filter((item) => !selectedOrder.includes(item))

  const handleAddItem = (item: string) => {
    const newOrder = [...selectedOrder, item]
    setSelectedOrder(newOrder)
    onReorder(newOrder)
  }

  const handleRemoveItem = (index: number) => {
    const newOrder = selectedOrder.filter((_, i) => i !== index)
    setSelectedOrder(newOrder)
    onReorder(newOrder)
  }

  const handleReset = () => {
    setSelectedOrder([])
    onReorder([])
  }

  return (
    <div className={cn('space-y-4', disabled && 'opacity-50')}>
      {/* Current order */}
      <div className="space-y-2">
        <div
          className="text-xs font-mono uppercase tracking-widest"
          style={{ color: 'var(--text-secondary)' }}
        >
          Current Order:
        </div>
        {selectedOrder.length > 0 ? (
          <div className="space-y-1">
            {selectedOrder.map((item, index) => (
              <button
                key={index}
                onClick={() => !disabled && handleRemoveItem(index)}
                disabled={disabled}
                className={cn(
                  'w-full text-left px-3 py-2 rounded border',
                  'font-mono text-sm transition-all',
                  'hover:border-current',
                  disabled && 'cursor-not-allowed'
                )}
                style={{
                  background: 'var(--accent-green)',
                  color: 'var(--background)',
                  borderColor: 'var(--accent-green)',
                }}
              >
                <span
                  className="font-bold mr-2"
                  style={{ color: 'inherit' }}
                >
                  {index + 1}.
                </span>
                {item}
              </button>
            ))}
          </div>
        ) : (
          <div
            className="text-xs italic py-2 px-3"
            style={{ color: 'var(--text-muted)' }}
          >
            Click items below to add them in order
          </div>
        )}
      </div>

      {/* Available items */}
      {unorderedItems.length > 0 && (
        <div className="space-y-2">
          <div
            className="text-xs font-mono uppercase tracking-widest"
            style={{ color: 'var(--text-secondary)' }}
          >
            Available Items:
          </div>
          <div className="space-y-1">
            {unorderedItems.map((item) => (
              <button
                key={item}
                onClick={() => !disabled && handleAddItem(item)}
                disabled={disabled}
                className={cn(
                  'w-full text-left px-3 py-2 rounded border',
                  'font-mono text-sm transition-all',
                  'hover:border-current',
                  disabled && 'cursor-not-allowed'
                )}
                style={{
                  background: 'transparent',
                  color: 'var(--text-primary)',
                  borderColor: 'var(--text-secondary)',
                  borderOpacity: '0.3',
                }}
              >
                <span
                  className="font-bold mr-2"
                  style={{ color: 'var(--accent-green)' }}
                >
                  +
                </span>
                {item}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Reset button */}
      {selectedOrder.length > 0 && (
        <Button
          onClick={handleReset}
          disabled={disabled}
          variant="outline"
          size="sm"
          className="w-full font-mono text-xs"
        >
          Reset Order
        </Button>
      )}
    </div>
  )
}
