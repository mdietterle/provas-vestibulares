import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import ThemeToggle from './ThemeToggle'

const LOGO = (
  <div className="flex items-center gap-2">
    <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, var(--color-navy-900) 0%, var(--color-navy-700) 100%)' }}>
      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    </div>
    <span className="font-brand font-bold text-prova-ink-900 dark:text-prova-ink-900 text-lg tracking-tight">Prova Online</span>
  </div>
)

const NAV_LINKS = [
  { to: '/universidades', label: 'Universidades' },
  { to: '/calendario', label: 'Calendário' },
  { to: '/ajuda', label: 'Ajuda' },
  { to: '/precos', label: 'Preços' },
]

/** Header compartilhado por todas as páginas públicas — mesmo conjunto de links,
 * mesma ordem, em toda parte. */
export default function PublicHeader() {
  const { user } = useAuth()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  const activePath = (to: string) => location.pathname === to

  return (
    <nav className="bg-prova-bg/90 dark:bg-prova-bg/90 backdrop-blur-md sticky top-0 z-50 border-b border-prova-line">
      <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/">{LOGO}</Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-5 text-sm">
          {NAV_LINKS.map(l => (
            <Link
              key={l.to}
              to={l.to}
              className={`font-medium text-prova-ink-700 dark:text-prova-ink-500 hover:text-prova-primary dark:hover:text-prova-primary transition-colors ${activePath(l.to) ? 'text-prova-primary font-semibold' : ''}`}
            >
              {l.label}
            </Link>
          ))}
          {user ? (
            <Link
              to="/painel"
              className="px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:-translate-y-0.5 shadow-prova-card"
              style={{ background: 'linear-gradient(135deg, var(--color-navy-900) 0%, var(--color-navy-700) 100%)' }}
            >
              Ir para o painel
            </Link>
          ) : (
            <>
              <Link to="/entrar?perfil=aluno" className="font-medium text-prova-ink-700 dark:text-prova-ink-500 hover:text-prova-primary dark:hover:text-prova-primary transition-colors">
                Sou aluno
              </Link>
              <Link
                to="/entrar"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:-translate-y-0.5 shadow-prova-card"
                style={{ background: 'linear-gradient(135deg, var(--color-navy-900) 0%, var(--color-navy-700) 100%)' }}
              >
                Entrar
              </Link>
            </>
          )}
          <ThemeToggle />
        </div>

        {/* Mobile: tema sempre visível + hamburger pro resto do menu */}
        <div className="md:hidden flex items-center gap-1">
          <ThemeToggle />
          <button
            type="button"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={open}
            onClick={() => setOpen(o => !o)}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-prova-ink-700 dark:text-prova-ink-400 hover:bg-prova-surface-muted dark:hover:bg-prova-surface-muted transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              {open
                ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-prova-line bg-prova-surface dark:bg-prova-surface px-6 py-4 flex flex-col gap-3 text-sm">
          {NAV_LINKS.map(l => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className={`font-medium text-prova-ink-700 dark:text-prova-ink-500 hover:text-prova-primary dark:hover:text-prova-primary ${activePath(l.to) ? 'text-prova-primary font-semibold' : ''}`}>
              {l.label}
            </Link>
          ))}
          {user ? (
            <Link to="/painel" onClick={() => setOpen(false)} className="font-semibold text-prova-ink-700 dark:text-prova-ink-500">
              Ir para o painel
            </Link>
          ) : (
            <>
              <Link to="/aluno" onClick={() => setOpen(false)} className="font-medium text-prova-ink-700 dark:text-prova-ink-500 hover:text-prova-primary dark:hover:text-prova-primary">
                Sou aluno
              </Link>
              <Link to="/entrar" onClick={() => setOpen(false)} className="font-semibold text-prova-ink-700 dark:text-prova-ink-500">
                Entrar
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}