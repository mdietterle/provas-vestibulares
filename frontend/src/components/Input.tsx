import { forwardRef, InputHTMLAttributes } from 'react'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', label, error, ...props }, ref) => {
    const baseClasses = 'input'
    return (
      <div className="w-full">
        {label && <label className="label">{label}</label>}
        <input
          ref={ref}
          className={`${baseClasses} ${className} ${error ? 'border-prova-danger focus:ring-prova-danger' : ''}`}
          {...props}
        />
        {error && <p className="text-xs text-prova-danger dark:text-prova-danger mt-1">{error}</p>}
      </div>
    )
  }
)

Input.displayName = 'Input'
export default Input