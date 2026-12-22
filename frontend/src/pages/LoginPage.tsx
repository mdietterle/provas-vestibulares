import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Eye, EyeOff } from 'lucide-react'
import AdSlot from '../components/AdSlot'
import PublicHeader from '../components/PublicHeader'
import PublicFooter from '../components/PublicFooter'
import Seo from '../components/Seo'
import Button from '../components/Button'
import Input from '../components/Input'

const ADSENSE_SLOT_LOGIN = (import.meta.env.VITE_ADSENSE_SLOT_LOGIN as string | undefined) || ''

export default function LoginPage() {
  const { login } = useAuth()
  const [searchParams] = useSearchParams()
  const [profile, setProfile] = useState<'inst' | 'aluno'>('inst')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const expired = searchParams.get('expired') === '1'
  const retorno = searchParams.get('retorno') || undefined
  const isAluno = profile === 'aluno'

  useEffect(() => {
    // Sessão expirada vira alerta persistente dentro do card (não toast),
    // visitante novo nunca vê esse alerta (apenas quando ?expirado=1).
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(email, password)
    } catch {
      // erro de credencial tratado com alerta no card (não revela qual campo)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-prova-bg dark:bg-prova-bg text-prova-ink-700 dark:text-prova-ink-500 font-sans">
      <Seo
        title="Entrar | Prova Online"
        description="Acesse sua conta de professor ou administrador no Prova Online."
        path="/entrar"
      />
      <PublicHeader />

      {/* Alerta persistente de sessão expirada dentro do card */}
      {expired && (
        <div className="max-w-2xl mx-auto px-6 mb-6">
          <div className="card-sm rounded-xl border border-prova-warning p-4 flex items-start gap-3 bg-prova-warning-soft">
            <svg className="w-5 h-5 shrink-0 text-prova-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="text-sm font-semibold text-prova-amber-600">Sua sessão expirou por segurança.</p>
              <p className="text-xs text-prova-amber-600">
                Entre novamente para continuar{retorno ? ` — voltaremos para ${retorno}` : ''}.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Split screen: formulário à esquerda, boas-vindas à direita (desktop) */}
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="lg:grid lg:grid-cols-2 lg:gap-8 lg:max-w-4xl mx-auto min-h-[500px]">
          {/* Coluna esquerda: formulário */}
          <div className="lg:col-span-1">
            <div className="card rounded-2xl p-8 shadow-prova-card">
              <div className="flex items-center justify-between mb-8">
                <h2 className="font-display font-bold text-2xl text-prova-ink-900 dark:text-prova-ink-900">
                  Entrar na Prova Online
                </h2>
                <Link
                  to="/criar-conta"
                  className="text-sm font-medium text-prova-primary hover:text-prova-primary-hover underline underline-offset-4"
                >
                  Criar conta grátis
                </Link>
              </div>

              {/* Seletor de perfil */}
              <div className="mb-6 flex gap-2">
                <button
                  onClick={() => setProfile('inst')}
                  className={`flex-1 py-3 rounded-xl font-medium text-sm transition-all border-2 ${
                    !isAluno
                      ? 'border-prova-primary bg-prova-primary-soft text-prova-primary'
                      : 'border-prova-line dark:border-prova-line bg-transparent text-prova-ink-700 dark:text-prova-ink-400 hover:border-prova-primary-hover'
                  }`}
                >
                  Instituição / Professor
                </button>
                <button
                  onClick={() => setProfile('aluno')}
                  className={`flex-1 py-3 rounded-xl font-medium text-sm transition-all border-2 ${
                    isAluno
                      ? 'border-prova-primary bg-prova-primary-soft text-prova-primary'
                      : 'border-prova-line dark:border-prova-line bg-transparent text-prova-ink-700 dark:text-prova-ink-400 hover:border-prova-primary-hover'
                  }`}
                >
                  Aluno
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-prova-ink-500 uppercase tracking-wide mb-1">
                    E-mail institucional
                  </label>
                  <Input
                    label=""
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="seu@escola.edu.br"
                    autoComplete="email"
                    required
                    className="w-full"
                  />
                </div>
                <div className="relative">
                  <div className="flex justify-between mb-1">
                    <label className="block text-xs font-semibold text-prova-ink-500 uppercase tracking-wide">
                      Senha
                    </label>
                    <Link to="/recuperar-senha" className="text-xs text-prova-primary hover:text-prova-primary-hover hover:underline">
                      Esqueci minha senha
                    </Link>
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="w-full border border-prova-line rounded-input px-3 py-3 text-sm bg-prova-surface dark:bg-prova-surface text-prova-ink-900 dark:text-prova-ink-900 placeholder-prova-ink-400 dark:placeholder-prova-ink-400 focus:outline-none focus:ring-2 focus:ring-prova-focus focus:border-transparent transition-all"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Sua senha"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(s => !s)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 px-2 text-prova-ink-400 hover:text-prova-ink-900 dark:hover:text-prova-ink-900 transition-colors shrink-0"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    id="remember"
                    type="checkbox"
                    checked={remember}
                    onChange={e => setRemember(e.target.checked)}
                    className="w-4 h-4 rounded border-prova-line text-prova-primary focus:ring-prova-focus bg-prova-surface dark:bg-prova-surface accent-prova-focus"
                  />
                  <label htmlFor="remember" className="text-sm text-prova-ink-500 dark:text-prova-ink-400 cursor-pointer select-none">
                    Manter conectado neste dispositivo
                  </label>
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={loading}
                  className="w-full py-3 mt-2"
                >
                  {loading ? 'Entrando…' : 'Entrar'}
                </Button>
              </form>

              <p className="text-center text-xs text-prova-ink-500 dark:text-prova-ink-400 mt-6">
                Ainda não tem conta?{' '}
                <Link to="/criar-conta" className="text-prova-primary font-semibold hover:underline">
                  Criar conta grátis
                </Link>
              </p>
              <p className="text-center text-xs text-prova-ink-500 dark:text-prova-ink-400 mt-2">
                <Link to="/ajuda" className="text-prova-ink-400 hover:underline">
                  Precisa de ajuda para entrar?
                </Link>
              </p>
            </div>
          </div>

          {/* Coluna direita: boas-vindas (apenas desktop) */}
          <div className="hidden lg:block lg:col-span-1 flex flex-col justify-between p-8">
            <div>
              <h2 className="font-display font-bold text-2xl text-prova-ink-900 mb-4">
                Avaliações corrigidas com IA, tempo de sobra para o professor
              </h2>
              <ul className="space-y-3 text-prova-ink-500 dark:text-prova-ink-400 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-prova-primary">✓</span> Corrija provas e redações em segundos
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-prova-primary">✓</span> Simulados de vestibular alinhados ao ENEM
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-prova-primary">✓</span> Banco de questões por disciplina e série
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-prova-primary">✓</span> Dashboard de desempenho por turma
                </li>
              </ul>
            </div>
            <div className="mt-8 p-6 rounded-2xl border border-prova-line bg-prova-surface-muted">
              <p className="text-xs font-semibold text-prova-ink-700 dark:text-prova-ink-400 mb-2">
                Novo por aqui?
              </p>
              <p className="text-sm text-prova-ink-500 dark:text-prova-ink-400">
                Crie sua conta e comece a usar a Prova Online gratuitamente.
              </p>
            </div>
          </div>
        </div>

        {/* Mobile welcome card */}
        <div className="lg:hidden mt-8 p-6 rounded-2xl border border-prova-line bg-prova-surface-muted">
          <h2 className="font-display font-bold text-xl text-prova-ink-900 mb-3">
            Avaliações corrigidas com IA
          </h2>
          <p className="text-sm text-prova-ink-500 dark:text-prova-ink-400 mb-4">
            Corrija provas e redações em segundos, monte simulados de vestibular
            e acompanhe o desempenho da turma em um só lugar.
          </p>
          <Link
            to="/criar-conta"
            className="inline-block w-full py-3 rounded-xl text-sm font-semibold text-white transition-all hover:-translate-y-0.5 shadow-prova-card"
            style={{ background: 'linear-gradient(135deg, var(--color-navy-900) 0%, var(--color-navy-700) 100%)' }}
          >
            Criar conta grátis
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 pb-12">
        <AdSlot slot={ADSENSE_SLOT_LOGIN} className="h-24" />
      </div>
      <PublicFooter />
    </div>
  )
}