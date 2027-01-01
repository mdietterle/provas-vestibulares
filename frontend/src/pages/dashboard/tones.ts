export type Tone = 'red' | 'amber' | 'green' | 'blue' | 'gray' | 'navy' | 'purple' | 'orange' | 'teal'

export const TONE_BADGE: Record<Tone, string> = {
  red:    'bg-prova-danger/10 text-prova-danger dark:bg-prova-danger/30 dark:text-prova-danger',
  amber:  'bg-prova-warning/10 text-prova-warning dark:bg-prova-warning/30 dark:text-prova-warning',
  green:  'bg-prova-success/10 text-prova-success dark:bg-prova-success/30 dark:text-prova-success',
  blue:   'bg-prova-primary/10 text-prova-primary dark:bg-prova-primary/30 dark:text-prova-primary',
  gray:   'bg-prova-surface-muted text-prova-ink-500 dark:bg-prova-navy-900/30 dark:text-prova-ink-400',
  navy:   'bg-prova-navy-900 text-prova-ink-400 dark:bg-prova-navy-900 dark:text-prova-ink-400',
  purple: 'bg-prova-surface-muted text-prova-ink-500 dark:bg-prova-navy-900/30 dark:text-prova-ink-400',
  orange: 'bg-prova-warning/10 text-prova-warning dark:bg-prova-warning/30 dark:text-prova-warning',
  teal:   'bg-prova-surface-muted text-prova-ink-500 dark:bg-prova-navy-900/30 dark:text-prova-ink-400',
}

export const TONE_TEXT: Record<Tone, string> = {
  red:    'text-prova-danger dark:text-prova-danger',
  amber:  'text-prova-ink-500 dark:text-prova-ink-400',
  green:  'text-prova-success dark:text-prova-success',
  blue:   'text-prova-primary dark:text-prova-primary',
  gray:   'text-prova-ink-500 dark:text-prova-ink-400',
  navy:   'text-prova-ink-500 dark:text-prova-ink-400',
  purple: 'text-prova-ink-500 dark:text-prova-ink-400',
  orange: 'text-prova-warning dark:text-prova-warning',
  teal:   'text-prova-ink-500 dark:text-prova-ink-400',
}

export const TONE_DOT: Record<Tone, string> = {
  red:    'bg-prova-danger',
  amber:  'bg-prova-ink-500',
  green:  'bg-prova-success',
  blue:   'bg-prova-primary',
  gray:   'bg-prova-ink-400',
  navy:   'bg-prova-ink-400 dark:bg-prova-ink-400',
  purple: 'bg-prova-ink-500',
  orange: 'bg-prova-warning',
  teal:   'bg-prova-ink-500',
}

export const TONE_PANEL: Record<'red' | 'amber', string> = {
  red:   'bg-prova-danger/10 border-prova-danger/20 dark:bg-prova-danger/30 dark:border-prova-danger/40',
  amber: 'bg-prova-surface-muted border-prova-surface muted dark:bg-prova-navy-900/30 dark:border-prova-ink-500/40',
}

export const TONE_BG: Record<Tone, string> = {
  red:    'bg-prova-danger/10 dark:bg-prova-danger/30',
  amber:  'bg-prova-warning/10 dark:bg-prova-warning/30',
  green:  'bg-prova-success/10 dark:bg-prova-success/30',
  blue:   'bg-prova-primary/10 dark:bg-prova-primary/30',
  gray:   'bg-prova-surface-muted dark:bg-prova-navy-900/30',
  navy:   'bg-prova-navy-900 dark:bg-prova-navy-900',
  purple: 'bg-prova-surface-muted dark:bg-prova-navy-900/30',
  orange: 'bg-prova-warning/10 dark:bg-prova-warning/30',
  teal:   'bg-prova-surface-muted dark:bg-prova-navy-900/30',
}
