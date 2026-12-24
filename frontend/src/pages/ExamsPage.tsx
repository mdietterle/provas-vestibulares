import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { examPublishApi } from '../api/examPublish'
import toast from 'react-hot-toast'
import { classesApi, examsApi, questionsApi, subjectsApi, usersApi } from '../api'
import { vestibularApi, type VestibularQuestion as VQ } from '../api/vestibular'
import { downloadPdf } from '../api/download'
import { useAuth } from '../contexts/AuthContext'
import type { Class, Exam, Question, Subject, TeachingAssignment } from '../types'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { exportExams } from '../utils/pdf'
import { resolveImageSrc } from '../utils/image'
import { stripHtml } from '../utils/format'
import Pagination from '../components/Pagination'

interface ExamQuestionDraft { question_id: number; order: number; points: number }
interface ExamForm {
  title: string
  instructions: string
  subject_id: number
  class_id: number
  questions: ExamQuestionDraft[]
}
interface RedacaoForm {
  title: string
  subject_id: number
  class_id: number
  enunciado: string
  points: number
  criteria: string
}

const QUESTION_TYPE_LABEL: Record<string, string> = {
  multiple_choice: 'Múltipla escolha',
  true_false: 'Verdadeiro/Falso',
  essay: 'Dissertativa',
  summation: 'Somatória',
}

const EXAM_PALETTES = [
  { bg: 'var(--color-prova-surface-muted)', icon: 'var(--color-prova-ink-700)', border: 'var(--color-prova-line)', bgClass: 'bg-prova-surface-muted dark:bg-prova-surface-muted', textClass: 'text-prova-ink-500 dark:text-prova-ink-400' },
  { bg: 'var(--color-prova-amber-soft)', icon: 'var(--color-prova-warning)', border: 'var(--color-prova-amber-soft)', bgClass: 'bg-prova-amber-soft dark:bg-prova-surface-muted', textClass: 'text-prova-warning dark:text-prova-ink-300' },
  { bg: 'var(--color-prova-success-soft)', icon: 'var(--color-prova-success)', border: 'var(--color-prova-success-soft)', bgClass: 'bg-prova-success-soft dark:bg-prova-surface-muted', textClass: 'text-prova-success dark:text-prova-ink-300' },
  { bg: 'var(--color-prova-danger-soft)', icon: 'var(--color-prova-danger)', border: 'var(--color-prova-danger-soft)', bgClass: 'bg-prova-danger-soft dark:bg-prova-surface-muted', textClass: 'text-prova-danger dark:text-prova-ink-300' },
  { bg: 'var(--color-prova-primary-soft)', icon: 'var(--color-prova-primary)', border: 'var(--color-prova-primary-soft)', bgClass: 'bg-prova-primary-soft dark:bg-prova-surface-muted', textClass: 'text-prova-primary dark:text-prova-ink-300' },
  { bg: 'var(--color-prova-teal-soft)', icon: 'var(--color-prova-teal-600)', border: 'var(--color-prova-teal-soft)', bgClass: 'bg-prova-teal-soft dark:bg-prova-surface-muted', textClass: 'text-prova-teal-600 dark:text-prova-ink-300' },
]

function ExamIcon({ className }: { className?: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <line x1="10" y1="9" x2="8" y2="9" />
    </svg>
  )
}

