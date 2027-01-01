import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { classesApi, subjectsApi, usersApi } from '../api'
import { useAuth } from '../contexts/AuthContext'
import type { Class, Subject, TeachingAssignment, User } from '../types'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { SkeletonTable } from '../components/Skeleton'
import { exportProfessors } from '../utils/pdf'
import Pagination from '../components/Pagination'
import { importProfessorsCsv, type ProfessorCsvImportResult } from '../api/professorsCsv'

// ── Avatar ────────────────────────────────────────────────────────────────────

function Avatar({ name }: { name: string }) {
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('')
  return (
    <div
      className="w-8 h-8 rounded-full flex items-center justify-center text-prova-bg text-xs font-bold shrink-0 select-none"
      style={{ background: 'linear-gradient(135deg,var(--color-navy-900) 0%,var(--color-navy-700) 100%)' }}
    >
      {initials}
    </div>
  )
}

// ── Status badge ──────────────────────────────────────────────────────────────

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
        active
          ? 'bg-prova-teal-soft text-prova-teal-600 dark:bg-prova-teal-soft/30 dark:text-prova-teal-600'
          : 'bg-prova-surface-muted text-prova-ink-500 dark:bg-prova-ink-400/20 dark:text-prova-ink-400'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-prova-teal-600' : 'bg-prova-ink-400 dark:bg-prova-ink-500'}`} />
      {active ? 'Ativo' : 'Inativo'}
    </span>
  )
}

// ── Icon buttons ──────────────────────────────────────────────────────────────

