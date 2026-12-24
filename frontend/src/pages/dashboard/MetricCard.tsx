import type { Tone } from './tones'
import { TONE_BADGE } from './tones'

export function MetricCard({
  label, value, icon, tone, sub, loading,
}: {
  label: string
  value: string | number
  icon: React.ReactNode
  tone: Tone
  sub?: string
  loading?: boolean
}) {
  return (
    <div className="bg-prova-surface rounded-xl border border-prova-line p-5 shadow-prova-card">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${TONE_BADGE[tone]}`}>
          {loading ? <div className="w-5 h-5 rounded bg-prova-line animate-pulse" /> : icon}
        </div>
      </div>
      {loading ? (
        <div className="space-y-2">
          <div className="h-7 w-16 rounded bg-prova-line animate-pulse" />
          <div className="h-4 w-24 rounded bg-prova-line animate-pulse" />
        </div>
      ) : (
        <>
          <p className="font-display text-2xl font-bold text-prova-ink-900">{value}</p>
          <p className="text-sm text-prova-ink-700 mt-0.5">{label}</p>
          {sub && <p className="text-xs text-prova-ink-500 mt-1">{sub}</p>}
        </>
      )}
    </div>
  )
}