export default function ExamsPage() {
  const { user } = useAuth()
  const [exams, setExams] = useState<Exam[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [classes, setClasses] = useState<Class[]>([])
  const [myAssignments, setMyAssignments] = useState<TeachingAssignment[]>([])
  const [availableQuestions, setAvailableQuestions] = useState<Question[]>([])
  const [showModal, setShowModal] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<Exam | null>(null)
  const [applyExam, setApplyExam] = useState<Exam | null>(null)
  const [applyClassId, setApplyClassId] = useState(0)
  const [form, setForm] = useState<ExamForm>({ title: '', instructions: '', subject_id: 0, class_id: 0, questions: [] })
  const [extraClassIds, setExtraClassIds] = useState<number[]>([])
  const [questionSearch, setQuestionSearch] = useState('')
  const [examMode, setExamMode] = useState<'regular' | 'redacao'>('regular')
  const [redacaoForm, setRedacaoForm] = useState<RedacaoForm>({ title: '', subject_id: 0, class_id: 0, enunciado: '', points: 10, criteria: '' })
  const [redacaoExtraClassIds, setRedacaoExtraClassIds] = useState<number[]>([])
  const [creating, setCreating] = useState(false)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  // Publicar já ao criar (padrão) ou deixar como rascunho, invisível para a turma.
  const [publishNow, setPublishNow] = useState(true)
  const [publishingId, setPublishingId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [filterSubject, setFilterSubject] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  // ── Vestibular question import state ──────────────────────────────────────
  const [vqExamTypes, setVqExamTypes] = useState<{ value: string; label: string }[]>([])
  const [vqSelectedType, setVqSelectedType] = useState('')
  const [vqYears, setVqYears] = useState<number[]>([])
  const [vqSelectedYear, setVqSelectedYear] = useState<number | ''>('')
  const [vqSearch, setVqSearch] = useState('')
  const [vqResults, setVqResults] = useState<VQ[]>([])
  const [vqLoading, setVqLoading] = useState(false)
  const [vqImporting, setVqImporting] = useState<number | null>(null)
  // Questão de vestibular -> questão da biblioteca gerada ao importar.
  const [vqImported, setVqImported] = useState<Record<number, number>>({})
  const [vqPreview, setVqPreview] = useState<VQ | null>(null)
  const [questionTab, setQuestionTab] = useState<'library' | 'vestibular' | 'most-used'>('library')
  const [mostUsedQuestions, setMostUsedQuestions] = useState<Array<{
    question_id: number
    statement_preview: string
    subject_name: string
    source_type: 'own' | 'vestibular'
    source_detail: string | null
    usage_count: number
  }>>([])
  const [mostUsedLoading, setMostUsedLoading] = useState(false)

  const load = () => examsApi.list().then((r) => setExams(r.data)).finally(() => setLoading(false))

  useEffect(() => {
    load()
    subjectsApi.list().then((r) => setSubjects(r.data))
    classesApi.list().then((r) => setClasses(r.data))
    if (user?.role === 'professor') {
      usersApi.assignments(user.id).then(r => setMyAssignments(r.data))
    }
  }, [])

  useEffect(() => { setPage(1) }, [search, filterSubject])

  // Atalho "Nova Prova" do Dashboard chega com ?new=1 e já abre o formulário.
  const [searchParams, setSearchParams] = useSearchParams()
  useEffect(() => {
    if (searchParams.get('new') === '1' && user?.role !== 'student') {
      setFormErrors({})
      setShowModal(true)
      searchParams.delete('new')
      setSearchParams(searchParams, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Load vestibular exam types when modal opens
  useEffect(() => {
    if (showModal && vqExamTypes.length === 0) {
      vestibularApi.getExamTypes().then(setVqExamTypes).catch(() => {})
    }
  }, [showModal])

  // Load years when exam type changes
  useEffect(() => {
    if (vqSelectedType) {
      setVqResults([])
      setVqSelectedYear('')
      vestibularApi.getYears(vqSelectedType).then(setVqYears).catch(() => setVqYears([]))
    } else {
      setVqYears([])
      setVqResults([])
    }
  }, [vqSelectedType])

  // Filtra enquanto o professor digita, sem precisar clicar em Buscar.
  useEffect(() => {
    if (!showModal || !vqSelectedType) return
    const t = setTimeout(() => { handleVqSearch() }, 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vqSearch])

  const handleVqSearch = async () => {
    if (!vqSelectedType) return
    setVqLoading(true)
    try {
      const params: Record<string, any> = {}
      if (vqSelectedYear) params.year = Number(vqSelectedYear)
      if (vqSearch.trim()) params.search = vqSearch.trim()
      // Map selected subject to vestibular subject filter
      if (form.subject_id) {
        const selectedSubject = subjects.find(s => s.id === form.subject_id)
        if (selectedSubject) {
          // Map common subject names to ENEM metadata subject values
          const subjectMapping: Record<string, string> = {
            'Física': 'Física',
            'Química': 'Química',
            'Biologia': 'Biologia',
            'Matemática': 'Matemática',
            'Língua Portuguesa': 'Língua Portuguesa',
            'História': 'História',
            'Geografia': 'Geografia',
            'Filosofia': 'Filosofia',
            'Sociologia': 'Sociologia',
            'Língua Inglesa': 'Língua Estrangeira',
            'Espanhol': 'Língua Estrangeira',
            'Arte': 'Artes',
            'Educação Física': 'Educação Física',
          }
          const mappedSubject = subjectMapping[selectedSubject.name] || selectedSubject.name
          params.subject = mappedSubject
        }
      }
      params.size = 20
      const r = await vestibularApi.listQuestions(vqSelectedType, params)
      setVqResults(r.items)
    } catch {
      setVqResults([])
    } finally {
      setVqLoading(false)
    }
  }

  const importVestibularQuestion = async (vq: VQ) => {
    if (!form.subject_id) { toast.error('Selecione uma matéria primeiro'); return }
    if (vqImporting !== null) return
    const importedId = vqImported[vq.id]
    if (importedId && form.questions.some((dq) => dq.question_id === importedId)) {
      toast.error('Questão já adicionada'); return
    }
    setVqImporting(vq.id)
    try {
      const imported = await questionsApi.importFromVestibular(vq.id, form.subject_id)
      // A questão importada não está na lista carregada da matéria: sem isto a
      // lista de selecionadas mostrava "Questão não encontrada" e o botão
      // continuava ativo, permitindo importar a mesma questão de novo.
      setAvailableQuestions((prev) =>
        prev.some((q) => q.id === imported.data.id) ? prev : [...prev, imported.data]
      )
      setVqImported((m) => ({ ...m, [vq.id]: imported.data.id }))
      addQuestion(imported.data.id)
      toast.success('Questão importada e adicionada à prova')
    } catch (err: any) {
      const msg = err?.response?.data?.detail || 'Erro ao importar questão'
      toast.error(msg)
    } finally {
      setVqImporting(null)
    }
  }

  const selectableSubjects = user?.role === 'professor'
    ? subjects.filter(s => myAssignments.some(a => a.subject_id === s.id))
    : subjects

  const selectableClasses = user?.role === 'professor' && form.subject_id
    ? classes.filter(c => myAssignments.some(a => a.subject_id === form.subject_id && a.class_id === c.id))
    : classes

  const onSubjectChange = async (subjectId: number) => {
    setForm((f) => ({ ...f, subject_id: subjectId, class_id: 0, questions: [] }))
    if (subjectId) {
      const r = await questionsApi.list(subjectId)
      setAvailableQuestions(r.data)
    } else {
      setAvailableQuestions([])
    }
  }

  const addQuestion = (questionId: number) => {
    if (form.questions.some((q) => q.question_id === questionId)) {
      toast.error('Questão já adicionada'); return
    }
    setFormErrors((errs) => {
      if (!errs.questions) return errs
      const { questions: _omit, ...rest } = errs
      return rest
    })
    setForm((f) => ({
      ...f,
      questions: [...f.questions, { question_id: questionId, order: f.questions.length + 1, points: 1 }],
    }))
  }

  const removeQuestion = (questionId: number) => {
    setForm((f) => ({
      ...f,
      questions: f.questions.filter((q) => q.question_id !== questionId)
        .map((q, i) => ({ ...q, order: i + 1 })),
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormErrors({})
    if (examMode === 'regular') {
      const errors: Record<string, string> = {}
      if (!form.title.trim()) errors.title = 'Informe o título da prova'
      if (!form.subject_id) errors.subject_id = 'Selecione uma matéria'
      if (!form.class_id) errors.class_id = 'Selecione uma turma'
      if (form.questions.length === 0) errors.questions = 'Adicione pelo menos uma questão'
      if (Object.keys(errors).length > 0) {
        setFormErrors(errors)
        return
      }
    }
    setCreating(true)
    if (examMode === 'redacao') {
      if (!redacaoForm.enunciado.trim()) { toast.error('Digite o enunciado da redação'); setCreating(false); return }
      try {
        const r = await examsApi.createRedacao({
          title: redacaoForm.title,
          subject_id: redacaoForm.subject_id,
          class_id: redacaoForm.class_id,
          enunciado: redacaoForm.enunciado,
          points: redacaoForm.points,
          criteria: redacaoForm.criteria || undefined,
        })
        if (publishNow) await examPublishApi.publish(r.data.id)
        setShowModal(false)
        load()
        const failedClasses = await applyToExtraClasses(r.data.id, redacaoExtraClassIds)
        reportCreationResult('Avaliação de redação', 1 + redacaoExtraClassIds.length - failedClasses.length, failedClasses.length)
      } catch (err: any) {
        toast.error(err.response?.data?.detail || 'Erro ao criar avaliação')
      } finally {
        setCreating(false)
      }
      return
    }
    try {
      const r = await examsApi.create(form)
      if (publishNow) await examPublishApi.publish(r.data.id)
      setShowModal(false)
      load()
      const failedClasses = await applyToExtraClasses(r.data.id, extraClassIds)
      reportCreationResult(publishNow ? 'Prova' : 'Rascunho de prova', 1 + extraClassIds.length - failedClasses.length, failedClasses.length)
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro ao criar prova')
    } finally {
      setCreating(false)
    }
  }

  /** Cria uma cópia da prova recém-criada em cada turma extra selecionada. Retorna os ids que falharam. */
  const applyToExtraClasses = async (examId: number, classIds: number[]): Promise<number[]> => {
    const failed: number[] = []
    for (const classId of classIds) {
      try {
        await examsApi.apply(examId, classId)
      } catch {
        failed.push(classId)
      }
    }
    return failed
  }

  const reportCreationResult = (label: string, successCount: number, failedCount: number) => {
    if (failedCount === 0) {
      toast.success(successCount > 1 ? `${label} criada e atribuída a ${successCount} turmas` : `${label} criada com sucesso`)
    } else {
      toast.error(`${label} criada, mas falhou ao atribuir a ${failedCount} turma${failedCount > 1 ? 's' : ''}`)
    }
  }

  const handleDelete = async () => {
    if (!confirmDelete) return
    try {
      await examsApi.delete(confirmDelete.id)
      toast.success('Prova excluída')
      setConfirmDelete(null)
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro')
    }
  }

  const togglePublish = async (exam: Exam) => {
    setPublishingId(exam.id)
    try {
      if (exam.status === 'published') {
        await examPublishApi.unpublish(exam.id)
        toast.success('Prova voltou para rascunho')
      } else {
        await examPublishApi.publish(exam.id)
        toast.success('Prova publicada para a turma')
      }
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro ao alterar a publicação')
    } finally {
      setPublishingId(null)
    }
  }

  const openApplyModal = (exam: Exam) => {
    setApplyExam(exam)
    setApplyClassId(0)
  }

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!applyExam || !applyClassId) return
    try {
      await examsApi.apply(applyExam.id, applyClassId)
      toast.success('Prova aplicada com sucesso')
      setApplyExam(null)
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro ao aplicar prova')
    }
  }

  const openPdf = async (exam: Exam) => {
    try {
      await downloadPdf(exam.id, `prova-${exam.title.replace(/\s+/g, '-')}.pdf`)
    } catch {
      toast.error('Erro ao gerar PDF')
    }
  }

  const draftQuestionDetails = form.questions.map((dq) => ({
    ...dq,
    question: availableQuestions.find((q) => q.id === dq.question_id),
  }))

  const totalPoints = form.questions.reduce((s, q) => s + q.points, 0)

  const filtered = exams.filter((e) => {
    if (filterSubject && e.subject_id !== filterSubject) return false
    if (search && !e.title.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const PAGE_SIZE = 12
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold font-display text-prova-ink-700 dark:text-prova-ink-300">Provas</h1>
          <p className="text-sm text-prova-ink-500 dark:text-prova-ink-400 mt-0.5">{loading ? 'Carregando provas…' : `${exams.length} prova${exams.length !== 1 ? 's' : ''} cadastrada${exams.length !== 1 ? 's' : ''}`}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => exportExams(filtered)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border border-prova-line bg-prova-surface text-prova-ink-500 dark:text-prova-ink-400 hover:bg-prova-primary-soft/50 dark:hover:bg-prova-surface-muted transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            Exportar PDF
          </button>
          {user?.role !== 'student' && (
            <button
              onClick={() => { setForm({ title: '', instructions: '', subject_id: 0, class_id: 0, questions: [] }); setExtraClassIds([]); setQuestionSearch(''); setRedacaoForm({ title: '', subject_id: 0, class_id: 0, enunciado: '', points: 10, criteria: '' }); setRedacaoExtraClassIds([]); setExamMode('regular'); setFormErrors({}); setPublishNow(true); setShowModal(true) }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold shadow-sm transition-all hover:opacity-90 active:scale-95 bg-prova-ink-700 dark:bg-prova-ink-500"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Nova Prova
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total de Provas', value: exams.length, textClass: 'text-prova-ink-700 dark:text-prova-ink-300', bgClass: 'bg-prova-primary-soft dark:bg-prova-surface-muted border-prova-primary-soft dark:border-prova-line' },
          { label: user?.role === 'student' ? 'Disponíveis' : 'Matérias Cobertas', value: user?.role === 'student' ? exams.length : new Set(exams.map(e => e.subject_id)).size, textClass: 'text-prova-ink-500 dark:text-prova-ink-300', bgClass: 'bg-prova-primary-soft dark:bg-prova-surface-muted border-prova-primary-soft dark:border-prova-line' },
          { label: user?.role === 'student' ? 'Para Responder' : 'Turmas', value: user?.role === 'student' ? exams.filter(e => !e.submitted_at && e.status !== 'released').length : new Set(exams.map(e => e.class_id)).size, textClass: 'text-prova-success dark:text-prova-ink-300', bgClass: 'bg-prova-success-soft dark:bg-prova-surface-muted border-prova-success-soft dark:border-prova-line' },
        ].map((s) => (
          <div key={s.label} className={`rounded-2xl border p-4 ${s.bgClass}`}>
            <p className="text-xs font-medium text-prova-ink-500 dark:text-prova-ink-400 mb-1">{s.label}</p>
            <p className={`text-2xl font-bold font-display ${s.textClass}`}>{loading ? '—' : s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-prova-ink-400" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            className="pl-9 pr-4 py-2 rounded-xl border border-prova-line dark:border-prova-line text-sm focus:outline-none focus:ring-2 w-56"
            
            placeholder="Buscar prova..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input py-2 rounded-xl text-sm border-prova-line dark:border-prova-line"
          style={{ minWidth: '160px' }}
          value={filterSubject}
          onChange={(e) => setFilterSubject(+e.target.value)}
        >
          <option value={0}>Todas as matérias</option>
          {(user?.role === 'professor' ? selectableSubjects : subjects).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <span className="text-xs text-prova-ink-500 dark:text-prova-ink-400 ml-auto">{filtered.length} resultado{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Exam list */}
      <div className="space-y-3">
        {loading && (
          <div className="flex flex-col items-center justify-center py-16 text-prova-ink-400">
            <svg className="w-8 h-8 animate-spin mb-3 text-prova-ink-400" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
            <p className="font-medium">Carregando provas…</p>
          </div>
        )}
        {!loading && paginated.map((exam, idx) => {
          const palette = EXAM_PALETTES[idx % EXAM_PALETTES.length]
          const questionCount = exam.question_count ?? exam.exam_questions?.length ?? 0
          const canManage = user?.role === 'admin' || exam.professor_id === user?.id

          return (
            <div
              key={exam.id}
              className="rounded-2xl border border-prova-line dark:border-prova-line bg-prova-surface dark:bg-prova-surface-muted overflow-hidden transition-all hover:shadow-md"
            >
              <div className="flex items-center gap-4 p-4">
                {/* Icon */}
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${palette.bgClass}`}
                >
                  <ExamIcon className={palette.textClass} />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-prova-ink-900 dark:text-prova-ink-100 truncate">{exam.title}</h3>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5">
                    {exam.subject?.name && (
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${palette.bgClass} ${palette.textClass}`}
                      >
                        {exam.subject.name}
                      </span>
                    )}
                    {exam.class_?.name && (
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-prova-surface-muted text-prova-ink-500 dark:text-prova-ink-300 border border-prova-line dark:border-prova-line">
                        {exam.class_.name} — {exam.class_.year}
                      </span>
                    )}
                    {exam.professor?.name && user?.role !== 'professor' && (
                      <span className="text-xs text-prova-ink-500 dark:text-prova-ink-400">
                        Prof. {exam.professor.name}
                      </span>
                    )}
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-prova-surface-muted text-prova-ink-700 dark:bg-prova-surface-muted dark:text-prova-ink-300">
                      {questionCount} {questionCount !== 1 ? 'questões' : 'questão'}
                    </span>
                    {user?.role !== 'student' && exam.status && (
                      <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        exam.status === 'published' ? 'bg-prova-success-soft text-prova-success dark:bg-prova-surface-muted dark:text-prova-ink-300' :
                        exam.status === 'closed' ? 'bg-prova-danger-soft text-prova-danger dark:bg-prova-surface-muted dark:text-prova-ink-300' :
                        'bg-prova-amber-soft text-prova-warning dark:bg-prova-surface-muted dark:text-prova-ink-300'
                      }`}>
                        {exam.status === 'published' ? 'Publicada' : exam.status === 'closed' ? 'Encerrada' : 'Rascunho'}
                      </span>
                    )}
                    {exam.deadline && (
                      <span className="text-xs text-prova-ink-500 dark:text-prova-ink-400">
                        até {new Date(exam.deadline).toLocaleDateString('pt-BR')}
                      </span>
                    )}
                    {user?.role !== 'student' && exam.submission_count != null && exam.total_enrolled != null && (
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-prova-primary-soft text-prova-primary dark:bg-prova-surface-muted dark:text-prova-ink-300 border border-prova-primary-soft dark:border-prova-line">
                        {exam.submission_count}/{exam.total_enrolled} entregues
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/exams/${exam.id}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-prova-line dark:border-prova-line text-xs font-semibold transition-colors hover:bg-prova-surface-muted dark:hover:bg-prova-surface-muted text-prova-ink-500 dark:text-prova-ink-400"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                    </svg>
                    Ver
                  </Link>

                  {user?.role === 'student' ? (
                    (() => {
                      const isSubmitted = exam.submitted_at != null || exam.status === 'released'
                      return isSubmitted ? (
                        <>
                          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-prova-success-soft text-prova-success dark:bg-prova-surface-muted dark:text-prova-ink-300">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                            Entregue
                          </span>
                          <Link
                            to={`/exams/${exam.id}/result`}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-prova-line dark:border-prova-line text-xs font-semibold transition-colors hover:bg-prova-surface-muted dark:hover:bg-prova-surface-muted text-prova-ink-500 dark:text-prova-ink-400"
                          >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                            </svg>
                            Resultado
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link
                            to={`/exams/${exam.id}/submit`}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all hover:opacity-90"
                            
                          >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                            Responder
                          </Link>
                          <Link
                            to={`/exams/${exam.id}/scan`}
                            title="Enviar foto da folha de respostas"
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-prova-line dark:border-prova-line text-xs font-semibold transition-colors hover:bg-prova-surface-muted dark:hover:bg-prova-surface-muted text-prova-ink-500 dark:text-prova-ink-300"
                          >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="3" y1="9" x2="21" y2="9" />
                              <line x1="3" y1="15" x2="21" y2="15" /><line x1="9" y1="3" x2="9" y2="21" /><line x1="15" y1="3" x2="15" y2="21" />
                            </svg>
                            Scan
                          </Link>
                        </>
                      )
                    })()
                  ) : (
                    <>
                      {canManage && (exam.status === 'draft' || exam.status === 'published') && (
                        <button
                          type="button"
                          onClick={() => togglePublish(exam)}
                          disabled={publishingId === exam.id || (exam.status === 'published' && (exam.submission_count ?? 0) > 0)}
                          title={exam.status === 'published'
                            ? ((exam.submission_count ?? 0) > 0 ? 'Já há entregas: não dá para voltar a rascunho' : 'Voltar para rascunho (some para os alunos)')
                            : 'Liberar a prova para a turma'}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 ${
                            exam.status === 'published'
                              ? 'border border-prova-line dark:border-prova-line text-prova-ink-700 dark:text-prova-ink-300 hover:bg-prova-surface-muted dark:hover:bg-prova-surface-muted'
                              : 'bg-prova-success text-white hover:bg-prova-success'
                          }`}
                        >
                          {publishingId === exam.id ? '…' : exam.status === 'published' ? 'Despublicar' : 'Publicar'}
                        </button>
                      )}
                      <Link
                        to={`/exams/${exam.id}/submissions`}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-prova-line dark:border-prova-line text-xs font-semibold transition-colors hover:bg-prova-surface-muted dark:hover:bg-prova-surface-muted text-prova-ink-700 dark:text-prova-ink-300"
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                        Submissões
                      </Link>
                      <button
                        onClick={() => openPdf(exam)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-prova-line dark:border-prova-line text-xs font-semibold transition-colors hover:bg-prova-surface-muted dark:hover:bg-prova-surface-muted text-prova-ink-700 dark:text-prova-ink-300"
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                          <line x1="12" y1="18" x2="12" y2="12" /><line x1="9" y1="15" x2="15" y2="15" />
                        </svg>
                        PDF
                      </button>
                      {canManage && (
                        <button
                          onClick={() => openApplyModal(exam)}
                          title="Cria uma cópia desta prova para outra turma"
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all hover:opacity-90"
                          bg-prova-success dark:bg-prova-success
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
                          </svg>
                          Atribuir a outra turma
                        </button>
                      )}
                      {canManage && (
                        <button
                          onClick={() => setConfirmDelete(exam)}
                          className="p-2 rounded-lg text-prova-ink-400 hover:bg-prova-danger-soft hover:text-prova-danger transition-colors"
                          title="Excluir prova"
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14H6L5 6" />
                            <path d="M10 11v6M14 11v6" />
                            <path d="M9 6V4h6v2" />
                          </svg>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          )
        })}

        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-prova-ink-400 dark:text-prova-ink-400">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="mb-3 opacity-40">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            <p className="font-medium">Nenhuma prova encontrada</p>
            <p className="text-sm mt-1">
              {user?.role !== 'student' ? 'Crie sua primeira prova clicando em "Nova Prova"' : 'Nenhuma prova disponível no momento'}
            </p>
          </div>
        )}
        <Pagination page={page} totalPages={Math.ceil(filtered.length / PAGE_SIZE)} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
      </div>

      {/* AI Insights */}
      <div className="rounded-2xl border border-prova-primary-soft dark:border-prova-line p-5 bg-prova-primary-soft dark:bg-prova-surface-muted">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'var(--color-prova-ink-700)' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a10 10 0 1 0 10 10" /><path d="M12 6v6l4 2" />
            </svg>
          </div>
          <span className="text-sm font-semibold text-prova-ink-700 dark:text-prova-ink-300">Insights das Provas</span>
          <span className="ml-auto text-xs px-2 py-0.5 rounded-full font-medium bg-prova-surface dark:bg-prova-surface-muted text-prova-ink-500 dark:text-prova-ink-300">IA</span>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-prova-surface dark:bg-prova-surface-muted rounded-xl p-3 border border-prova-line dark:border-prova-line">
            <p className="text-lg font-bold text-prova-ink-700 dark:text-prova-ink-300">{exams.length}</p>
            <p className="text-xs text-prova-ink-500 dark:text-prova-ink-400 mt-0.5">Provas</p>
          </div>
          <div className="bg-prova-surface dark:bg-prova-surface-muted rounded-xl p-3 border border-prova-line dark:border-prova-line">
            <p className="text-lg font-bold text-prova-ink-500 dark:text-prova-ink-300">
              {exams.reduce((s, e) => s + (e.question_count ?? e.exam_questions?.length ?? 0), 0)}
            </p>
            <p className="text-xs text-prova-ink-500 dark:text-prova-ink-400 mt-0.5">Total de Questões</p>
          </div>
          <div className="bg-prova-surface dark:bg-prova-surface-muted rounded-xl p-3 border border-prova-line dark:border-prova-line">
            <p className="text-lg font-bold text-prova-success dark:text-prova-ink-300">
              {new Set(exams.map(e => e.subject_id)).size}
            </p>
            <p className="text-xs text-prova-ink-500 dark:text-prova-ink-400 mt-0.5">Matérias</p>
          </div>
        </div>
      </div>

      {/* Create Modal */}
      {showModal && (
        <Modal title="Nova Prova" onClose={() => setShowModal(false)} size="xl">
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Toggle Prova Regular / Avaliação de Redação (só para quem tem CAR) */}
            {(user?.car_enabled && (user?.role !== 'professor' || user?.car_access)) && (
              <div className="flex gap-1 bg-prova-surface-muted rounded-xl p-1 w-fit">
                <button
                  type="button"
                  onClick={() => setExamMode('regular')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${examMode === 'regular' ? 'bg-prova-surface shadow text-prova-ink-700' : 'text-prova-ink-500 hover:text-prova-ink-700'}`}
                >
                  📝 Prova Regular
                </button>
                <button
                  type="button"
                  onClick={() => setExamMode('redacao')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${examMode === 'redacao' ? 'bg-prova-surface shadow text-prova-primary dark:text-prova-ink-300' : 'text-prova-ink-500 hover:text-prova-ink-700'}`}
                >
                  ✍️ Avaliação de Redação
                </button>
              </div>
            )}

            {examMode === 'redacao' ? (
              /* ── Formulário de Avaliação de Redação ── */
              <>
                <div className="rounded-xl border border-prova-primary-soft dark:border-prova-line p-3 text-sm text-prova-ink-900 dark:text-prova-ink-100 bg-prova-primary-soft dark:bg-prova-surface-muted">
                  O sistema cria automaticamente uma questão dissertativa com o enunciado abaixo. O aluno poderá <strong>digitar</strong> ou <strong>enviar foto</strong> da redação, e a IA corrigirá automaticamente.
                </div>
                <div>
                  <label className="label" htmlFor="redacao-title">Título da Avaliação</label>
                  <input
                    id="redacao-title"
                    className="input"
                    placeholder="Ex: Redação — 1º Bimestre"
                    value={redacaoForm.title}
                    onChange={(e) => setRedacaoForm({ ...redacaoForm, title: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label" htmlFor="redacao-subject">Matéria</label>
                    <select
                      id="redacao-subject"
                      className="input"
                      value={redacaoForm.subject_id}
                      onChange={(e) => setRedacaoForm({ ...redacaoForm, subject_id: +e.target.value, class_id: 0 })}
                      required
                    >
                      <option value={0}>Selecionar...</option>
                      {selectableSubjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label" htmlFor="redacao-class">Turma principal</label>
                    <select
                      id="redacao-class"
                      className="input"
                      value={redacaoForm.class_id}
                      onChange={(e) => { setRedacaoForm({ ...redacaoForm, class_id: +e.target.value }); setRedacaoExtraClassIds([]) }}
                      required
                      disabled={user?.role === 'professor' && !redacaoForm.subject_id}
                    >
                      <option value={0}>Selecionar...</option>
                      {(user?.role === 'professor' && redacaoForm.subject_id
                        ? classes.filter(c => myAssignments.some(a => a.subject_id === redacaoForm.subject_id && a.class_id === c.id))
                        : classes
                      ).map((c) => <option key={c.id} value={c.id}>{c.name} — {c.year}</option>)}
                    </select>
                  </div>
                </div>
                {redacaoForm.class_id > 0 && (() => {
                  const otherClasses = (user?.role === 'professor'
                    ? classes.filter(c => myAssignments.some(a => a.subject_id === redacaoForm.subject_id && a.class_id === c.id))
                    : classes
                  ).filter(c => c.id !== redacaoForm.class_id)
                  if (otherClasses.length === 0) return null
                  return (
                    <div>
                      <label className="label">Também atribuir a <span className="text-prova-ink-400 font-normal">(opcional — cria uma cópia para cada turma marcada)</span></label>
                      <div className="flex flex-wrap gap-2">
                        {otherClasses.map(c => {
                          const checked = redacaoExtraClassIds.includes(c.id)
                          return (
                            <label
                              key={c.id}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${checked ? 'bg-prova-primary-soft dark:bg-prova-surface-muted border-prova-primary-soft dark:border-prova-line text-prova-primary dark:text-prova-ink-300' : 'bg-prova-surface dark:bg-prova-surface-muted border-prova-line dark:border-prova-line text-prova-ink-500 dark:text-prova-ink-400 hover:bg-prova-surface-muted dark:hover:bg-prova-surface-muted'}`}
                            >
                              <input
                                type="checkbox"
                                className="accent-prova-primary"
                                checked={checked}
                                onChange={() => setRedacaoExtraClassIds(ids => checked ? ids.filter(id => id !== c.id) : [...ids, c.id])}
                              />
                              {c.name} — {c.year}
                            </label>
                          )
                        })}
                      </div>
                    </div>
                  )
                })()}
                <div>
                  <label className="label" htmlFor="redacao-enunciado">Enunciado / Proposta da Redação</label>
                  <textarea
                    id="redacao-enunciado"
                    className="input min-h-32 resize-y"
                    placeholder="Descreva o tema, o gênero textual esperado e as instruções para a redação..."
                    value={redacaoForm.enunciado}
                    onChange={(e) => setRedacaoForm({ ...redacaoForm, enunciado: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label" htmlFor="redacao-criteria">Critérios de Correção <span className="text-prova-ink-400 font-normal">(opcional — orienta a IA)</span></label>
                  <textarea
                    id="redacao-criteria"
                    className="input resize-y"
                    rows={2}
                    placeholder="Ex: Avaliar coesão, coerência, norma culta, argumentação e proposta de intervenção..."
                    value={redacaoForm.criteria}
                    onChange={(e) => setRedacaoForm({ ...redacaoForm, criteria: e.target.value })}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <label className="label mb-0 whitespace-nowrap" htmlFor="redacao-points">Pontuação total</label>
                  <input
                    id="redacao-points"
                    type="number"
                    className="input w-24 text-center"
                    min={1} max={100} step={0.5}
                    value={redacaoForm.points}
                    onChange={(e) => setRedacaoForm({ ...redacaoForm, points: +e.target.value })}
                    required
                  />
                  <span className="text-sm text-prova-ink-400">pts</span>
                </div>
              </>
            ) : (
              /* ── Formulário Prova Regular ── */
              <>
                <div>
                  <label className="label" htmlFor="exam-title">Título da Prova</label>
                  <input
                    className={`input ${formErrors.title ? 'border-prova-danger dark:border-prova-danger focus:ring-prova-danger/20' : ''}`}
                    placeholder="Ex: Avaliação Bimestral — Matemática"
                    value={form.title}
                    onChange={(e) => { setForm({ ...form, title: e.target.value }); if (formErrors.title) setFormErrors((prev) => ({ ...prev, title: '' })) }}
                  />
                  {formErrors.title && <p className="text-xs text-prova-danger mt-1">{formErrors.title}</p>}
                </div>
                <div>
                  <label className="label">Instruções <span className="text-prova-ink-400 font-normal">(opcional)</span></label>
                  <textarea
                    className="input"
                    rows={2}
                    placeholder="Ex: Leia com atenção antes de responder..."
                    value={form.instructions}
                    onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Matéria</label>
                    <select
                      className={`input ${formErrors.subject_id ? 'border-prova-danger dark:border-prova-danger focus:ring-prova-danger/20' : ''}`}
                      value={form.subject_id}
                      onChange={(e) => { onSubjectChange(+e.target.value); if (formErrors.subject_id) setFormErrors((prev) => ({ ...prev, subject_id: '' })) }}
                    >
                      <option value={0}>Selecionar...</option>
                      {selectableSubjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    {formErrors.subject_id && <p className="text-xs text-prova-danger mt-1">{formErrors.subject_id}</p>}
                  </div>
                  <div>
                    <label className="label">Turma principal</label>
                    <select
                      className={`input ${formErrors.class_id ? 'border-prova-danger dark:border-prova-danger focus:ring-prova-danger/20' : ''}`}
                      value={form.class_id}
                      onChange={(e) => { setForm({ ...form, class_id: +e.target.value }); setExtraClassIds([]); if (formErrors.class_id) setFormErrors((prev) => ({ ...prev, class_id: '' })) }}
                      disabled={user?.role === 'professor' && !form.subject_id}
                    >
                      <option value={0}>Selecionar...</option>
                      {selectableClasses.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.year}</option>)}
                    </select>
                    {formErrors.class_id && <p className="text-xs text-prova-danger mt-1">{formErrors.class_id}</p>}
                  </div>
                </div>
                {form.class_id > 0 && (() => {
                  const otherClasses = selectableClasses.filter(c => c.id !== form.class_id)
                  if (otherClasses.length === 0) return null
                  return (
                    <div>
                      <label className="label">Também atribuir a <span className="text-prova-ink-400 font-normal">(opcional — cria uma cópia para cada turma marcada)</span></label>
                      <div className="flex flex-wrap gap-2">
                        {otherClasses.map(c => {
                          const checked = extraClassIds.includes(c.id)
                          return (
                            <label
                              key={c.id}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${checked ? 'bg-prova-primary-soft dark:bg-prova-surface-muted border-prova-primary-soft dark:border-prova-line text-prova-ink-700 dark:text-prova-ink-300' : 'bg-prova-surface dark:bg-prova-surface-muted border-prova-line dark:border-prova-line text-prova-ink-500 dark:text-prova-ink-400 hover:bg-prova-surface-muted dark:hover:bg-prova-surface-muted'}`}
                            >
                              <input
                                type="checkbox"
                                className="accent-prova-primary"
                                checked={checked}
                                onChange={() => setExtraClassIds(ids => checked ? ids.filter(id => id !== c.id) : [...ids, c.id])}
                              />
                              {c.name} — {c.year}
                            </label>
                          )
                        })}
                      </div>
                    </div>
                  )
                })()}
                <div className={`rounded-xl border p-4 space-y-3 bg-prova-surface-muted dark:bg-prova-surface-muted border-prova-line dark:border-prova-line ${form.subject_id === 0 ? 'opacity-60 pointer-events-none select-none' : ''}`}>
                  {form.subject_id === 0 && (
                    <div className="flex items-center gap-3 py-6 justify-center text-prova-ink-500 dark:text-prova-ink-400">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                        <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      <p className="text-sm font-medium">Selecione uma matéria para adicionar questões</p>
                    </div>
                  )}
                  {form.subject_id > 0 && (
                    <>
                    {/* Tabs */}
                    <div className="flex gap-1 bg-prova-surface-muted dark:bg-prova-surface-muted rounded-lg p-1 w-fit">
                      <button
                        type="button"
                        onClick={() => setQuestionTab('library')}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${questionTab === 'library' ? 'bg-prova-surface dark:bg-prova-surface-muted shadow text-prova-ink-700 dark:text-prova-ink-300' : 'text-prova-ink-500 dark:text-prova-ink-400 hover:text-prova-ink-700 dark:hover:text-prova-ink-200'}`}
                      >
                        📚 Minha Biblioteca
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuestionTab('vestibular')}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${questionTab === 'vestibular' ? 'bg-prova-surface dark:bg-prova-surface-muted shadow text-prova-primary dark:text-prova-ink-300' : 'text-prova-ink-500 dark:text-prova-ink-400 hover:text-prova-ink-700 dark:hover:text-prova-ink-200'}`}
                      >
                        🎓 Vestibulares
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setQuestionTab('most-used')
                          if (mostUsedQuestions.length === 0 && !mostUsedLoading) {
                            setMostUsedLoading(true)
                            questionsApi.mostUsed(form.subject_id || undefined, 50)
                              .then((res) => setMostUsedQuestions(res.data))
                              .catch(() => toast.error('Erro ao carregar questões mais usadas'))
                              .finally(() => setMostUsedLoading(false))
                          }
                        }}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${questionTab === 'most-used' ? 'bg-prova-surface dark:bg-prova-surface-muted shadow text-prova-primary dark:text-prova-ink-300' : 'text-prova-ink-500 dark:text-prova-ink-400 hover:text-prova-ink-700 dark:hover:text-prova-ink-200'}`}
                      >
                        🔥 Mais Usadas
                      </button>
                    </div>

                    {questionTab === 'library' ? (
                      <>
                        <label className="text-xs font-semibold text-prova-ink-500 dark:text-prova-ink-400 uppercase tracking-wide">Adicionar Questão da Biblioteca</label>
                        <div className="relative">
                          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-prova-ink-400" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                          </svg>
                          <input
                            className="input pl-9"
                            placeholder="Buscar questão pelo enunciado..."
                            value={questionSearch}
                            onChange={(e) => setQuestionSearch(e.target.value)}
                          />
                        </div>
                        <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                          {availableQuestions
                            .filter((q) => !form.questions.some((dq) => dq.question_id === q.id))
                            .filter((q) => q.statement.toLowerCase().includes(questionSearch.toLowerCase()))
                            .slice(0, 30)
                            .map((q) => (
                              <button
                                key={q.id}
                                type="button"
                                onClick={() => addQuestion(q.id)}
                                className="w-full flex items-start gap-2 text-left p-2.5 rounded-lg border bg-prova-surface dark:bg-prova-surface-muted border-prova-line dark:border-prova-line hover:border-prova-primary-soft dark:hover:border-prova-line hover:bg-prova-primary-soft dark:hover:bg-prova-surface-muted transition-colors group"
                              >
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                                    <span className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-prova-primary-soft dark:bg-prova-surface-muted text-prova-ink-700 dark:text-prova-ink-300">
                                      {QUESTION_TYPE_LABEL[q.question_type] ?? q.question_type}
                                    </span>
                                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${q.is_public ? 'bg-prova-success-soft text-prova-success dark:bg-prova-surface-muted dark:text-prova-ink-300' : 'bg-prova-surface-muted text-prova-ink-700 dark:bg-prova-surface-muted dark:text-prova-ink-300'}`}>
                                      {q.is_public ? 'Pública' : 'Privada'}
                                    </span>
                                  </div>
                                  <p className="text-sm text-prova-ink-700 dark:text-prova-ink-300 line-clamp-2">{stripHtml(q.statement)}</p>
                                </div>
                                <span className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-prova-ink-400 dark:text-prova-ink-400 group-hover:bg-prova-ink-700 group-hover:text-white transition-colors mt-0.5">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                                  </svg>
                                </span>
                              </button>
                            ))}
                          {availableQuestions.filter((q) => !form.questions.some((dq) => dq.question_id === q.id)).filter((q) => q.statement.toLowerCase().includes(questionSearch.toLowerCase())).length === 0 && (
                            <p className="text-sm text-prova-ink-400 dark:text-prova-ink-400 text-center py-4">Nenhuma questão encontrada nesta matéria.</p>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        <label className="text-xs font-semibold text-prova-ink-500 dark:text-prova-ink-400 uppercase tracking-wide">Importar Questão de Vestibular</label>
                        {/* Filters row */}
                        <div className="grid grid-cols-3 gap-2">
                          <select
                            className="input text-sm"
                            value={vqSelectedType}
                            onChange={(e) => setVqSelectedType(e.target.value)}
                          >
                            <option value="">Selecione o vestibular...</option>
                            {vqExamTypes.map((t) => (
                              <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                          </select>
                          <select
                            className="input text-sm"
                            value={vqSelectedYear}
                            onChange={(e) => setVqSelectedYear(e.target.value ? Number(e.target.value) : '')}
                            disabled={!vqSelectedType}
                          >
                            <option value="">Todos os anos</option>
                            {vqYears.map((y) => (
                              <option key={y} value={y}>{y}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={handleVqSearch}
                            disabled={!vqSelectedType || vqLoading}
                            className="px-3 py-2 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50 bg-prova-primary dark:bg-prova-primary"
                          >
                            {vqLoading ? 'Buscando...' : '🔍 Buscar'}
                          </button>
                        </div>
                        {/* Search text */}
                        <div className="relative">
                          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-prova-ink-400" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                          </svg>
                          <input
                            className="input pl-9 text-sm"
                            placeholder="Filtrar por enunciado..."
                            value={vqSearch}
                            onChange={(e) => setVqSearch(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleVqSearch() } }}
                          />
                        </div>
                        {/* Results */}
                        <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
                          {vqResults.length === 0 && !vqLoading && vqSelectedType && (
                            <p className="text-sm text-prova-ink-400 dark:text-prova-ink-400 text-center py-4">Nenhuma questão encontrada. Tente ajustar os filtros.</p>
                          )}
                          {!vqSelectedType && (
                            <p className="text-sm text-prova-ink-400 dark:text-prova-ink-400 text-center py-4">Selecione um vestibular para começar.</p>
                          )}
                          {vqResults.map((vq) => {
                            const alreadyAdded = vqImported[vq.id] != null && form.questions.some((dq) => dq.question_id === vqImported[vq.id])
                            const importing = vqImporting === vq.id
                            return (
                              <div
                                key={vq.id}
                                className="flex items-start gap-2 p-2.5 rounded-lg border bg-prova-surface dark:bg-prova-surface-muted border-prova-line dark:border-prova-line"
                              >
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                                    <span className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-prova-primary-soft dark:bg-prova-surface-muted text-prova-primary dark:text-prova-ink-300">
                                      {vq.exam_type.toUpperCase()} {vq.year}
                                    </span>
                                    {vq.exam_name && (
                                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-prova-surface-muted dark:bg-prova-surface-muted text-prova-ink-500 dark:text-prova-ink-400">
                                        {vq.exam_name}
                                      </span>
                                    )}
                                    <span className="text-[10px] text-prova-ink-400 dark:text-prova-ink-500">#{vq.number}</span>
                                  </div>
                                  <p className="text-sm text-prova-ink-700 dark:text-prova-ink-300 line-clamp-2">{vq.statement}</p>
                                </div>
                                <div className="shrink-0 flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setVqPreview(vq)}
                                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-prova-line dark:border-prova-line text-prova-ink-500 dark:text-prova-ink-300 hover:bg-prova-surface-muted dark:hover:bg-prova-surface-muted transition-colors"
                                    title="Visualizar questão antes de importar"
                                  >
                                    👁 Visualizar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => importVestibularQuestion(vq)}
                                    disabled={alreadyAdded || importing}
                                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                      alreadyAdded
                                        ? 'bg-prova-success-soft text-prova-success dark:bg-prova-surface-muted dark:text-prova-ink-300 cursor-default'
                                        : 'text-white hover:opacity-90 disabled:opacity-50'
                                    }`}
                                    style={alreadyAdded ? {} : { background: 'var(--color-prova-primary)' }}
                                    title={alreadyAdded ? 'Já adicionada' : 'Importar e adicionar à prova'}
                                  >
                                    {importing ? '⏳' : alreadyAdded ? '✓ Adicionada' : '+ Importar'}
                                  </button>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </>
                    )}
                  </>
                )}
                </div>
                {questionTab === 'most-used' && (
                  <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                    {mostUsedLoading ? (
                      <div className="flex items-center justify-center py-8 text-sm text-prova-ink-500 dark:text-prova-ink-400">Carregando...</div>
                    ) : mostUsedQuestions.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-8 text-sm text-prova-ink-500 dark:text-prova-ink-400 gap-2">
                        <span className="text-2xl">📭</span>
                        <p>Nenhuma questão utilizada em provas ainda.</p>
                      </div>
                    ) : (
                      mostUsedQuestions.map((mq) => {
                        const alreadyAdded = form.questions.some((q) => q.question_id === mq.question_id)
                        return (
                          <div key={mq.question_id} className="flex items-start gap-3 p-3 rounded-xl border bg-prova-surface dark:bg-prova-surface-muted border-prova-line dark:border-prova-line hover:border-prova-primary dark:hover:border-prova-line transition-colors">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-prova-primary-soft dark:bg-prova-surface-muted text-prova-primary dark:text-prova-ink-300 uppercase tracking-wide">
                                  {mq.subject_name}
                                </span>
                                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${mq.source_type === 'vestibular' ? 'bg-prova-primary-soft dark:bg-prova-surface-muted text-prova-primary dark:text-prova-ink-300' : 'bg-prova-success-soft dark:bg-prova-surface-muted text-prova-success dark:text-prova-ink-300'}`}>
                                  {mq.source_type === 'vestibular' ? `🎓 ${mq.source_detail || 'Vestibular'}` : '✏️ Própria'}
                                </span>
                                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-prova-amber-soft dark:bg-prova-surface-muted text-prova-warning dark:text-prova-ink-300">
                                  🔥 {mq.usage_count}× usada
                                </span>
                              </div>
                              <p className="text-sm text-prova-ink-700 dark:text-prova-ink-300 line-clamp-2">{mq.statement_preview}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                if (alreadyAdded) return
                                setForm((f) => ({
                                  ...f,
                                  questions: [...f.questions, { question_id: mq.question_id, order: f.questions.length + 1, points: 1 }],
                                }))
                              }}
                              disabled={alreadyAdded}
                              className={`shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                alreadyAdded
                                  ? 'bg-prova-success-soft text-prova-success dark:bg-prova-surface-muted dark:text-prova-ink-300 cursor-default'
                                  : 'text-white hover:opacity-90'
                              }`}
                              style={alreadyAdded ? {} : { background: 'var(--color-prova-primary)' }}
                              title={alreadyAdded ? 'Já adicionada' : 'Adicionar à prova'}
                            >
                              {alreadyAdded ? '✓' : '+ Adicionar'}
                            </button>
                          </div>
                        )
                      })
                    )}
                  </div>
                )}
                {formErrors.questions && (
                  <p className="text-xs text-prova-danger font-medium">{formErrors.questions}</p>
                )}
                {form.questions.length > 0 && (
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="label mb-0">Questões selecionadas ({form.questions.length})</label>
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${totalPoints === 10 ? 'bg-prova-success-soft text-prova-success dark:bg-prova-surface-muted dark:text-prova-ink-300' : 'bg-prova-surface-muted text-prova-ink-700 dark:bg-prova-surface-muted dark:text-prova-ink-300'}`}
                        title={totalPoints === 10 ? 'Soma 10 pontos' : 'A soma dos pontos não é 10 — confira se é intencional'}
                      >
                        Total: {totalPoints} pts {totalPoints !== 10 && '⚠'}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {draftQuestionDetails.map((dq, i) => (
                        <div key={dq.question_id} className="flex items-center gap-3 px-4 py-2.5 rounded-xl border bg-prova-surface-muted dark:bg-prova-surface-muted border-prova-line dark:border-prova-line">
                          <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 bg-prova-primary-soft dark:bg-prova-surface-muted text-prova-ink-700 dark:text-prova-ink-300">
                            {i + 1}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-prova-ink-700 dark:text-prova-ink-300 truncate">
                              {dq.question ? stripHtml(dq.question.statement).slice(0, 60) + (stripHtml(dq.question.statement).length > 60 ? '…' : '') : 'Carregando questão…'}
                            </p>
                            {(() => {
                              const vqId = Object.keys(vqImported).find((k) => vqImported[+k] === dq.question_id)
                              const vq = vqId ? vqResults.find((r) => r.id === +vqId) : undefined
                              return vq ? (
                                <span className="text-[10px] font-medium text-prova-ink-400 dark:text-prova-ink-500">
                                  {vq.exam_type.toUpperCase()} {vq.year} #{vq.number}
                                </span>
                              ) : null
                            })()}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              className="input w-16 text-center text-sm py-1"
                              value={dq.points}
                              min={0.5}
                              step={0.5}
                              onChange={(e) => setForm((f) => ({
                                ...f,
                                questions: f.questions.map((q) =>
                                  q.question_id === dq.question_id ? { ...q, points: +e.target.value } : q
                                ),
                              }))}
                            />
                            <span className="text-xs text-prova-ink-400">pts</span>
                          </div>
                          <button type="button" onClick={() => removeQuestion(dq.question_id)} className="p-1.5 rounded-lg text-prova-ink-400 hover:bg-prova-danger-soft hover:text-prova-danger transition-colors">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            <label className="flex items-start gap-2 text-sm text-prova-ink-700 dark:text-prova-ink-300 cursor-pointer">
              <input
                type="checkbox"
                className="mt-0.5"
                checked={publishNow}
                onChange={(e) => setPublishNow(e.target.checked)}
              />
              <span>
                Publicar agora para a turma
                <span className="block text-xs text-prova-ink-500 dark:text-prova-ink-400">
                  Desmarcado, a prova fica como rascunho e os alunos só a veem depois de você clicar em Publicar.
                </span>
              </span>
            </label>
            <div className="flex gap-3 justify-end pt-2 border-t border-prova-line dark:border-prova-line">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancelar</button>
              <button
                type="submit"
                disabled={creating}
                className="px-5 py-2 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-60"
                className="transition-all hover:opacity-90 disabled:opacity-60 bg-prova-primary dark:bg-prova-primary text-white text-sm font-semibold px-5 py-2 rounded-xl"
              >
                {creating
                  ? 'Criando...'
                  : (() => {
                      const extraCount = examMode === 'redacao' ? redacaoExtraClassIds.length : extraClassIds.length
                      const base = !publishNow ? 'Salvar rascunho' : examMode === 'redacao' ? 'Criar Avaliação de Redação' : 'Criar Prova'
                      return extraCount > 0 ? `${base} (${1 + extraCount} turmas)` : base
                    })()}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Apply modal */}
      {applyExam && (() => {
        const applyableClasses = user?.role === 'professor'
          ? classes.filter(c => myAssignments.some(a => a.subject_id === applyExam.subject_id && a.class_id === c.id))
          : classes
        return (
          <Modal title="Aplicar Prova para Turma" onClose={() => setApplyExam(null)}>
            <form onSubmit={handleApply} className="space-y-4">
              <div className="flex items-start gap-3 p-4 rounded-xl border bg-prova-success-soft dark:bg-prova-surface-muted border-prova-success-soft dark:border-prova-line">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0 mt-0.5 text-prova-success dark:text-prova-ink-300">
                  <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <p className="text-sm text-prova-ink-900 dark:text-prova-ink-100">
                  Uma cópia da prova <strong>{applyExam.title}</strong> será criada para a turma selecionada.
                </p>
              </div>
              <div>
                <label className="label">Turma de destino</label>
                <select
                  className="input"
                  value={applyClassId}
                  onChange={(e) => setApplyClassId(+e.target.value)}
                  required
                >
                  <option value={0}>Selecionar turma...</option>
                  {applyableClasses.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} — {c.year}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 justify-end pt-2 border-t border-prova-line dark:border-prova-line">
                <button type="button" onClick={() => setApplyExam(null)} className="btn-secondary">Cancelar</button>
                <button
                  type="submit"
                  disabled={!applyClassId}
                  className="px-5 py-2 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-50"
                  bg-prova-success dark:bg-prova-success
                >
                  Aplicar Prova
                </button>
              </div>
            </form>
          </Modal>
        )
      })()}

      {confirmDelete && (
        <ConfirmDialog
          open={true}
          message={`Excluir a prova "${confirmDelete.title}"?`}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}

      {/* Vestibular question preview modal */}
      {vqPreview && (
        <Modal title="Visualizar Questão" onClose={() => setVqPreview(null)}>
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wide px-2 py-0.5 rounded bg-prova-primary-soft dark:bg-prova-surface-muted text-prova-primary dark:text-prova-ink-300">
                {vqPreview.exam_type.toUpperCase()} {vqPreview.year}
              </span>
              {vqPreview.exam_name && (
                <span className="text-xs font-medium px-2 py-0.5 rounded bg-prova-surface-muted dark:bg-prova-surface-muted text-prova-ink-500 dark:text-prova-ink-400">
                  {vqPreview.exam_name}
                </span>
              )}
              <span className="text-xs text-prova-ink-400 dark:text-prova-ink-500">#{vqPreview.number}</span>
              {vqPreview.metadata?.area && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-prova-primary-soft text-prova-primary dark:bg-prova-surface-muted dark:text-prova-ink-300">
                  {vqPreview.metadata.area}
                </span>
              )}
            </div>

            {vqPreview.image_base64 && (
              <img src={resolveImageSrc(vqPreview.image_base64)} alt="Enunciado" className="max-h-64 rounded-lg border border-prova-line object-contain mb-3" />
            )}
            {vqPreview.images && vqPreview.images.length > 0 && vqPreview.images.map(img => (
              <img key={img.id} src={resolveImageSrc(img.image_base64)} alt="Questão" className="max-h-64 rounded-lg border border-prova-line object-contain mb-3" />
            ))}

            <div className="text-sm text-prova-ink-900 dark:text-prova-ink-100 leading-relaxed whitespace-pre-line">
              {vqPreview.html_statement ? <div dangerouslySetInnerHTML={{ __html: vqPreview.html_statement }} /> : vqPreview.statement}
            </div>

            {vqPreview.options && vqPreview.options.length > 0 && (
              <div className="space-y-1.5 pt-2">
                {[...vqPreview.options].sort((a, b) => a.order - b.order).map(opt => (
                  <div
                    key={opt.id}
                    className={`flex items-start gap-2 text-sm rounded-lg px-3 py-2 ${
                      opt.is_correct
                        ? 'bg-prova-success-soft dark:bg-prova-surface-muted border border-prova-success-soft dark:border-prova-line'
                        : 'bg-prova-surface-muted dark:bg-prova-surface-muted border border-transparent'
                    }`}
                  >
                    {opt.letter && (
                      <span className={`shrink-0 w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${
                        opt.is_correct ? 'bg-prova-success text-white' : 'bg-prova-surface dark:bg-prova-surface-muted text-prova-ink-500'
                      }`}>
                        {opt.letter}
                      </span>
                    )}
                    <span className={opt.is_correct ? 'text-prova-ink-900 dark:text-prova-ink-100 font-medium' : 'text-prova-ink-700 dark:text-prova-ink-300'}>
                      {opt.text}
                    </span>
                    {opt.is_correct && (
                      <svg className="ml-auto text-prova-success shrink-0 mt-0.5" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-3 justify-end pt-2 border-t border-prova-line dark:border-prova-line">
              <button type="button" onClick={() => setVqPreview(null)} className="btn-secondary">Fechar</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
