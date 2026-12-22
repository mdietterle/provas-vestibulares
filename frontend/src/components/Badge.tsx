import { HTMLAttributes } from 'react'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'teal' | 'amber' | 'neutral'
}

export default function Badge({ className = '', variant = 'neutral', ...props }: BadgeProps) {
  const variantClasses = {
    primary: 'badge-primary',
    teal: 'bg-teal-soft text-teal-600 ring-1 ring-teal-600/20',
    amber: 'bg-amber-soft text-amber-600 ring-1 ring-amber-600/20',
    neutral: 'badge-neutral',
  }
  return (
    <span
      className={`badge ${variantClasses[variant]} ${className}`}
      {...props}
    />
  )
}