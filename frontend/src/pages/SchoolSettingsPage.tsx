import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { institutionsApi, usageApi, type UsageSummary } from '../api'
import { useAuth } from '../contexts/AuthContext'
import type { Institution } from '../types'

// CNPJ mask: formats raw digits into 00.000.000/0000-00
function formatCNPJ(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 14)
  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2')
}

// Validates CNPJ check digits (mod 11 algorithm)
function isValidCNPJ(cnpj: string): boolean {
  const digits = cnpj.replace(/\D/g, '')
  if (digits.length !== 14) return false
  if (/^(\d)\1{13}$/.test(digits)) return false // all same digit
  const calc = (len: number) => {
    let sum = 0
    let pos = len - 7
    for (let i = 0; i < len; i++) {
      sum += parseInt(digits[i]) * pos--
      if (pos < 2) pos = 9
    }
    const result = sum % 11 < 2 ? 0 : 11 - (sum % 11)
    return result === parseInt(digits[len])
  }
  return calc(12) && calc(13)
}

export default function SchoolSettingsPage() {
  const { user } = useAuth()
  const [inst, setInst] = useState<Institution | null>(null)
  const [name, setName] = useState('')
  const [cnpj, setCnpj] = useState('')
  const [cnpjError, setCnpjError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const [usage, setUsage] = useState<UsageSummary | null>(null)
  const [aiAutoSuggest, setAiAutoSuggest] = useState(true)

  // Mesma fonte de dados de /usage e /subscription — antes esta página
  // mostrava um badge "Premium AI" com números fixos no código (3.200
  // geradas / 1.800 disponíveis / 64%), nunca ligados a nenhuma API, sempre
  // divergentes do plano e uso reais da conta.
  const aiUsed = usage ? usage.totals.ai_generation + usage.totals.ai_correction : 0
  const genLimit = usage?.limits_per_professor.ai_generation ?? null
  const corLimit = usage?.limits_per_professor.ai_correction ?? null
  const activeProfessors = usage?.professors.active ?? 0
  const aiLimit = usage && genLimit !== null && corLimit !== null
    ? (genLimit + corLimit) * activeProfessors
    : null
  const aiAvailable = aiLimit !== null ? Math.max(0, aiLimit - aiUsed) : null
  const aiPct = aiLimit !== null && aiLimit > 0 ? Math.min(100, Math.round((aiUsed / aiLimit) * 100)) : 0

  const load = () =>
    institutionsApi.list().then((r) => {
      const i = r.data[0]
      if (i) { setInst(i); setName(i.name); setCnpj(i.cnpj ?? '') }
    })

  useEffect(() => { load() }, [])
  useEffect(() => { usageApi.summary().then(r => setUsage(r.data)).catch(() => {}) }, [])

  const handleCnpjChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCNPJ(e.target.value)
    setCnpj(formatted)
    // Clear error while typing; validate on blur or submit
    if (cnpjError) setCnpjError('')
  }

  const handleCnpjBlur = () => {
    const digits = cnpj.replace(/\D/g, '')
    if (digits.length > 0 && !isValidCNPJ(cnpj)) {
      setCnpjError('CNPJ inválido. Verifique os dígitos.')
    } else {
      setCnpjError('')
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inst) return
    // Validate CNPJ before saving
    const digits = cnpj.replace(/\D/g, '')
    if (digits.length > 0 && !isValidCNPJ(cnpj)) {
      setCnpjError('CNPJ inválido. Verifique os dígitos.')
      return
    }
    setSaving(true)
    try {
      await institutionsApi.update(inst.id, { name, cnpj: cnpj || undefined })
      toast.success('Dados salvos')
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro ao salvar')
    } finally {
      setSaving(false)
    }
  }

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !inst) return
    if (file.size > 2 * 1024 * 1024) { toast.error('Imagem muito grande. Máximo 2 MB.'); return }
    setUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      await institutionsApi.uploadLogo(inst.id, form)
      toast.success('Logo atualizado')
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro ao enviar logo')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleRemoveLogo = async () => {
    if (!inst) return
    try {
      await institutionsApi.removeLogo(inst.id)
      toast.success('Logo removido')
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro')
    }
  }

  if (!inst) return (
    <div className="flex flex-col items-center justify-center py-24 text-prova-ink-400">
      <svg className="animate-spin mb-3" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </svg>
      <p className="text-sm">Carregando configurações...</p>
    </div>
  )

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold font-display text-prova-primary">Configurações</h1>
        <p className="text-sm text-prova-ink-500 mt-0.5">Gerencie as informações da sua instituição</p>
      </div>

      {/* Logo card */}
      <div className="rounded-2xl border border-prova-line bg-prova-surface p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-prova-primary-soft dark:bg-prova-surface-muted">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>
          <h2 className="font-semibold text-prova-ink-900">Logo da Escola</h2>
        </div>

        <div className="flex items-center gap-6">
          {/* Logo preview */}
          <div
            className={`w-24 h-24 rounded-2xl border-2 border-dashed flex items-center justify-center overflow-hidden flex-shrink-0 transition-colors ${
              inst.logo
                ? 'border-prova-primary dark:border-prova-ink-400 bg-prova-surface dark:bg-prova-surface-muted'
                : 'border-prova-line bg-prova-surface-muted'
            }`}
          >
            {inst.logo ? (
              <img src={inst.logo} alt="Logo" className="w-full h-full object-contain" />
            ) : (
              <div className="flex flex-col items-center gap-1 text-prova-ink-400">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                <span className="text-xs text-center leading-tight">Sem logo</span>
              </div>
            )}
          </div>

          <div className="space-y-3 flex-1">
            <p className="text-sm text-prova-ink-500 leading-relaxed">
              PNG, JPEG ou WebP — máximo <span className="font-semibold text-prova-ink-900 dark:text-prova-ink-100">2 MB</span>. Recomendado: fundo transparente, 200 × 200 px.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold shadow-sm transition-all hover:opacity-90 active:scale-95 disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, var(--color-prova-primary) 0%, var(--color-prova-primary-hover) 100%)' }}
              >
                {uploading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                    </svg>
                    Enviando…
                  </>
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" />
                      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                    </svg>
                    {inst.logo ? 'Trocar logo' : 'Enviar logo'}
                  </>
                )}
              </button>
              {inst.logo && (
                <button
                  onClick={handleRemoveLogo}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-prova-line text-prova-ink-700 text-sm font-semibold transition-colors hover:bg-prova-danger/10 hover:border-prova-danger hover:text-prova-danger"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14H6L5 6" />
                    <path d="M10 11v6M14 11v6" />
                    <path d="M9 6V4h6v2" />
                  </svg>
                  Remover
                </button>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleLogoUpload}
            />
          </div>
        </div>
      </div>

      {/* Institution data card */}
      <div className="rounded-2xl border border-prova-line bg-prova-surface p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-prova-primary-soft dark:bg-prova-surface-muted">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <h2 className="font-semibold text-prova-ink-900">Dados da Instituição</h2>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Nome da Escola</label>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Escola Estadual João da Silva"
              required
            />
          </div>
          <div>
            <label className="label">
              CNPJ
              <span className="ml-1 text-prova-ink-400 font-normal">(opcional)</span>
            </label>
            <input
              className={`input ${cnpjError ? 'border-prova-danger focus:border-prova-danger' : ''}`}
              value={cnpj}
              onChange={handleCnpjChange}
              onBlur={handleCnpjBlur}
              placeholder="00.000.000/0000-00"
              maxLength={18}
              aria-invalid={!!cnpjError}
              aria-describedby={cnpjError ? 'cnpj-error' : undefined}
            />
            {cnpjError && (
              <p id="cnpj-error" className="text-xs text-prova-danger mt-1" role="alert">{cnpjError}</p>
            )}
          </div>
          <div className="flex justify-end pt-2 border-t border-prova-line">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90 active:scale-95 disabled:opacity-60"
              style={{ background: 'linear-gradient(135deg, var(--color-prova-primary) 0%, var(--color-prova-primary-hover) 100%)' }}
            >
              {saving ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Salvando…
                </>
              ) : (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                    <polyline points="17 21 17 13 7 13 7 21" />
                    <polyline points="7 3 7 8 15 8" />
                  </svg>
                  Salvar alterações
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* AI Settings card */}
      <div className="rounded-2xl border border-prova-line bg-prova-surface p-6" className="shadow-prova-card">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--color-prova-amber-600), var(--color-prova-primary))' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h2 className="font-semibold text-prova-ink-900">Configurações de IA</h2>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: 'linear-gradient(135deg, var(--color-prova-amber-600), var(--color-prova-primary))', color: '#fff' }}>
            Plano {usage?.plan.label ?? '...'}
          </span>
        </div>

        {/* Consumo atual — mesmos dados de /usage, nunca hardcoded aqui */}
        <div className="rounded-xl border border-prova-line bg-prova-surface-muted p-4 mb-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-prova-ink-500 mb-3">Consumo atual do mês</p>
          {!usage ? (
            <p className="text-sm text-prova-ink-500">Carregando...</p>
          ) : !usage.plan.ai_enabled ? (
            <p className="text-sm text-prova-ink-500">
              O plano {usage.plan.label} não inclui IA. <Link to="/plans" className="text-prova-amber-600 font-semibold hover:underline">Ver planos com IA</Link>.
            </p>
          ) : (
            <>
              <div className="flex justify-between mb-2">
                <div className="text-center">
                  <p className="text-xl font-bold text-prova-ink-900">{aiUsed.toLocaleString('pt-BR')}</p>
                  <p className="text-[11px] text-prova-ink-500 uppercase tracking-wide">Usadas (geração + correção)</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-prova-amber-600">{aiAvailable !== null ? aiAvailable.toLocaleString('pt-BR') : '∞'}</p>
                  <p className="text-[11px] text-prova-ink-500 uppercase tracking-wide">Disponíveis</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-prova-ink-900">{aiLimit !== null ? `${aiPct}%` : '—'}</p>
                  <p className="text-[11px] text-prova-ink-500 uppercase tracking-wide">Utilizado</p>
                </div>
              </div>
              {aiLimit !== null && (
                <div className="h-2 rounded-full overflow-hidden bg-prova-line">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${aiPct}%`,
                      background: aiPct > 85 ? 'var(--color-prova-danger)' : aiPct > 60 ? 'var(--color-prova-amber-600)' : 'linear-gradient(90deg, var(--color-prova-primary), var(--color-prova-teal-600))',
                    }}
                  />
                </div>
              )}
              <p className="text-xs text-prova-ink-500 mt-1.5">
                Limite mensal soma o de cada professor ({activeProfessors} ativo{activeProfessors !== 1 ? 's' : ''}) — ajuste em{' '}
                <Link to="/painel/usage" className="text-prova-amber-600 font-semibold hover:underline">Uso &amp; Limites</Link>.
              </p>
            </>
          )}
        </div>

        {/* Toggle Sugestão Automática — gated to Pro/Enterprise plans */}
        {(() => {
          const planKey = usage?.plan.key?.toLowerCase() ?? ''
          const isProOrAbove = planKey === 'pro' || planKey === 'enterprise'
          return (
            <div className="flex items-center justify-between py-3 border-t border-prova-line">
              <div>
                <p className="text-sm font-medium text-prova-ink-800 flex items-center gap-1.5">
                  Sugestão Automática
                  {!isProOrAbove && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  )}
                </p>
                <p className="text-xs text-prova-ink-500">
                  {isProOrAbove
                    ? 'IA sugere questões ao criar novas provas'
                    : 'Disponível no plano Pro'}
                </p>
              </div>
              <button
                onClick={() => isProOrAbove && setAiAutoSuggest(v => !v)}
                disabled={!isProOrAbove}
                aria-label={isProOrAbove ? 'Alternar sugestão automática' : 'Sugestão automática disponível no plano Pro'}
                className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
                  !isProOrAbove
                    ? 'bg-prova-line dark:bg-prova-surface-muted cursor-not-allowed opacity-60'
                    : aiAutoSuggest
                      ? ''
                      : 'bg-prova-line dark:bg-prova-surface-muted'
                }`}
                style={isProOrAbove && aiAutoSuggest ? { background: 'linear-gradient(135deg, var(--color-prova-primary), var(--color-prova-primary-hover))' } : undefined}
              >
                <span
                  className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform"
                  style={{ transform: aiAutoSuggest && isProOrAbove ? 'translateX(20px)' : 'translateX(0)' }}
                />
              </button>
            </div>
          )
        })()}
      </div>

      {/* Info card */}
      <div
        className="rounded-2xl border border-prova-line p-5 bg-gradient-to-br from-prova-primary-soft to-prova-success-soft dark:from-prova-surface-muted dark:to-prova-surface-muted"
      >
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, var(--color-prova-amber-600), var(--color-prova-primary))' }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold mb-1 text-prova-primary">Sobre as configurações</p>
            <p className="text-sm text-prova-ink-500 leading-relaxed">
              O nome e o logo da instituição aparecem nos cabeçalhos das provas geradas em PDF e nos relatórios exportados. Mantenha os dados sempre atualizados para uma apresentação profissional.
            </p>
          </div>
        </div>
      </div>

      {/* Account info (read-only) */}
      {user && (
        <div className="rounded-2xl border border-prova-line bg-prova-surface p-6">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-prova-primary-soft dark:bg-prova-surface-muted">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <h2 className="font-semibold text-prova-ink-900">Conta Atual</h2>
          </div>
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-bold flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, var(--color-prova-primary) 0%, var(--color-prova-primary-hover) 100%)', color: '#fff' }}
            >
              {user.name?.charAt(0).toUpperCase() ?? '?'}
            </div>
            <div>
              <p className="font-semibold text-prova-ink-900">{user.name}</p>
              <p className="text-sm text-prova-ink-500">{user.email}</p>
              <span
                className="inline-block mt-1 text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize bg-prova-primary-soft dark:bg-prova-surface-muted text-[#0d9488] dark:text-slate-300"
              >
                {user.role === 'admin' ? 'Administrador' : user.role === 'professor' ? 'Professor' : 'Aluno'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
