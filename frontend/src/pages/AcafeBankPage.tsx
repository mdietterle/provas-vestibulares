import { useEffect, useState } from 'react'
import { acafeApi, subjectsApi } from '../api'
import type { AcafeQuestion } from '../api/acafe'
import type { Subject } from '../types'

const LETTERS = 'ABCD'

const AREA_COLORS: Record<string, string> = {
  'Língua Portuguesa': 'bg-prova-primary-soft text-prova-primary',
  'Língua Estrangeira': 'bg-prova-teal-soft text-prova-teal-600',
  'Matemática': 'bg-prova-amber-soft text-prova-amber-600',
  'Física': 'bg-prova-surface-soft text-prova-ink-700',
  'Química': 'bg-prova-danger-soft text-prova-danger',
  'Biologia': 'bg-prova-success-soft text-prova-success',
  'História': 'bg-prova-surface-soft text-prova-ink-700',
  'Geografia': 'bg-prova-surface-soft text-prova-ink-700',
  'Geral': 'bg-prova-surface-soft text-prova-ink-500',
}

function AreaBadge({ area }: { area: string | null }) {
  const cls = area ? (AREA_COLORS[area] ?? 'bg-prova-surface-soft text-prova-ink-500') : 'bg-prova-surface-soft text-prova-ink-400'
  return <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cls}`}>{area ?? 'Geral'}</span>
}

function PeriodBadge({ period }: { period: string | null }) {
  if (!period) return null
  const isWinter = period === 'Inverno'
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isWinter ? 'bg-prova-primary-soft text-prova-primary' : 'bg-prova-amber-soft text-prova-amber-600'}`}>
      {isWinter ? '❄️ Inverno' : '☀️ Verão'}
    </span>
  )
}

