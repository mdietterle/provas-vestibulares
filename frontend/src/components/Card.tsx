import { HTMLAttributes } from 'react'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean
  bordered?: boolean
}

export default function Card({ className = '', hover = false, bordered = true, ...props }: CardProps) {
  const base = bordered
    ? 'rounded-xl border p-4 transition-shadow duration-200'
    : 'rounded-xl p-4 transition-shadow duration-200'
  const hoverClass = hover ? 'hover:-translate-y-0.5 hover:border-primary hover:shadow-md' : ''
  return (
    <div
      className={`card ${className} ${hoverClass}`}
      {...props}
    />
  )
}