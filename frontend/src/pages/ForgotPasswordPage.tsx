import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { authApi } from '../api'
import PublicHeader from '../components/PublicHeader'
import PublicFooter from '../components/PublicFooter'

export default function ForgotPasswordPage() {
  const [searchParams] = useSearchParams()
  const isStudent = searchParams.get('from') === 'aluno'
  const loginPath = isStudent ? '/aluno' : '/entrar'

  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      // Resposta do backend é sempre genérica — não revela se o e-mail existe.
      await authApi.forgotPassword(email.trim())
      setSent(true)
    } catch {
      setError('Não foi possível enviar agora. Verifique sua conexão e tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col font-sans bg-surface text-ink-700 dark:text-ink-500">
      <PublicHeader />
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="card rounded-2xl p-8 shadow-lg">
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #0B2547 0%, #123A6D 100%)' }}>
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <span className="font-brand font-bold text-ink-900 dark:text-ink-900 text-lg tracking-tight">Prova Online</span>
            </div>

            {sent ? (
              <div className="text-center">
                <div className="w-14 h-14 mx-auto mb-4 rounded-full flex items-center justify-center bg-teal-soft">
                  <svg className="w-7 h-7 text-teal-600 dark:text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-ink-900 mb-2">Verifique seu e-mail</h2>
                <p className="text-sm text-ink-500 dark:text-ink-400 mb-6">
                  Se <strong className="text-ink-900 dark:text-ink-900">{email.trim()}</strong> estiver cadastrado, enviamos um link
                  para você redefinir a senha. Confira também a caixa de spam.
                </p>
                <Link
                  to={loginPath}
                  className="inline-block w-full py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:-translate-y-0.5 shadow-[0_2px_10px_rgba(0,35,111,0.25)]"
                  style={{ background: 'linear-gradient(135deg, #0B5FA5 0%, #094E88 100%)' }}
                >
                  Voltar para o login
                </Link>
              </div>
            ) : (
              <>
                {error && (
                  <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800/50 dark:bg-red-950/40 dark:text-red-300">
                    {error}
                  </div>
                )}
                <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-ink-900 mb-1">Esqueceu sua senha?</h2>
                <p className="text-sm text-ink-500 dark:text-ink-400 mb-6">
                  Informe seu e-mail cadastrado e enviaremos um link para você criar uma nova senha.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wide mb-1">E-mail</label>
                    <input
                      type="email"
                      className="input w-full"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seu@email.com"
                      autoComplete="email"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 rounded-lg text-sm font-semibold text-white transition-all disabled:opacity-60 mt-1 shadow-[0_2px_10px_rgba(0,35,111,0.25)]"
                    style={{ background: 'linear-gradient(135deg, #0B5FA5 0%, #094E88 100%)' }}
                  >
                    {submitting ? 'Enviando...' : 'Enviar link de redefinição'}
                  </button>
                </form>
              </>
            )}

            <p className="text-center text-xs text-ink-500 dark:text-ink-400 mt-6">
              Lembrou a senha?{' '}
              <Link to={loginPath} className="text-primary font-semibold hover:underline">Voltar para o login</Link>
            </p>
          </div>
        </div>
      </div>
      <PublicFooter />
    </div>
  )
}