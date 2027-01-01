import { useState, type HTMLAttributes } from 'react'

export interface AccordionItemProps extends HTMLAttributes<HTMLDivElement> {
  header: string
  children: React.ReactNode
}

export default function Accordion({ className = '', children }: { className?: string; children: React.ReactNode }) {
  return <div className={`accordion ${className}`}>{children}</div>
}

export function AccordionItem({ header, children, className = '' }: AccordionItemProps) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`accordion-item ${className}`}>
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between py-4 border-b border-line text-left font-medium text-ink-700 dark:text-ink-500 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 rounded-t-xl"
        aria-expanded={open}
      >
        <span>{header}</span>
        <svg className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <div className="pb-4 border-b border-line pt-2 text-sm text-ink-500 dark:text-ink-400">{children}</div>
      )}
    </div>
  )
}