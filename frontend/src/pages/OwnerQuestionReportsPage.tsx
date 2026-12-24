import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import {
  ownerQuestionReportsApi,
  type QuestionReportGroup,
  type ReportedQuestionDetail,
  type QuestionReportOption,
} from '../api'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'

function ReviewModal({
  group,
  onClose,
  onResolved,
}: {
  group: QuestionReportGroup
  onClose: () => void
  onResolved: () => void
}) {
  const [loading, setLoading] = useState(true)
  const [detail, setDetail] = useState<ReportedQuestionDetail | null>(null)
  const [statement, setStatement] = useState('')
  const [options, setOptions] = useState<QuestionReportOption[]>([])
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    ownerQuestionReportsApi.detail(group.exam_type, group.question_id)
      .then(({ data }) => {
        setDetail(data)
        setStatement(data.question.statement)
        setOptions(data.question.options)
      })
      .catch(() => toast.error('Não foi possível carregar a questão.'))
      .finally(() => setLoading(false))
  }, [group.exam_type, group.question_id])

  const handleSaveAndRelease = async () => {
    setSaving(true)
    try {
      await ownerQuestionReportsApi.updateQuestion(group.exam_type, group.question_id, {
        statement,
        options: options.map(o => ({ id: o.id, text: o.text, is_correct: o.is_correct })),
      })
      await ownerQuestionReportsApi.release(group.exam_type, group.question_id)
      toast.success('Questão corrigida e liberada — volta a ser sorteada em novos simulados.')
      onResolved()
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Não foi possível salvar.')
    } finally {
      setSaving(false)
    }
  }

  const handleReleaseOnly = async () => {
    setSaving(true)
    try {
      await ownerQuestionReportsApi.release(group.exam_type, group.question_id)
      toast.success('Liberada sem alterações.')
      onResolved()
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Não foi possível liberar.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setSaving(true)
    try {
      await ownerQuestionReportsApi.deleteQuestion(group.exam_type, group.question_id)
      toast.success('Questão excluída permanentemente.')
      onResolved()
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Não foi possível excluir.')
    } finally {
      setSaving(false)
      setConfirmDelete(false)
    }
  }

  return (
    <Modal title={`Revisar questão — ${group.exam_type.toUpperCase()} #${group.question_id}`} onClose={onClose} size="lg">
      {loading || !detail ? (
        <p className="text-sm text-[prova-ink-500]">Carregando...</p>
      ) : (
        <div className="space-y-5">
          <div>
            <p className="text-xs font-semibold text-[prova-ink-500] uppercase tracking-wide mb-2">
              Denúncias ({detail.reports.length})
            </p>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {detail.reports.map(r => (
                <div key={r.id} className="text-xs bg-[prova-surface-soft] dark:bg-[prova-ink-500] rounded-lg p-2">
                  <span className="font-semibold text-[prova-ink-900] dark:text-[prova-ink-500]">{r.reason}</span>
                  {r.details && <span className="text-[prova-ink-500] dark:text-prova-ink-300"> — {r.details}</span>}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[prova-ink-700] dark:text-prova-ink-300 uppercase tracking-wide mb-1">
              Enunciado — como aparece pro aluno
            </label>
            <div
              className="text-sm text-[prova-ink-900] dark:text-[prova-line] leading-relaxed prose prose-sm max-w-none border border-[prova-line] dark:border-[prova-ink-700] rounded-lg p-3 bg-[prova-surface-soft] dark:bg-[prova-ink-500] mb-2 max-h-48 overflow-y-auto"
              dangerouslySetInnerHTML={{ __html: statement }}
            />
            <label className="block text-xs font-semibold text-[prova-ink-700] dark:text-prova-ink-300 uppercase tracking-wide mb-1">
              HTML bruto (editável)
            </label>
            <textarea
              value={statement}
              onChange={e => setStatement(e.target.value)}
              rows={6}
              className="w-full text-sm border border-[prova-ink-500] dark:border-[prova-ink-700] rounded-lg p-3 bg-white dark:bg-[prova-ink-500] text-[prova-ink-900] dark:text-[prova-line] focus:outline-none focus:border-prova-ink-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[prova-ink-700] dark:text-prova-ink-300 uppercase tracking-wide mb-1">
              Alternativas
            </label>
            <div className="space-y-2">
              {options.map((opt, i) => (
                <div key={opt.id} className="flex items-start gap-2">
                  <span className="w-7 h-7 shrink-0 rounded-lg bg-[prova-line] dark:bg-prova-ink-700 flex items-center justify-center text-xs font-bold text-[prova-ink-700] dark:text-[prova-ink-500] mt-0.5">
                    {opt.letter}
                  </span>
                  <input
                    type="text"
                    value={opt.text}
                    onChange={e => setOptions(prev => prev.map((o, j) => j === i ? { ...o, text: e.target.value } : o))}
                    className="flex-1 text-sm border border-[prova-ink-500] dark:border-[prova-ink-700] rounded-lg px-3 py-2 bg-white dark:bg-[prova-ink-500] text-[prova-ink-900] dark:text-[prova-line] focus:outline-none focus:border-prova-ink-500"
                  />
                  <label className="flex items-center gap-1.5 text-xs text-[prova-ink-500] dark:text-prova-ink-300 shrink-0 mt-2">
                    <input
                      type="checkbox"
                      checked={opt.is_correct}
                      onChange={e => setOptions(prev => prev.map((o, j) => j === i ? { ...o, is_correct: e.target.checked } : o))}
                    />
                    correta
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-2 pt-3 border-t border-[prova-line] dark:border-[prova-ink-700]">
            <button
              onClick={() => setConfirmDelete(true)}
              disabled={saving}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-prova-danger border border-red-200 dark:border-red-800/50 hover:bg-prova-danger-soft dark:hover:bg-red-900/20 transition-colors disabled:opacity-50"
            >
              Excluir questão permanentemente
            </button>
            <div className="flex gap-2">
              <button
                onClick={handleReleaseOnly}
                disabled={saving}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-prova-ink-500 dark:text-prova-ink-400 border border-prova-surface-soft dark:border-[prova-ink-500] hover:bg-[prova-primary-soft] dark:hover:bg-[prova-surface-muted] transition-colors disabled:opacity-50"
              >
                Liberar sem alterar
              </button>
              <button
                onClick={handleSaveAndRelease}
                disabled={saving}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-prova-ink-500 hover:bg-[prova-ink-500] transition-colors disabled:opacity-50"
              >
                {saving ? 'Salvando...' : 'Salvar e liberar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <ConfirmDialog
          open={true}
          message="Excluir esta questão em definitivo? Não pode ser desfeito — ela some do banco e de qualquer simulado futuro."
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </Modal>
  )
}

export default function OwnerQuestionReportsPage() {
  const [groups, setGroups] = useState<QuestionReportGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [reviewing, setReviewing] = useState<QuestionReportGroup | null>(null)

  const load = () => {
    setLoading(true)
    ownerQuestionReportsApi.list('pending').then(({ data }) => setGroups(data)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  return (
    <div className="min-h-screen bg-[prova-surface-soft] dark:bg-[prova-ink-500]">
      <div className="bg-white dark:bg-[prova-surface-muted] border-b border-[prova-line] dark:border-[prova-ink-700] px-6 py-4">
        <h1 className="text-xl font-bold text-[prova-ink-900] dark:text-[prova-ink-500]">Questões Reportadas</h1>
        <p className="text-sm text-[prova-ink-500] dark:text-prova-ink-300">
          Questões que alunos reportaram como problemáticas — saem do sorteio de novos simulados até serem revisadas aqui.
        </p>
      </div>

      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-4 border-prova-ink-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="bg-white dark:bg-[prova-surface-muted] rounded-2xl border border-[prova-line] dark:border-[prova-ink-700] shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[prova-line] dark:border-[prova-ink-700] bg-[prova-surface-soft] dark:bg-[prova-ink-500]">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 uppercase tracking-wide">Banco</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 uppercase tracking-wide">Enunciado</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 uppercase tracking-wide">Denúncias</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 uppercase tracking-wide">Motivos</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 uppercase tracking-wide">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[prova-line] dark:divide-[prova-ink-700]">
                  {groups.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-10 text-[prova-ink-500] dark:text-prova-ink-300 text-sm">
                        Nenhuma questão reportada pendente — tudo em ordem.
                      </td>
                    </tr>
                  ) : groups.map(g => (
                    <tr key={`${g.exam_type}-${g.question_id}`} className="hover:bg-[prova-surface-soft] dark:hover:bg-[prova-ink-500] transition-colors">
                      <td className="px-5 py-3.5">
                        <span className="text-xs font-bold uppercase text-prova-ink-500 dark:text-prova-ink-400">{g.exam_type}</span>
                        <div className="text-xs text-[prova-ink-500]">#{g.question_id}</div>
                      </td>
                      <td className="px-4 py-3.5 text-[prova-ink-700] dark:text-prova-ink-300 max-w-md">
                        <p className="line-clamp-2">{g.statement_preview}</p>
                      </td>
                      <td className="px-4 py-3.5 text-center font-semibold text-[prova-ink-900] dark:text-[prova-ink-500]">{g.count}</td>
                      <td className="px-4 py-3.5 text-xs text-[prova-ink-500] dark:text-prova-ink-300 max-w-xs">
                        {[...new Set(g.reasons)].join(', ')}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => setReviewing(g)}
                          className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-prova-ink-500 text-white hover:bg-[prova-ink-500] transition-colors"
                        >
                          Revisar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {reviewing && (
        <ReviewModal
          group={reviewing}
          onClose={() => setReviewing(null)}
          onResolved={() => { setReviewing(null); load() }}
        />
      )}
    </div>
  )
}