function LanguageBadge({ language }: { language: string | null }) {
  if (!language) return null
  const isEnglish = language === 'Inglês'
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isEnglish ? 'bg-prova-surface-soft text-prova-ink-700' : 'bg-prova-danger-soft text-prova-danger'}`}>
      {isEnglish ? '🇺🇸 Inglês' : '🇪🇸 Espanhol'}
    </span>
  )
}

interface ImportModalProps {
  question: AcafeQuestion
  subjects: Subject[]
  onClose: () => void
  onSuccess: () => void
}

function ImportModal({ question, subjects, onClose, onSuccess }: ImportModalProps) {
  const [subjectId, setSubjectId] = useState<number | ''>(subjects[0]?.id ?? '')
  const [difficulty, setDifficulty] = useState('medium')
  const [isPublic, setIsPublic] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleImport() {
    if (!subjectId) { setError('Selecione uma matéria.'); return }
    setLoading(true)
    setError('')
    try {
      await acafeApi.importQuestion({
        acafe_question_id: question.id,
        subject_id: subjectId as number,
        difficulty,
        is_public: isPublic,
      })
      onSuccess()
    } catch (e: unknown) {
      const err = e as { response?: { data?: { detail?: string } } }
      setError(err.response?.data?.detail ?? 'Erro ao importar questão.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-prova-ink-700 mb-1">Importar para meu banco</h2>
        <p className="text-sm text-prova-surface-soft0 mb-5">
          {question.exam_name} – Q{question.number}
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-prova-ink-700 mb-1">Matéria</label>
            <select
              value={subjectId}
              onChange={e => setSubjectId(Number(e.target.value))}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-prova-ink-500"
            >
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-prova-ink-700 mb-1">Dificuldade</label>
            <select
              value={difficulty}
              onChange={e => setDifficulty(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-prova-ink-500"
            >
              <option value="easy">Fácil</option>
              <option value="medium">Médio</option>
              <option value="hard">Difícil</option>
            </select>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={e => setIsPublic(e.target.checked)}
              className="w-4 h-4 rounded"
            />
            <span className="text-sm text-prova-ink-700">Tornar pública para minha escola</span>
          </label>
        </div>

        {error && <p className="mt-3 text-sm text-prova-danger-soft0">{error}</p>}

        <div className="flex gap-2 mt-6">
          <button onClick={onClose} className="flex-1 btn-secondary py-2 text-sm">Cancelar</button>
          <button
            onClick={handleImport}
            disabled={loading}
            className="flex-1 py-2 text-sm font-semibold rounded-lg bg-prova-ink-500 text-white hover:bg-[prova-ink-500] transition-colors disabled:opacity-50"
          >
            {loading ? 'Importando...' : 'Importar'}
          </button>
        </div>
      </div>
    </div>
  )
}

interface QuestionCardProps {
  question: AcafeQuestion
  onImport: () => void
  expanded: boolean
  onToggle: () => void
}

function QuestionCard({ question, onImport, expanded, onToggle }: QuestionCardProps) {
  return (
    <div className="card border border-prova-surface-soft hover:border-[prova-ink-500] dark:hover:border-[prova-ink-500] transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="shrink-0 w-9 h-9 rounded-full bg-[prova-primary-soft] flex items-center justify-center text-sm font-bold text-prova-ink-500">
            {question.number}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className="text-xs font-semibold text-prova-surface-soft0">{question.exam_name}</span>
              <PeriodBadge period={question.period} />
              {question.area && <AreaBadge area={question.area} />}
              <LanguageBadge language={question.language} />
            </div>
            <p className={`text-sm text-prova-ink-700 leading-relaxed whitespace-pre-line ${expanded ? '' : 'line-clamp-3'}`}>
              {question.statement}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onImport}
            title="Importar para meu banco"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[prova-primary-soft] dark:bg-prova-ink-700 text-prova-ink-500 dark:text-prova-ink-400 hover:bg-[prova-ink-500] dark:hover:bg-[prova-ink-500] transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Importar
          </button>
          <button
            onClick={onToggle}
            className="p-1.5 rounded-lg hover:bg-prova-surface-soft text-prova-ink-400 hover:text-prova-ink-700 transition-colors"
            title={expanded ? 'Recolher' : 'Expandir'}
          >
            <svg className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 space-y-3">
          {(() => {
            const imgs = question.images?.length
              ? [...question.images].sort((a, b) => a.order - b.order).map(i => i.image_base64)
              : (question.image_base64 ? [question.image_base64] : [])
            return imgs.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {imgs.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt={`Imagem ${i + 1} da questão ${question.number}`}
                    className="max-w-full max-h-64 rounded-lg border object-contain"
                  />
                ))}
              </div>
            )
          })()}
          <div className="space-y-2">
            {[...question.options].sort((a, b) => a.order - b.order).map((opt, i) => (
              <div
                key={opt.id}
                className={`flex items-start gap-2 px-3 py-2 rounded-lg text-sm ${
                  opt.is_correct
                    ? 'bg-prova-success-soft border border-prova-success-soft text-prova-success-soft'
                    : 'bg-prova-surface-soft text-prova-ink-700'
                }`}
              >
                <span className="font-bold w-5 shrink-0">{LETTERS[i]})</span>
                <span className="flex-1 whitespace-pre-line">{opt.text}</span>
                {opt.is_correct && (
                  <span className="text-prova-success text-xs font-bold shrink-0">✓ Correta</span>
                )}
              </div>
            ))}
          </div>

          {question.justification && (
            <details className="rounded-lg border border-prova-surface-soft bg-prova-surface-soft px-3 py-2">
              <summary className="text-xs font-semibold text-prova-ink-500 cursor-pointer select-none">
                Justificativa
              </summary>
              <p className="mt-2 text-xs text-prova-ink-500 leading-relaxed whitespace-pre-line">
                {question.justification}
              </p>
            </details>
          )}

          {question.reference_matrix && (
            <details className="rounded-lg border border-prova-surface-soft bg-prova-surface-soft px-3 py-2">
              <summary className="text-xs font-semibold text-prova-ink-500 cursor-pointer select-none">
                Matriz de Referência
              </summary>
              <p className="mt-2 text-xs text-prova-ink-500 leading-relaxed whitespace-pre-line">
                {question.reference_matrix}
              </p>
            </details>
          )}
        </div>
      )}
    </div>
  )
}

export default function AcafeBankPage() {
  const [questions, setQuestions] = useState<AcafeQuestion[]>([])
  const [years, setYears] = useState<number[]>([])
  const [periods, setPeriods] = useState<string[]>([])
  const [areas, setAreas] = useState<string[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])

  const [filterYear, setFilterYear] = useState<string>('')
  const [filterPeriod, setFilterPeriod] = useState<string>('')
  const [filterArea, setFilterArea] = useState<string>('')
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')

  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<Set<number>>(new Set())
  const [importing, setImporting] = useState<AcafeQuestion | null>(null)
  const [successMsg, setSuccessMsg] = useState('')

  const [page, setPage] = useState(0)
  const PAGE_SIZE = 30

  useEffect(() => {
    Promise.all([acafeApi.years(), acafeApi.periods(), acafeApi.areas(), subjectsApi.list()])
      .then(([y, p, a, s]) => {
        setYears(y.data)
        setPeriods(p.data)
        setAreas(a.data)
        setSubjects(s.data)
      })
  }, [])

  useEffect(() => {
    setLoading(true)
    acafeApi.list({
      year: filterYear ? Number(filterYear) : undefined,
      period: filterPeriod || undefined,
      area: filterArea || undefined,
      search: search || undefined,
      skip: page * PAGE_SIZE,
      limit: PAGE_SIZE,
    }).then(r => {
      setQuestions(r.data)
    }).finally(() => setLoading(false))
  }, [filterYear, filterPeriod, filterArea, search, page])

  function handleSearch() {
    setSearch(searchInput)
    setPage(0)
  }

  function handleImportSuccess() {
    setImporting(null)
    setSuccessMsg('Questão importada com sucesso para o seu banco!')
    setTimeout(() => setSuccessMsg(''), 4000)
  }

  function toggleExpand(id: number) {
    setExpanded(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-prova-surface-muted">Banco ACAFE</h1>
          <p className="text-prova-surface-soft0 text-sm mt-0.5">
            Questões do vestibular ACAFE (Santa Catarina) disponíveis para todos os professores da plataforma
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-prova-ink-500 to-prova-ink-500 text-white text-sm font-semibold shadow">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            {questions.length > 0 || !loading ? `${questions.length}${questions.length === PAGE_SIZE ? '+' : ''} questões` : '...'}
          </div>
        </div>
      </div>

      {/* Info banner */}
      <div className="rounded-xl border border-prova-primary-soft bg-prova-primary-soft px-4 py-3 flex items-start gap-3">
        <svg className="w-5 h-5 text-prova-primary-soft0 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-sm text-prova-primary">
          Estas questões são de uso público e podem ser importadas para o seu banco de questões. Ao importar, uma cópia é criada na sua escola e você pode editá-la livremente.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          value={filterYear}
          onChange={e => { setFilterYear(e.target.value); setPage(0) }}
          className="border rounded-lg px-3 py-2 text-sm text-prova-ink-700 focus:outline-none focus:ring-2 focus:ring-prova-ink-500"
        >
          <option value="">Todos os anos</option>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>

        <select
          value={filterPeriod}
          onChange={e => { setFilterPeriod(e.target.value); setPage(0) }}
          className="border rounded-lg px-3 py-2 text-sm text-prova-ink-700 focus:outline-none focus:ring-2 focus:ring-prova-ink-500"
        >
          <option value="">Todos os períodos</option>
          {periods.map(p => <option key={p} value={p}>{p}</option>)}
        </select>

        <select
          value={filterArea}
          onChange={e => { setFilterArea(e.target.value); setPage(0) }}
          className="border rounded-lg px-3 py-2 text-sm text-prova-ink-700 focus:outline-none focus:ring-2 focus:ring-prova-ink-500"
        >
          <option value="">Todas as áreas</option>
          {areas.map(a => <option key={a} value={a}>{a}</option>)}
        </select>

        <div className="flex gap-2 flex-1 min-w-48">
          <input
            type="text"
            placeholder="Buscar no enunciado..."
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-prova-ink-500"
          />
          <button
            onClick={handleSearch}
            className="px-4 py-2 rounded-lg bg-prova-ink-500 text-white text-sm font-semibold hover:bg-[prova-ink-500] transition-colors"
          >
            Buscar
          </button>
        </div>
      </div>

      {/* Success toast */}
      {successMsg && (
        <div className="rounded-xl border border-prova-success-soft bg-prova-success-soft px-4 py-3 flex items-center gap-2 text-prova-success text-sm font-medium">
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          {successMsg}
        </div>
      )}

      {/* Question list */}
      {loading ? (
        <div className="text-center py-16 text-prova-ink-400">Carregando questões...</div>
      ) : questions.length === 0 ? (
        <div className="text-center py-16 text-prova-ink-400">
          <svg className="w-12 h-12 mx-auto mb-3 text-prova-ink-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p>Nenhuma questão encontrada</p>
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map(q => (
            <QuestionCard
              key={q.id}
              question={q}
              expanded={expanded.has(q.id)}
              onToggle={() => toggleExpand(q.id)}
              onImport={() => setImporting(q)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && questions.length > 0 && (
        <div className="flex justify-center gap-3">
          <button
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-4 py-2 rounded-lg border text-sm font-medium disabled:opacity-40 hover:bg-prova-surface-soft transition-colors"
          >
            ← Anterior
          </button>
          <span className="px-4 py-2 text-sm text-prova-surface-soft0">Página {page + 1}</span>
          <button
            onClick={() => setPage(p => p + 1)}
            disabled={questions.length < PAGE_SIZE}
            className="px-4 py-2 rounded-lg border text-sm font-medium disabled:opacity-40 hover:bg-prova-surface-soft transition-colors"
          >
            Próxima →
          </button>
        </div>
      )}

      {/* Import modal */}
      {importing && subjects.length > 0 && (
        <ImportModal
          question={importing}
          subjects={subjects}
          onClose={() => setImporting(null)}
          onSuccess={handleImportSuccess}
        />
      )}

      {importing && subjects.length === 0 && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full text-center">
            <p className="text-prova-ink-700 mb-4">Você precisa ter matérias cadastradas para importar questões.</p>
            <button onClick={() => setImporting(null)} className="btn-secondary">Fechar</button>
          </div>
        </div>
      )}
    </div>
  )
}