function IconBtn({ onClick, title, children, danger }: {
  onClick: () => void; title: string; children: React.ReactNode; danger?: boolean
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
        danger
          ? 'text-prova-danger dark:text-prova-danger hover:bg-prova-danger/10 dark:hover:bg-prova-danger/20'
          : 'text-prova-ink-700 dark:text-prova-ink-400 hover:bg-prova-surface-muted dark:hover:bg-prova-ink-400/10'
      }`}
    >
      {children}
    </button>
  )
}

// ── Resumo da importação CSV ────────────────────────────────────────────────

function BulkSummary({ result, createdLabel }: { result: ProfessorCsvImportResult; createdLabel: string }) {
  return (
    <>
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-prova-success/10 rounded-lg p-3 text-center"><p className="text-2xl font-bold text-prova-success dark:text-prova-success">{result.created}</p><p className="text-xs text-prova-success dark:text-prova-success">{createdLabel}</p></div>
        <div className="bg-prova-amber-soft rounded-lg p-3 text-center"><p className="text-2xl font-bold text-prova-amber-600 dark:text-prova-amber-500">{result.skipped}</p><p className="text-xs text-prova-amber-600 dark:text-prova-amber-500">Já cadastrados</p></div>
        <div className="bg-prova-danger/10 rounded-lg p-3 text-center"><p className="text-2xl font-bold text-prova-danger dark:text-prova-danger">{result.errors.length}</p><p className="text-xs text-prova-danger dark:text-prova-danger">Avisos</p></div>
      </div>
      {result.errors.length > 0 && (
        <div className="max-h-40 overflow-y-auto rounded-lg border border-prova-danger/20 bg-prova-danger/10 p-3">
          <p className="text-xs font-semibold text-prova-danger mb-1">Avisos por linha:</p>
          {result.errors.map((err, i) => (
            <p key={i} className="text-xs text-prova-danger">Linha {err.row}{err.email ? ` (${err.email})` : ''}: {err.message}</p>
          ))}
        </div>
      )}
    </>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function ProfessorsPage() {
  const { user } = useAuth()
  const [professors, setProfessors] = useState<User[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [classes, setClasses] = useState<Class[]>([])
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all')
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)

  // create/edit
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<User | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<User | null>(null)
  const [togglingId, setTogglingId] = useState<number | null>(null)
  const [form, setForm] = useState({ name: '', email: '', car_access: false })
  const [saving, setSaving] = useState(false)

  // Bulk import (CSV): primeiro valida (dry run), depois importa de verdade
  const [showBulkImport, setShowBulkImport] = useState(false)
  const [bulkPreview, setBulkPreview] = useState<ProfessorCsvImportResult | null>(null)
  const [bulkResult, setBulkResult] = useState<ProfessorCsvImportResult | null>(null)
  const [bulkFile, setBulkFile] = useState<File | null>(null)
  const [bulkLoading, setBulkLoading] = useState(false)
  const [bulkImporting, setBulkImporting] = useState(false)

  // assignments
  const [assignTarget, setAssignTarget] = useState<User | null>(null)
  const [assignments, setAssignments] = useState<TeachingAssignment[]>([])
  const [assignSubjectId, setAssignSubjectId] = useState(0)
  const [assignClassIds, setAssignClassIds] = useState<number[]>([])
  const [addingAssignment, setAddingAssignment] = useState(false)
  const [justCreated, setJustCreated] = useState(false)

  const openBulkImport = () => {
    setBulkFile(null)
    setBulkPreview(null)
    setBulkResult(null)
    setShowBulkImport(true)
  }

  const handleBulkPreview = async () => {
    if (!bulkFile) return
    setBulkLoading(true)
    try {
      const r = await importProfessorsCsv(bulkFile, true)
      setBulkPreview(r.data)
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro ao processar CSV')
    } finally {
      setBulkLoading(false)
    }
  }

  const handleBulkConfirm = async () => {
    if (!bulkFile) return
    setBulkImporting(true)
    try {
      const r = await importProfessorsCsv(bulkFile, false)
      setBulkResult(r.data)
      setBulkPreview(null)
      if (r.data.created > 0) {
        toast.success(`${r.data.created} professor${r.data.created !== 1 ? 'es' : ''} importado${r.data.created !== 1 ? 's' : ''} — convites enviados`)
      }
      loadProfessors()
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro ao importar')
    } finally {
      setBulkImporting(false)
    }
  }

  const loadProfessors = () => usersApi.list('professor').then(r => setProfessors(r.data))

  useEffect(() => {
    Promise.all([
      usersApi.list('professor').then(r => setProfessors(r.data)),
      subjectsApi.list().then(r => setSubjects(r.data)),
      classesApi.list().then(r => setClasses(r.data)),
    ]).finally(() => setLoading(false))
  }, [])

  useEffect(() => { setPage(1) }, [search, filterStatus])

  // ── Filtering ─────────────────────────────────────────────────────────────

  const filtered = professors.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase())
    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'active' && p.is_active) ||
      (filterStatus === 'inactive' && !p.is_active)
    return matchesSearch && matchesStatus
  })

  // ── CRUD ──────────────────────────────────────────────────────────────────

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', email: '', car_access: false })
    setShowModal(true)
  }

  const openEdit = (p: User) => {
    setEditing(p)
    setForm({ name: p.name, email: p.email, car_access: p.car_access ?? false })
    setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        const data: Record<string, unknown> = { name: form.name, email: form.email, car_access: form.car_access }

        await usersApi.update(editing.id, data)
        toast.success('Professor atualizado')
        setShowModal(false)
        loadProfessors()
      } else {
        const r = await usersApi.create({ ...form, role: 'professor', institution_id: user!.institution_id! })
        toast.success('Professor cadastrado')
        setShowModal(false)
        loadProfessors()
        // Encadeia direto pro passo de atribuir matérias/turmas — evita o admin
        // ter que voltar depois e procurar o botão "Gerenciar" na lista.
        setJustCreated(true)
        await openAssignments(r.data)
      }
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro ao salvar')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (p: User) => {
    setTogglingId(p.id)
    try {
      const r = await usersApi.toggleActive(p.id)
      setProfessors(prev => prev.map(x => x.id === p.id ? r.data : x))
      toast.success(r.data.is_active ? 'Professor ativado' : 'Professor desativado')
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro')
    } finally {
      setTogglingId(null)
    }
  }

  const handleDelete = async () => {
    if (!confirmDelete) return
    try {
      await usersApi.delete(confirmDelete.id)
      toast.success('Professor excluído')
      setConfirmDelete(null)
      loadProfessors()
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro ao excluir')
    }
  }

  // ── Assignments ───────────────────────────────────────────────────────────

  const openAssignments = async (p: User) => {
    setAssignTarget(p)
    setAssignSubjectId(0)
    setAssignClassIds([])
    const r = await usersApi.assignments(p.id)
    setAssignments(r.data)
  }

  const closeAssignments = () => {
    setAssignTarget(null)
    setJustCreated(false)
  }

  const refreshAssignments = async (p: User) => {
    const r = await usersApi.assignments(p.id)
    setAssignments(r.data)
  }

  const handleAddAssignments = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!assignTarget || !assignSubjectId || assignClassIds.length === 0) return
    setAddingAssignment(true)
    try {
      const results = await Promise.allSettled(
        assignClassIds.map(classId =>
          classesApi.createAssignment({ professor_id: assignTarget.id, subject_id: assignSubjectId, class_id: classId })
        )
      )
      const failed = results.filter(r => r.status === 'rejected').length
      if (failed === 0) {
        toast.success(assignClassIds.length > 1 ? `${assignClassIds.length} turmas atribuídas` : 'Atribuição adicionada')
      } else {
        toast.error(`${failed} atribuição(ões) falharam (provavelmente já existiam)`)
      }
      setAssignSubjectId(0)
      setAssignClassIds([])
      await refreshAssignments(assignTarget)
    } finally {
      setAddingAssignment(false)
    }
  }

  const handleRemoveAssignment = async (id: number) => {
    try {
      await classesApi.deleteAssignment(id)
      toast.success('Atribuição removida')
      if (assignTarget) await refreshAssignments(assignTarget)
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro')
    }
  }

  const subjectLabel = (id: number) => subjects.find(s => s.id === id)?.name ?? `#${id}`
  const classLabel = (id: number) => {
    const c = classes.find(c => c.id === id)
    return c ? `${c.name} (${c.year})` : `#${id}`
  }

  const PAGE_SIZE = 20
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-5">

      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="page-title">Professores</h1>
          <p className="page-subtitle">Gerencie matérias, turmas e permissões</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => {
              const label = filterStatus === 'all' ? 'Todos' : filterStatus === 'active' ? 'Ativos' : 'Inativos'
              exportProfessors(filtered, assignments, label)
            }}
            className="btn-secondary btn-sm"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            PDF
          </button>
          <button onClick={openBulkImport} className="btn-secondary btn-sm">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            Importar CSV
          </button>
          <button onClick={openCreate} className="btn-primary btn-sm">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Novo Professor
          </button>
        </div>
      </div>

      {/* Search + filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-52">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-prova-ink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Buscar por nome ou email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9"
          />
        </div>

        <div className="flex rounded-lg overflow-hidden border border-prova-line">
          {(['all', 'active', 'inactive'] as const).map((s, i) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${i > 0 ? 'border-l border-prova-line' : ''} ${
                filterStatus === s
                  ? 'bg-prova-primary text-prova-bg'
                  : 'bg-prova-surface text-prova-ink-700 hover:bg-prova-surface-muted'
              }`}
            >
              {s === 'all' ? 'Todos' : s === 'active' ? 'Ativos' : 'Inativos'}
            </button>
          ))}
        </div>

        <span className="text-xs text-prova-ink-500 ml-auto">
          {filtered.length} de {professors.length}
        </span>
      </div>

      {/* Table */}
      {loading ? <SkeletonTable rows={5} /> : null}
      <div className={`table-wrapper ${loading ? 'hidden' : ''}`}>
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="table-head">Professor</th>
              <th className="table-head">Email</th>
              <th className="table-head">Matérias</th>
              <th className="table-head">Status</th>
              <th className="table-head w-20" />
            </tr>
          </thead>
          <tbody>
            {paginated.map(p => (
              <tr key={p.id} className="table-row">
                <td className="table-cell">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={p.name} />
                    <div>
                      <p className="font-medium text-prova-ink-900 text-[13px]">{p.name}</p>
                      {p.car_access && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-prova-surface-muted text-prova-ink-500 dark:bg-prova-ink-400/20 dark:text-prova-ink-400">CAR</span>
                      )}
                    </div>
                  </div>
                </td>

                <td className="table-cell text-prova-ink-500">{p.email}</td>

                <td className="table-cell">
                  <button
                    onClick={() => openAssignments(p)}
                    className="text-xs font-medium px-2.5 py-1 rounded-lg bg-prova-surface-muted text-prova-primary dark:text-prova-ink-400 hover:bg-prova-primary-soft dark:hover:bg-prova-ink-400/20 transition-colors"
                  >
                    Gerenciar
                  </button>
                </td>

                <td className="table-cell">
                  <button
                    onClick={() => handleToggleActive(p)}
                    disabled={togglingId === p.id}
                    title={p.is_active ? 'Clique para desativar' : 'Clique para ativar'}
                    className="transition-opacity hover:opacity-70 disabled:opacity-40"
                  >
                    <StatusBadge active={p.is_active} />
                  </button>
                </td>

                <td className="table-cell">
                  <div className="flex items-center justify-end gap-0.5">
                    <IconBtn onClick={() => openEdit(p)} title="Editar">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </IconBtn>
                    <IconBtn onClick={() => setConfirmDelete(p)} title="Excluir" danger>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </IconBtn>
                  </div>
                </td>
              </tr>
            ))}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={5}>
                  <div className="empty-state">
                    <svg className="w-10 h-10 text-prova-ink-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <p className="text-sm font-medium text-prova-ink-500">
                      {search || filterStatus !== 'all' ? 'Nenhum professor encontrado' : 'Nenhum professor cadastrado'}
                    </p>
                    {!search && filterStatus === 'all' && (
                      <button onClick={openCreate} className="mt-2 text-sm font-medium text-prova-ink-500 dark:text-prova-ink-400 hover:underline">
                        Cadastrar primeiro professor
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <Pagination page={page} totalPages={Math.ceil(filtered.length / PAGE_SIZE)} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
      </div>

      {/* ── Modals ── */}

      {showModal && (
        <Modal title={editing ? 'Editar Professor' : 'Novo Professor'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Nome completo</label>
              <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex: Ana Paula Martins" required />
            </div>
            <div>
              <label className="label">Email institucional</label>
              <input type="email" className="input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="professor@escola.com.br" required />
            </div>
            {editing ? (
              <p className="text-xs text-prova-ink-500 bg-prova-surface-muted border border-prova-line rounded-lg px-3 py-2">
                Para redefinir a senha deste professor, use <Link to="/painel/user-access" className="font-semibold text-prova-ink-500 dark:text-prova-ink-400 hover:underline">Controle de Acesso</Link>.
              </p>
            ) : (
              <div>
                {!editing && (
                  <div className="flex items-start gap-3 p-3 rounded-lg border border-prova-line bg-prova-surface shadow-sm">
                    <svg className="w-5 h-5 text-prova-amber-600 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <p className="text-xs text-prova-ink-700 leading-relaxed">
                      O professor receberá um <strong>e-mail de convite</strong> com um link para definir sua própria senha.
                    </p>
                  </div>
                )}
              </div>
            )}
            <label className="flex items-center gap-3 cursor-pointer select-none rounded-xl border border-prova-line px-4 py-3 hover:bg-prova-surface-muted transition-colors">
              <input
                type="checkbox"
                checked={form.car_access}
                onChange={e => setForm({ ...form, car_access: e.target.checked })}
                className="w-4 h-4 rounded accent-prova-primary"
              />
              <div>
                <p className="text-sm font-semibold text-prova-ink-900">Acesso ao CAR <span className="font-normal text-prova-ink-500">(Correção Automática de Redações)</span></p>
                <p className="text-xs text-prova-ink-500">Permite usar o módulo de correção automática de redações por IA</p>
              </div>
            </label>
            <div className="flex gap-3 justify-end pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-prova-ink-700 bg-prova-surface-muted hover:bg-prova-primary-soft hover:text-prova-bg transition-colors">
                Cancelar
              </button>
              <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg text-sm font-semibold text-prova-bg disabled:opacity-60" style={{ background: 'linear-gradient(135deg, var(--color-navy-900) 0%, var(--color-navy-700) 100%)' }}>
                {saving ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {assignTarget && (
        <Modal
          title={justCreated ? `Professor cadastrado — atribua matérias e turmas para ${assignTarget.name}` : `Matérias — ${assignTarget.name}`}
          onClose={closeAssignments}
          size="lg"
        >
          <div className="space-y-5">
            {justCreated && (
              <div className="flex items-start gap-3 p-3 rounded-xl border text-sm text-prova-success bg-prova-success/10 border-prova-success/20">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0 mt-0.5 text-prova-success">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <p>Professor cadastrado. Agora escolha as matérias e turmas que ele vai lecionar — ou pule este passo e faça isso depois pelo botão "Gerenciar".</p>
              </div>
            )}
            <form onSubmit={handleAddAssignments} className="space-y-3">
              <p className="text-xs font-semibold text-prova-ink-900 uppercase tracking-wide">Adicionar atribuição</p>
              <select
                className="input"
                value={assignSubjectId}
                onChange={e => { setAssignSubjectId(+e.target.value); setAssignClassIds([]) }}
              >
                <option value={0}>Selecionar matéria…</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              {assignSubjectId > 0 && (
                <div>
                  <p className="text-xs text-prova-ink-500 mb-1.5">Turmas em que vai lecionar esta matéria</p>
                  <div className="flex flex-wrap gap-2">
                    {classes.map(c => {
                      const checked = assignClassIds.includes(c.id)
                      const already = assignments.some(a => a.subject_id === assignSubjectId && a.class_id === c.id)
                      return (
                        <label
                          key={c.id}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                            already ? 'opacity-40 cursor-not-allowed' :
                            checked
                              ? 'bg-prova-primary-soft border-prova-primary text-prova-bg'
                              : 'bg-prova-surface border-prova-line text-prova-ink-500 dark:text-prova-ink-400 hover:bg-prova-surface-muted'
                          }`}
                        >
                          <input
                            type="checkbox"
                            className="accent-prova-primary"
                            checked={checked}
                            disabled={already}
                            onChange={() => setAssignClassIds(ids => checked ? ids.filter(id => id !== c.id) : [...ids, c.id])}
                          />
                          {c.name} ({c.year}){already ? ' — já atribuída' : ''}
                        </label>
                      )
                    })}
                  </div>
                </div>
              )}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!assignSubjectId || assignClassIds.length === 0 || addingAssignment}
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-40 shrink-0"
                  style={{ background: 'linear-gradient(135deg, var(--color-navy-900) 0%, var(--color-navy-700) 100%)' }}
                >
                  {addingAssignment ? 'Adicionando...' : assignClassIds.length > 1 ? `Adicionar (${assignClassIds.length} turmas)` : 'Adicionar'}
                </button>
              </div>
            </form>

            <div>
              <p className="text-xs font-semibold text-prova-ink-900 uppercase tracking-wide mb-2">
                Atribuições atuais ({assignments.length})
              </p>
              {assignments.length === 0 ? (
                <div className="rounded-xl border border-dashed border-prova-line py-8 text-center">
                  <p className="text-sm text-prova-ink-500">Nenhuma matéria atribuída</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {assignments.map(a => (
                    <div key={a.id} className="flex items-center justify-between bg-prova-surface-muted rounded-lg px-4 py-2.5 border border-prova-line">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-semibold text-prova-ink-900">{subjectLabel(a.subject_id)}</span>
                        <span className="text-prova-ink-500">·</span>
                        <span className="text-prova-ink-700">{classLabel(a.class_id)}</span>
                      </div>
                      <button onClick={() => handleRemoveAssignment(a.id)} className="text-xs font-semibold text-prova-danger dark:text-prova-danger hover:text-prova-danger transition-colors">
                        Remover
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {justCreated && (
              <div className="flex justify-end pt-2 border-t border-prova-line">
                <button onClick={closeAssignments} className="btn-primary btn-sm">Concluir</button>
              </div>
            )}
          </div>
        </Modal>
      )}

      
      {/* Bulk Import Modal */}
      {showBulkImport && (
        <Modal title="Importar Professores via CSV" onClose={() => setShowBulkImport(false)}>
          <div className="space-y-4">
            {bulkResult ? (
              <>
                <BulkSummary result={bulkResult} createdLabel="Criados" />
                <div className="flex justify-end pt-2">
                  <button onClick={() => setShowBulkImport(false)} className="btn-primary">Concluir</button>
                </div>
              </>
            ) : !bulkPreview ? (
              <>
                <p className="text-sm text-prova-ink-500">
                  Envie um arquivo CSV com as colunas <strong>nome</strong>, <strong>email</strong>,{' '}
                  <strong>materias</strong> (opcional) e <strong>turmas</strong> (opcional). Use <strong>;</strong> para
                  separar várias matérias ou turmas. Cada professor recebe um convite por e-mail para definir a senha.
                </p>
                <pre className="text-xs rounded-lg bg-prova-surface-muted p-3 overflow-x-auto">{'nome,email,materias,turmas\nAna Souza,ana@escola.com,Matemática;Física,1 Ano EM'}</pre>
                <div className="border-2 border-dashed border-prova-line rounded-xl p-8 text-center hover:border-prova-primary transition-colors">
                  <input type="file" accept=".csv" onChange={e => setBulkFile(e.target.files?.[0] || null)} className="hidden" id="csv-upload-prof" />
                  <label htmlFor="csv-upload-prof" className="cursor-pointer flex flex-col items-center gap-2">
                    <svg className="w-10 h-10 text-prova-ink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                    <span className="text-sm font-medium text-prova-ink-700">{bulkFile ? bulkFile.name : 'Clique para selecionar o arquivo CSV'}</span>
                  </label>
                </div>
                <div className="flex justify-end pt-2">
                  <button onClick={handleBulkPreview} disabled={!bulkFile || bulkLoading} className="btn-primary disabled:opacity-40">
                    {bulkLoading ? 'Verificando...' : 'Verificar arquivo'}
                  </button>
                </div>
              </>
            ) : (
              <>
                <BulkSummary result={bulkPreview} createdLabel="Serão criados" />
                <div className="flex justify-end gap-3 pt-2">
                  <button onClick={() => { setBulkPreview(null); setBulkFile(null) }} className="btn-secondary">Voltar</button>
                  <button onClick={handleBulkConfirm} disabled={bulkPreview.created === 0 || bulkImporting} className="btn-primary disabled:opacity-40">
                    {bulkImporting ? 'Importando...' : `Importar ${bulkPreview.created} professor${bulkPreview.created !== 1 ? 'es' : ''}`}
                  </button>
                </div>
              </>
            )}
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmDialog
          open={true}
          message={`Excluir permanentemente o professor "${confirmDelete.name}"? O registro será ocultado de todas as listagens e o login será bloqueado. Esta ação não pode ser desfeita.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  )
}
