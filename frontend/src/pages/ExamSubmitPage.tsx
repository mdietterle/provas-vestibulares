import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { examsApi } from '../api'
import { submissionsApi } from '../api/submissions'
import { useAuth } from '../contexts/AuthContext'
import { seededShuffle } from '../utils/shuffle'
import { extractSource } from '../utils/questionSource'
import { resolveImageSrc } from '../utils/image'
import type { Exam } from '../types'
import AdSlot from '../components/AdSlot'
import ConfirmDialog from '../components/ConfirmDialog'

const ADSENSE_SLOT_EXAM = (import.meta.env.VITE_ADSENSE_SLOT_EXAM as string | undefined) || ''

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

// Strip leading option letters (A), B), etc.) from stem HTML so shuffled
// button labels don't conflict with letters baked into imported question text.
function stripStemOptionLetters(html: string): string {
  if (!html) return html
  return html.replace(
    /(?:^|(<br\s*\/?>|<\/p>|<\/div>|<\/li>))\s*([A-Z])\)\s*/gi,
    (_, tag) => (tag ? tag + ' ' : ''),
  )
}

function EssayInput({
  essayText,
  essayImage,
  onTextChange,
  onImageChange,
}: {
  essayText: string
  essayImage?: string
  onTextChange: (t: string) => void
  onImageChange: (b64: string | undefined) => void
}) {
  const [tab, setTab] = useState<'text' | 'image'>(essayImage ? 'image' : 'text')

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = e => {
      const result = e.target?.result as string
      onImageChange(result)
      setTab('image')
    }
    reader.readAsDataURL(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  return (
    <div>
      <div className="flex gap-1 mb-3 bg-prova-surface-muted rounded-lg p-1 w-fit">
        <button
          type="button"
          onClick={() => setTab('text')}
          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
            tab === 'text' ? 'bg-prova-surface shadow text-prova-ink-900' : 'text-prova-ink-500 hover:text-prova-ink-700'
          }`}
        >
          ✏️ Digitar resposta
        </button>
        <button
          type="button"
          onClick={() => setTab('image')}
          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
            tab === 'image' ? 'bg-prova-surface shadow text-prova-ink-900' : 'text-prova-ink-500 hover:text-prova-ink-700'
          }`}
        >
          📷 Foto da redação
        </button>
      </div>

      {tab === 'text' ? (
        <textarea
          className="input min-h-40 resize-y"
          placeholder="Digite sua resposta aqui..."
          value={essayText}
          onChange={e => onTextChange(e.target.value)}
        />
      ) : (
        <div>
          {essayImage ? (
            <div className="relative">
              <img
                src={essayImage}
                alt="Foto da redação"
                className="w-full max-h-80 object-contain rounded-xl border border-prova-line bg-prova-surface-muted"
              />
              <button
                type="button"
                onClick={() => { onImageChange(undefined); setTab('text') }}
                className="absolute top-2 right-2 bg-prova-danger text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-bold hover:bg-prova-danger transition-colors"
              >
                ×
              </button>
              <p className="text-xs text-prova-ink-500 mt-2 text-center">Imagem enviada. A IA irá ler e corrigir a redação.</p>
            </div>
          ) : (
            <label
              className="flex flex-col items-center justify-center border-2 border-dashed border-prova-primary-soft dark:border-prova-line rounded-xl p-8 cursor-pointer hover:border-prova-primary hover:bg-prova-primary-soft dark:hover:bg-prova-surface-muted transition-all"
              onDrop={handleDrop}
              onDragOver={e => e.preventDefault()}
            >
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
              />
              <div className="text-4xl mb-3">📷</div>
              <p className="text-sm font-semibold text-prova-ink-700 mb-1">Tirar foto ou escolher imagem</p>
              <p className="text-xs text-prova-ink-400">Arraste a imagem aqui ou clique para selecionar</p>
              <p className="text-xs text-prova-ink-400 mt-1">JPG, PNG, WebP • máx. 10 MB</p>
            </label>
          )}
        </div>
      )}
    </div>
  )
}

