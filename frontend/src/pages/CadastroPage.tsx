import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { authApi } from '../api'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import AdSlot from '../components/AdSlot'
import PublicHeader from '../components/PublicHeader'
import PublicFooter from '../components/PublicFooter'
import Seo from '../components/Seo'
import Button from '../components/Button'
import Input from '../components/Input'

const ADSENSE_SLOT_LOGIN = (import.meta.env.VITE_ADSENSE_SLOT_LOGIN as string | undefined) || ''

type Profile = 'inst' | 'aluno'

export default function CadastroPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [profile, setProfile] = useState<Profile>('inst')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [classCode, setClassCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const isAluno = profile === 'aluno'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await authApi.register({
        name,
        email,
        password,
        class_code: classCode,
      })
      await login(email, password)
      navigate('/painel', { replace: true })
    } catch {
      setError('Não foi possível criar sua conta. Tente novamente ou entre em contato pelo /contato.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-surface text-ink-700 dark:text-ink-500 font-sans">
      <Seo
        title="Criar conta | Prova Online"
        description="Cadastre sua escola, professor ou aluno na Prova Online."
        path="/criar-conta"
      />
      <PublicHeader />

      <div className="max-w-2xl mx-auto px-6 py-12">
        <div className="lg:max-w-xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-display font-bold text-2xl text-ink-900 dark:text-ink-900">
              Criar conta na Prova Online
            </h2>
            <Link
              to="/entrar"
              className="text-sm font-medium text-primary hover:text-primary-hover underline underline-offset-4"
            >
              Já tem conta? Entrar
            </Link>
          </div>

          {/* Seletor de perfil */}
          <div className="mb-6 flex gap-2">
            <button
              onClick={() => setProfile('inst')}
              className={`flex-1 py-3 rounded-xl font-medium text-sm transition-all border-2 ${
                !isAluno
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-line bg-transparent text-ink-700 dark:text-ink-400 hover:border-primary-hover'
              }`}
            >
              Instituição / Professor
            </button>
            <button
              onClick={() => setProfile('aluno')}
              className={`flex-1 py-3 rounded-xl font-medium text-sm transition-all border-2 ${
                isAluno
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-line bg-transparent text-ink-700 dark:text-ink-400 hover:border-primary-hover'
              }`}
            >
              Aluno
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800/50 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wide mb-1">
                Nome completo
              </label>
              <Input
                label=""
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Maria Silva"
                autoComplete="name"
                required
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wide mb-1">
                E-mail
              </label>
              <Input
                label=""
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="seu@email.com"
                autoComplete="email"
                required
                className="w-full"
              />
            </div>

            <div className="relative">
              <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wide mb-1">
                Senha
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                className="input w-full pr-10"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(s => !s)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute right-3 top-1/2 -translate-y-1/2 px-2 text-ink-400 hover:text-ink-900 dark:hover:text-ink-900 transition-colors shrink-0"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {isAluno && (
              <div>
                <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wide mb-1">
                  Código da turma
                </label>
                <Input
                  label=""
                  type="text"
                  value={classCode}
                  onChange={e => setClassCode(e.target.value)}
                  placeholder="ABC12345"
                  autoComplete="off"
                  required
                  className="w-full"
                />
                <p className="text-xs text-ink-400 mt-1">
                  Código fornecido pela sua escola para vincular sua conta à turma.
                </p>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={loading}
              className="w-full py-3 mt-2"
            >
              {loading ? 'Criando conta…' : 'Criar conta'}
            </Button>
          </form>

          <p className="text-center text-xs text-ink-500 dark:text-ink-400 mt-6">
            Já tem conta?{' '}
            <Link to="/entrar" className="text-primary font-semibold hover:underline">
              Entrar
            </Link>
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 pb-12">
        <AdSlot slot={ADSENSE_SLOT_LOGIN} className="h-24" />
      </div>
      <PublicFooter />
    </div>
  )
}