export default function ExamSubmitPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [exam, setExam] = useState<Exam | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [alreadySubmitted, setAlreadySubmitted] = useState(false)
  const [answers, setAnswers] = useState<Record<number, { selected_option_id?: number; essay_text?: string; essay_image_base64?: string }>>({})
  const [submissionId, setSubmissionId] = useState<number | null>(null)
  const [showBlankConfirm, setShowBlankConfirm] = useState(false)
  const [unansweredIds, setUnansweredIds] = useState<Set<number>>(new Set())
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const questionRefs = useRef<Map<number, HTMLDivElement>>(new Map())

  const storageKey = id ? `exam_draft_${id}` : null
  const isExamRoute = /\/exams\/\d+\/submit/.test(location.pathname)

  useEffect(() => {
    if (!id) return
    examsApi.get(+id)
      .then(r => { setExam(r.data); setLoading(false) })
      .catch(() => { toast.error('Prova não encontrada'); navigate('/exams') })
    // Se o aluno já entregou, não reabre o formulário pelo link: 404 = ainda
    // não entregou; 200 ou 403 (nota não liberada) = já existe entrega.
    submissionsApi.mySubmission(+id)
      .then(() => markAlreadySubmitted())
      .catch((err: any) => { if (err?.response?.status === 403) markAlreadySubmitted() })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const markAlreadySubmitted = () => {
    setAlreadySubmitted(true)
    setSubmitted(true)
    if (storageKey) { try { localStorage.removeItem(storageKey) } catch { /* ignore */ } }
  }

  // Restore draft from localStorage on mount — immediate save, no debounce
  useEffect(() => {
    if (!storageKey) return
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.answers && typeof parsed.answers === 'object') {
          setAnswers(parsed.answers)
          toast.success('Rascunho restaurado')
        }
        if (parsed.submissionId) {
          setSubmissionId(parsed.submissionId)
          setSubmitted(true)
        }
      }
    } catch { /* ignore corrupt data */ }
  }, [storageKey])

  // Auto-save to localStorage immediately on every answer change
  useEffect(() => {
    if (!storageKey) return
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(() => {
      try {
        localStorage.setItem(storageKey, JSON.stringify({ answers, submissionId }))
      } catch { /* quota exceeded etc */ }
    }, 300)
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current) }
  }, [answers, submissionId, storageKey])

  // Warn before closing tab while exam is in progress
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (Object.keys(answers).length > 0 && !submitting && !submitted) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [answers, submitting, submitted])

  // Deterministic shuffle seeded by student_id + exam_id so each student gets
  // a unique but stable ordering (same on refresh, different from classmates).
  const shuffledExam = useMemo(() => {
    if (!exam || !user) return null
    const seed = user.id * 1_000_003 + exam.id
    const shuffledQuestions = seededShuffle(exam.exam_questions ?? [], seed)
    return {
      ...exam,
      exam_questions: shuffledQuestions.map((eq, idx) => ({
        ...eq,
        // shuffle options with a per-question seed so option order also varies
        question: {
          ...eq.question,
          options: eq.question.question_type === 'essay'
            ? eq.question.options
            : eq.question.question_type === 'summation'
            ? [...eq.question.options].sort((a, b) => a.order - b.order)
            : seededShuffle(eq.question.options, seed + eq.id),
        },
        _displayOrder: idx + 1,
      })),
    }
  }, [exam, user])

  const setOption = (examQuestionId: number, optionId: number) =>
    setAnswers(a => ({ ...a, [examQuestionId]: { selected_option_id: optionId } }))

  const setEssay = (examQuestionId: number, text: string) =>
    setAnswers(a => ({ ...a, [examQuestionId]: { ...a[examQuestionId], essay_text: text, essay_image_base64: undefined } }))

  const setEssayImage = (examQuestionId: number, base64: string | undefined) =>
    setAnswers(a => ({ ...a, [examQuestionId]: { ...a[examQuestionId], essay_image_base64: base64, essay_text: base64 ? a[examQuestionId]?.essay_text : a[examQuestionId]?.essay_text } }))

  const toggleProposition = (examQuestionId: number, orderValue: number) =>
    setAnswers(a => {
      const current = parseInt(a[examQuestionId]?.essay_text || '0')
      const newSum = (current & orderValue) ? current ^ orderValue : current | orderValue
      return { ...a, [examQuestionId]: { essay_text: String(newSum) } }
    })

  const getUnanswered = () => {
    if (!shuffledExam) return []
    return shuffledExam.exam_questions.filter(eq => {
      const ans = answers[eq.id]
      if (eq.question.question_type === 'essay') return !ans?.essay_text?.trim() && !ans?.essay_image_base64
      if (eq.question.question_type === 'summation') return ans?.essay_text == null
      return !ans?.selected_option_id
    })
  }

  const handleSubmitClick = () => {
    if (!shuffledExam || submitted) return
    const unanswered = getUnanswered()
    // Highlight unanswered questions for visual feedback (Issue #4)
    if (unanswered.length > 0) {
      setUnansweredIds(new Set(unanswered.map(u => u.id)))
      // Scroll to first unanswered question
      const firstId = unanswered[0].id
      const el = questionRefs.current.get(firstId)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    setShowBlankConfirm(true)
  }

  const doSubmit = async () => {
    if (!shuffledExam) return
    setShowBlankConfirm(false)
    setSubmitting(true)
    try {
      const payload = shuffledExam.exam_questions.map(eq => ({
        exam_question_id: eq.id,
        ...answers[eq.id],
      }))
      await submissionsApi.submit(shuffledExam.id, payload)
      // Clear localStorage draft after successful submission
      if (storageKey) localStorage.removeItem(storageKey)
      setSubmitted(true)
      toast.success('Prova entregue com sucesso!')
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro ao entregar prova')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="text-center py-12 text-prova-ink-400">Carregando...</div>
  if (!shuffledExam) return null

  // Issue #2: Full-screen success state after submission
  if (submitted) {
    return (
      <div className="max-w-3xl mx-auto flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-prova-success-soft dark:bg-prova-surface-muted flex items-center justify-center mb-6">
          <svg className="w-10 h-10 text-prova-success dark:text-prova-ink-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-prova-ink-900 dark:text-prova-ink-100 mb-2">{alreadySubmitted ? 'Prova já entregue' : 'Prova entregue com sucesso!'}</h1>
        <p className="text-prova-ink-500 dark:text-prova-ink-400 mb-8 max-w-md">{alreadySubmitted ? 'Você já entregou esta prova. Acompanhe o resultado quando o professor liberar a nota.' : 'Sua prova foi enviada e está aguardando correção pelo professor. Você será notificado quando o resultado estiver disponível.'}</p>
        <div className="flex gap-3">
          <button onClick={() => navigate('/exams')} className="btn-secondary px-6 py-2.5">Voltar para Provas</button>
          <button onClick={() => navigate(`/painel/exams/${shuffledExam.id}/result`)} className="btn-primary px-6 py-2.5">Ver Resultado</button>
        </div>
      </div>
    )
  }

  const totalPoints = shuffledExam.exam_questions?.reduce((s, eq) => s + eq.points, 0) ?? 0
  const answered = Object.keys(answers).length

  return (
    <div className="max-w-3xl pb-24">
      <div className="card mb-6 bg-prova-primary-soft border-prova-primary-soft">
        <h1 className="text-xl font-bold text-prova-ink-900">{shuffledExam.title}</h1>
        <div className="flex gap-4 mt-2 text-sm text-prova-ink-500">
          <span>{shuffledExam.subject?.name}</span>
          <span>•</span>
          <span>{shuffledExam.class_?.name}</span>
          <span>•</span>
          <span>{totalPoints} {totalPoints === 1 ? 'ponto' : 'pontos'}</span>
          <span>•</span>
          <span>{answered}/{shuffledExam.exam_questions.length} respondidas</span>
        </div>
        {shuffledExam.deadline && (() => {
          const dl = new Date(shuffledExam.deadline)
          const now = new Date()
          const msLeft = dl.getTime() - now.getTime()
          const urgent = msLeft > 0 && msLeft < 3_600_000
          return (
            <div className={`mt-2 flex items-center gap-1.5 text-sm font-semibold ${urgent ? 'text-prova-danger' : 'text-prova-primary'}`}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
              </svg>
              Prazo: até {dl.toLocaleDateString('pt-BR')} {dl.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </div>
          )
        })()}
        {shuffledExam.instructions && (
          <p className="mt-3 text-sm text-prova-ink-700 italic">{shuffledExam.instructions}</p>
        )}
      </div>

      <div className="space-y-6">
        {shuffledExam.exam_questions.map((eq, i) => {
          const q = eq.question
          const ans = answers[eq.id]
          const { statement, source } = extractSource(q.statement)
          return (
            <div
              key={eq.id}
              ref={el => { if (el) questionRefs.current.set(eq.id, el); else questionRefs.current.delete(eq.id) }}
              className={`card transition-colors ${unansweredIds.has(eq.id) ? 'ring-2 ring-prova-amber-500 dark:ring-prova-amber-500' : ''}`}
            >
              <div className="flex justify-between items-start mb-3 gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-prova-ink-700">
                    Questão {i + 1}
                    <span className="text-prova-ink-400 font-normal text-sm ml-2">({eq.points} pts)</span>
                  </span>
                  {source && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-prova-primary-soft dark:bg-prova-surface-muted text-prova-primary dark:text-prova-ink-300 border border-prova-primary-soft dark:border-prova-line">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2 1.5 3 4 3h8c2.5 0 4-1 4-3V7M4 7c0 2 1.5 3 4 3h8c2.5 0 4-1 4-3M4 7c0-2 1.5-3 4-3h8c2.5 0 4 1 4 3" /></svg>
                      {source}
                    </span>
                  )}
                </div>
                {ans && (
                  <span className="badge bg-prova-success-soft text-prova-success text-xs shrink-0">Respondida</span>
                )}
              </div>
              {q.image_base64 && (
                <img
                  src={resolveImageSrc(q.image_base64)}
                  alt="Imagem da questão"
                  className="mb-4 rounded-lg border max-h-64 object-contain"
                />
              )}
              <div className="rich-statement text-prova-ink-900 mb-4" dangerouslySetInnerHTML={{ __html: stripStemOptionLetters(statement) }} />

              {q.question_type === 'summation' ? (
                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const currentSum = parseInt(ans?.essay_text ?? '-1')
                    const isChecked = ans?.essay_text != null && (currentSum & opt.order) !== 0
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          isChecked ? 'bg-prova-amber-soft border-prova-amber-500' : 'border-prova-line hover:bg-prova-surface-muted'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleProposition(eq.id, opt.order)}
                          className="mt-0.5 accent-prova-warning"
                          aria-label={`Proposição ${String(opt.order).padStart(2, '0')}: ${opt.text}`}
                        />
                        <span className="font-mono font-bold text-sm shrink-0 w-6" style={{ color: isChecked ? 'var(--color-prova-warning)' : 'var(--color-prova-ink-400)' }}>
                          {String(opt.order).padStart(2, '0')}
                        </span>
                        <span className="text-sm">{opt.text}</span>
                      </label>
                    )
                  })}
                  <div className="mt-1 p-2 rounded-lg text-center" style={{ background: 'var(--color-prova-amber-soft)' }}>
                    <span className="text-xs text-prova-warning mr-2">Sua resposta:</span>
                    <span className="font-mono font-bold text-lg" style={{ color: 'var(--color-prova-warning)' }}>
                      {String(Math.max(0, parseInt(ans?.essay_text ?? '0'))).padStart(2, '0')}
                    </span>
                  </div>
                </div>
              ) : q.question_type !== 'essay' ? (
                <div className="space-y-2">
                  {q.options.map((opt, j) => (
                    <label
                      key={opt.id}
                      className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        ans?.selected_option_id === opt.id
                          ? 'bg-prova-primary-soft border-prova-primary'
                          : 'border-prova-line hover:bg-prova-surface-muted'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q-${eq.id}`}
                        value={opt.id}
                        checked={ans?.selected_option_id === opt.id}
                        onChange={() => setOption(eq.id, opt.id)}
                        className="mt-0.5 accent-prova-primary"
                        aria-label={`${LETTERS[j]}) ${opt.text}`}
                      />
                      <span className="text-sm">
                        <b className="mr-1">{LETTERS[j]})</b> {opt.text}
                      </span>
                    </label>
                  ))}
                </div>
              ) : (
                <EssayInput
                  essayText={ans?.essay_text ?? ''}
                  essayImage={ans?.essay_image_base64}
                  onTextChange={text => setEssay(eq.id, text)}
                  onImageChange={b64 => setEssayImage(eq.id, b64)}
                />
              )}

              <div className="mt-4">
                <AdSlot key={eq.id} slot={ADSENSE_SLOT_EXAM} className="h-24" />
              </div>
            </div>
          )
        })}
      </div>

      <div className="sticky bottom-0 bg-prova-surface dark:bg-prova-surface border-t mt-8 py-4 px-4 sm:px-6 pb-[calc(1rem+env(safe-area-inset-bottom))] flex justify-between items-center gap-3 z-30">
        <span className="text-sm text-prova-ink-500 min-w-0 truncate">
          {answered} de {shuffledExam.exam_questions.length} respondidas
        </span>
        <button
          onClick={handleSubmitClick}
          disabled={submitting || submitted}
          className="btn-primary px-6 sm:px-8 py-2.5 shrink-0"
        >
          {submitted ? 'Entregue' : submitting ? 'Entregando...' : 'Entregar Prova'}
        </button>
      </div>

      {showBlankConfirm && (() => {
        const unanswered = getUnanswered()
        const total = shuffledExam?.exam_questions.length ?? 0
        const answeredCount = total - unanswered.length
        const msg = unanswered.length > 0
          ? `Você respondeu ${answeredCount} de ${total} questões.\n\nVocê tem ${unanswered.length} questão${unanswered.length === 1 ? '' : 's'} sem resposta.\n\nEntregar mesmo assim?`
          : `Você respondeu todas as ${total} questões.\n\nConfirmar entrega?`
        return (
          <ConfirmDialog
            open={true}
            title="Entregar prova"
            message={msg}
            confirmLabel="Entregar"
            onConfirm={doSubmit}
            onCancel={() => setShowBlankConfirm(false)}
          />
        )
      })()}
    </div>
  )
}
