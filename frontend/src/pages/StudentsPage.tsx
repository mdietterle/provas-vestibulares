import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { classesApi, invitationsApi, usersApi } from '../api'
import { useAuth } from '../contexts/AuthContext'
import type { Class, User } from '../types'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { SkeletonTable } from '../components/Skeleton'
import { exportStudents } from '../utils/pdf'
import Pagination from '../components/Pagination'

// ── Avatar ────────────────────────────────────────────────────────────────────

function Avatar({ name }: { name: string }) {
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('')
  const colors = [
    ['prova-bright', 'var(--color-primary)'],
    ['prova-gold', 'var(--color-primary)'],
    ['prova-orange-dark', 'var(--color-danger)'],
    ['prova-red-dark', 'var(--color-danger)'],
    ['prova-blue', 'var(--color-teal-600)'],
  ]
  const [from, to] = colors[name.charCodeAt(0) % colors.length]
  return (
    <div
      className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-semibold shrink-0 select-none"
      style={{ background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)` }}
    >
      {initials}
    </div>
  )
}

// ── Status badge ──────────────────────────────────────────────────────────────

function StatusBadge({ active, invitationStatus }: { active: boolean; invitationStatus?: string | null }) {
  if (invitationStatus === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-prova-surface-muted text-prova-ink-900 dark:bg-prova-surface-muted dark:text-prova-ink-400">
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
        Aguardando convite
      </span>
    )
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
        active
          ? 'bg-prova-teal-soft text-prova-teal-600 dark:bg-prova-teal-600/20 dark:text-prova-teal-600'
          : 'bg-prova-surface-muted text-prova-ink-500 dark:bg-prova-surface-muted dark:text-prova-ink-400'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-prova-teal-600' : 'bg-prova-ink-400 dark:bg-prova-ink-400'}`} />
      {active ? 'Ativo' : 'Inativo'}
    </span>
  )
}

// ── Invitation badge ──────────────────────────────────────────────────────────

function InvitationBadge({ status }: { status: 'pending' | 'accepted' | null | undefined }) {
  if (status === 'accepted') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-prova-teal-soft text-prova-teal-600 dark:bg-prova-teal-600/20 dark:text-prova-teal-600">
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
        Aceito
      </span>
    )
  }
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-prova-surface-muted text-prova-ink-900 dark:bg-prova-surface-muted dark:text-prova-ink-400">
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        Pendente
      </span>
    )
  }
  return <span className="text-xs text-prova-ink-400 dark:text-prova-ink-400">—</span>
}

// ── Icon button ───────────────────────────────────────────────────────────────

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
          : 'text-prova-ink-700 dark:text-prova-ink-400 hover:bg-prova-surface-muted dark:hover:bg-prova-surface-muted'
      }`}
    >
      {children}
    </button>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function StudentsPage() {
  const { user } = useAuth()
  const [students, setStudents] = useState<User[]>([])
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all')
  const [filterClass, setFilterClass] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)

  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<User | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<User | null>(null)
  const [togglingId, setTogglingId] = useState<number | null>(null)
  const [resendingId, setResendingId] = useState<number | null>(null)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [setPasswordNow, setSetPasswordNow] = useState(false)
  const [classIds, setClassIds] = useState<number[]>([])
  const [classes, setClasses] = useState<Class[]>([])
  const [saving, setSaving] = useState(false)

  // Bulk import
  const [showBulkImport, setShowBulkImport] = useState(false)
  const [bulkPreview, setBulkPreview] = useState<{valid: any[], errors: any[], total: number} | null>(null)
  const [bulkFile, setBulkFile] = useState<File | null>(null)
  const [bulkLoading, setBulkLoading] = useState(false)
  const [bulkImporting, setBulkImporting] = useState(false)

  const load = () => usersApi.list('student').then(r => setStudents(r.data))
  useEffect(() => {
    load().finally(() => setLoading(false))
    classesApi.list().then(r => setClasses(r.data))
  }, [])

  useEffect(() => { setPage(1) }, [search, filterStatus, filterClass])

  // ── Filtering ─────────────────────────────────────────────────────────────

  const filtered = students.filter(s => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'active' && s.is_active) ||
      (filterStatus === 'inactive' && !s.is_active)
    const matchesClass =
      filterClass === 'all' ||
      (s.class_names?.some(cn => cn === filterClass) ?? false)
    return matchesSearch && matchesStatus && matchesClass
  })

  // ── CRUD ──────────────────────────────────────────────────────────────────

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', email: '', password: '' })
    setSetPasswordNow(false)
    setClassIds([])
    setShowModal(true)
  }

  const openEdit = (s: User) => {
    setEditing(s)
    setForm({ name: s.name, email: s.email, password: '' })
    setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        const data: Record<string, string> = { name: form.name, email: form.email }
        if (form.password) data.password = form.password
        await usersApi.update(editing.id, data)
        toast.success('Aluno atualizado')
      } else {
        // Com senha definida na hora: login liberado de imediato, sem e-mail.
        // Sem senha: aluno é criado sem senha e recebe convite por e-mail.
        const r = await usersApi.create({
          name: form.name,
          email: form.email,
          role: 'student',
          institution_id: user!.institution_id!,
          ...(setPasswordNow && form.password ? { password: form.password } : {}),
        })
        const viaConvite = !(setPasswordNow && form.password)
        if (classIds.length > 0) {
          const results = await Promise.allSettled(classIds.map(classId => classesApi.addStudent(classId, r.data.id)))
          const failed = results.filter(x => x.status === 'rejected').length
          const enrolled = classIds.length - failed
          toast.success(
            enrolled > 0
              ? `Aluno cadastrado e matriculado em ${enrolled} turma${enrolled > 1 ? 's' : ''}!${viaConvite ? ' Convite enviado por email.' : ''}`
              : `Aluno cadastrado!${viaConvite ? ' Convite enviado por email.' : ''}`
          )
        } else {
          toast.success(`Aluno cadastrado!${viaConvite ? ' Convite enviado por email.' : ''}`)
        }
      }
      setShowModal(false)
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro ao salvar')
    } finally {
      setSaving(false)
    }
  }

  const handleResendInvitation = async (s: User) => {
    setResendingId(s.id)
    try {
      await invitationsApi.resend(s.id)
      toast.success(`Convite reenviado para ${s.email}`)
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro ao reenviar convite')
    } finally {
      setResendingId(null)
    }
  }

  const handleToggleActive = async (s: User) => {
    setTogglingId(s.id)
    try {
      const r = await usersApi.toggleActive(s.id)
      setStudents(prev => prev.map(x => x.id === s.id ? r.data : x))
      toast.success(r.data.is_active ? 'Aluno ativado' : 'Aluno desativado')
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
      toast.success('Aluno excluído')
      setConfirmDelete(null)
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro ao excluir')
    }
  }

  const handleBulkPreview = async () => {
    if (!bulkFile) return
    setBulkLoading(true)
    try {
      const formData = new FormData()
      formData.append('file', bulkFile)
      formData.append('role', 'student')
      const r = await usersApi.bulkImportPreview(formData)
      setBulkPreview(r.data)
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro ao processar CSV')
    } finally {
      setBulkLoading(false)
    }
  }

  const handleBulkConfirm = async () => {
    if (!bulkPreview) return
    setBulkImporting(true)
    try {
      const r = await usersApi.bulkImportConfirm({ role: 'student', rows: bulkPreview.valid })
      toast.success(`${r.data.created} alunos importados com sucesso!`)
      setShowBulkImport(false)
      setBulkPreview(null)
      setBulkFile(null)
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Erro ao importar')
    } finally {
      setBulkImporting(false)
    }
  }

  const activeCount = students.filter(s => s.is_active && s.invitation_accepted_at).length
  const allClassNames = Array.from(new Set(students.flatMap(s => s.class_names ?? []))).sort()
  const pendingInviteCount = students.filter(s => s.invitation_status === 'pending').length
  const inactiveCount = students.filter(s => !s.is_active).length

  const PAGE_SIZE = 20
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">

      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-prova-ink-900">Alunos</h1>
          <p className="text-sm text-prova-ink-500 mt-0.5">Gerencie os alunos cadastrados na instituição</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => {
              const label = filterStatus === 'all' ? 'Todos' : filterStatus === 'active' ? 'Ativos' : 'Inativos'
              exportStudents(filtered, label)
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border border-prova-line bg-prova-surface text-prova-primary hover:bg-prova-surface-muted transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            Exportar PDF
          </button>
          <button
            onClick={() => { setShowBulkImport(true); setBulkPreview(null); setBulkFile(null) }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border border-prova-line bg-prova-surface text-prova-primary hover:bg-prova-surface-muted transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Importar CSV
          </button>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, var(--color-prova-navy-900) 0%, var(--color-prova-navy-700) 100%)' }}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
            Novo Aluno
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total de Alunos', value: students.length, cls: 'bg-prova-primary-soft text-prova-primary dark:bg-prova-surface-muted dark:text-prova-ink-400' },
          { label: 'Ativos', value: activeCount, cls: 'bg-prova-teal-soft text-prova-teal-600 dark:bg-prova-teal-600/20 dark:text-prova-teal-600' },
          { label: 'Convite pendente', value: pendingInviteCount, cls: 'bg-prova-surface-muted text-prova-ink-900 dark:bg-prova-surface-muted dark:text-prova-ink-400' },
          { label: 'Inativos', value: inactiveCount, cls: 'bg-prova-surface-muted text-prova-ink-500 dark:bg-prova-surface-muted dark:text-prova-ink-400' },
        ].map(stat => (
          <div key={stat.label} className="bg-prova-surface rounded-xl border border-prova-line shadow-prova-card px-5 py-4 flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-display text-lg font-bold ${stat.cls}`}>
              {stat.value}
            </div>
            <p className="text-sm font-medium text-prova-ink-700">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Search + filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-prova-ink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Buscar por nome ou email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-prova-line rounded-lg bg-prova-surface text-prova-ink-900 placeholder-prova-ink-500 focus:outline-none focus:ring-2 focus:ring-prova-primary focus:border-transparent"
          />
        </div>

        <div className="flex gap-2">
          {(['all', 'active', 'inactive'] as const).map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                filterStatus === s
                  ? 'bg-prova-primary text-prova-bg'
                  : 'bg-prova-surface-muted dark:bg-prova-surface-muted text-prova-ink-700 dark:text-prova-ink-400'
              }`}
            >
              {s === 'all' ? 'Todos' : s === 'active' ? 'Ativos' : 'Inativos'}
            </button>
          ))}
        </div>

        {allClassNames.length > 0 && (
          <select
            value={filterClass}
            onChange={e => setFilterClass(e.target.value)}
            className="px-3 py-2 rounded-lg text-xs font-semibold border border-prova-line bg-prova-surface text-prova-ink-700 focus:outline-none focus:ring-2 focus:ring-prova-primary"
          >
            <option value="all">Todas as turmas</option>
            {allClassNames.map(cn => (
              <option key={cn} value={cn}>{cn}</option>
            ))}
          </select>
        )}

        <span className="text-xs text-prova-ink-500 ml-auto">
          {filtered.length} de {students.length} alunos
        </span>
      </div>

      {/* Table */}
      {loading ? <SkeletonTable rows={5} /> : null}
      <div className={`bg-prova-surface rounded-xl border border-prova-line shadow-prova-card overflow-x-auto ${loading ? 'hidden' : ''}`}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-prova-line bg-prova-surface-muted dark:bg-prova-surface-muted">
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-prova-ink-700 uppercase tracking-wide">Aluno</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-prova-ink-700 uppercase tracking-wide">Email</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-prova-ink-700 uppercase tracking-wide">Turma</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-prova-ink-700 uppercase tracking-wide">Status</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-prova-ink-700 uppercase tracking-wide">Convite</th>
              <th className="px-6 py-3.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-prova-line">
            {paginated.map(s => (
              <tr
                key={s.id}
                className="transition-colors bg-prova-surface dark:bg-prova-surface-muted hover:bg-prova-surface-muted dark:hover:bg-prova-surface-muted"
              >
                {/* Aluno */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={s.name} />
                    <div>
                      <p className="font-semibold text-prova-ink-900">{s.name}</p>
                      <p className="text-xs text-prova-ink-500">Aluno</p>
                    </div>
                  </div>
                </td>

                {/* Email */}
                <td className="px-6 py-4 text-prova-ink-700">{s.email}</td>

                {/* Turma */}
                <td className="px-6 py-4">
                  {s.class_names && s.class_names.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {s.class_names.map(cn => (
                        <span key={cn} className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-prova-surface-muted dark:bg-prova-surface-muted text-prova-teal-600 dark:text-prova-ink-400 border border-prova-line dark:border-prova-line">
                          {cn}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-prova-ink-400 dark:text-prova-ink-400">—</span>
                  )}
                </td>

                {/* Status — clicável para toggle (desabilitado enquanto convite pendente) */}
                <td className="px-6 py-4">
                  <button
                    onClick={() => s.invitation_status !== 'pending' && handleToggleActive(s)}
                    disabled={togglingId === s.id || s.invitation_status === 'pending'}
                    title={s.invitation_status === 'pending' ? 'Aluno ainda não aceitou o convite' : s.is_active ? 'Clique para desativar' : 'Clique para ativar'}
                    className="transition-opacity hover:opacity-70 disabled:opacity-40 disabled:cursor-default"
                  >
                    <StatusBadge active={s.is_active} invitationStatus={s.invitation_status} />
                  </button>
                </td>

                {/* Convite */}
                <td className="px-6 py-4">
                  <InvitationBadge status={s.invitation_status} />
                </td>

                {/* Actions */}
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-1">
                    {s.invitation_status === 'pending' && (
                      <IconBtn
                        onClick={() => handleResendInvitation(s)}
                        title="Reenviar convite por email"
                      >
                        {resendingId === s.id
                          ? <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
                          : <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                        }
                      </IconBtn>
                    )}
                    <IconBtn onClick={() => openEdit(s)} title="Editar aluno">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </IconBtn>
                    <IconBtn onClick={() => setConfirmDelete(s)} title="Excluir aluno" danger>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </IconBtn>
                  </div>
                </td>
              </tr>
            ))}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-prova-surface-muted flex items-center justify-center">
                      <svg className="w-6 h-6 text-prova-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <p className="text-sm font-medium text-prova-ink-700">
                      {search || filterStatus !== 'all' ? 'Nenhum aluno encontrado' : 'Nenhum aluno cadastrado'}
                    </p>
                    {!search && filterStatus === 'all' && (
                      <button onClick={openCreate} className="text-sm font-semibold text-prova-amber-600 dark:text-prova-ink-400 hover:underline">
                        Cadastrar primeiro aluno →
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <Pagination page={page} totalPages={Math.ceil(filtered.length / PAGE_SIZE)} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />

        {/* Table footer */}
        {filtered.length > 0 && (
          <div className="px-6 py-3 border-t border-prova-line dark:border-prova-line flex items-center justify-between bg-prova-surface-muted dark:bg-prova-surface-muted">
            <p className="text-xs text-prova-ink-500">
              Mostrando <span className="font-semibold text-prova-ink-900">{filtered.length ?? 0}</span> de{' '}
              <span className="font-semibold text-prova-ink-900">{students.length ?? 0}</span> alunos
            </p>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-prova-teal-600" />
                <span className="text-xs text-prova-ink-500">{activeCount} ativos</span>
              </div>
              <span className="text-prova-ink-500">·</span>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-prova-ink-400" />
                <span className="text-xs text-prova-ink-500">{inactiveCount} inativos</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* AI Insights */}
      <div className="rounded-xl p-4 flex items-start gap-3 border bg-prova-surface-muted dark:bg-prova-surface-muted border-prova-line dark:border-prova-line">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg,var(--color-teal-600),var(--color-amber-600))', color: '#fff' }}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-semibold text-prova-teal-600 dark:text-prova-ink-400">Insights da IA</p>
          <p className="text-xs text-prova-ink-700 dark:text-prova-ink-400 mt-0.5">
            {students.length === 0
              ? 'Comece cadastrando alunos para sua instituição.'
              : <>
                  <strong>{activeCount}</strong> de <strong>{students.length}</strong> alunos estão ativos
                  {' '}({Math.round(activeCount / students.length * 100)}% de engajamento).
                  {inactiveCount > 0 && <> Considere reativar os <strong>{inactiveCount}</strong> alunos inativos.</>}
                </>
            }
          </p>
        </div>
      </div>

      {/* ── Modals ── */}

      {showModal && (
        <Modal title={editing ? 'Editar Aluno' : 'Novo Aluno'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Nome completo</label>
              <input
                className="input"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Ex: Lucas Oliveira"
                required
              />
            </div>
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                className="input"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="aluno@escola.com.br"
                required
              />
            </div>
            {editing ? (
              <p className="text-xs text-prova-ink-500 dark:text-prova-ink-400 bg-prova-surface-muted dark:bg-prova-surface-muted border border-prova-line dark:border-prova-line rounded-lg px-3 py-2">
                Para redefinir a senha deste aluno, use <Link to="/painel/user-access" className="font-semibold text-prova-amber-600 dark:text-prova-ink-400 hover:underline">Controle de Acesso</Link>.
              </p>
            ) : (
              <>
                <label className="flex items-center gap-2 text-xs font-medium text-prova-ink-700 dark:text-prova-ink-400">
                  <input
                    type="checkbox"
                    className="accent-prova-teal-600"
                    checked={setPasswordNow}
                    onChange={e => setSetPasswordNow(e.target.checked)}
                  />
                  Definir a senha agora (sem enviar e-mail)
                </label>

                {setPasswordNow ? (
                  <div>
                    <label className="label">Senha</label>
                    <input
                      type="password"
                      className="input"
                      value={form.password}
                      onChange={e => setForm({ ...form, password: e.target.value })}
                      placeholder="Mínimo 6 caracteres"
                      minLength={6}
                      required={setPasswordNow}
                    />
                  </div>
                ) : (
                  <div className="flex items-start gap-3 p-3 rounded-lg border border-prova-line dark:border-prova-line bg-prova-surface-muted dark:bg-prova-surface-muted">
                    <svg className="w-5 h-5 text-prova-amber-600 dark:text-prova-ink-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <p className="text-xs text-prova-ink-700 leading-relaxed">
                      O aluno receberá um <strong>e-mail de convite</strong> com um link para definir sua própria senha.
                      O acesso ao plano só é contabilizado após o aceite do convite.
                    </p>
                  </div>
                )}
                {classes.length > 0 && (
                  <div>
                    <label className="label">Matricular em <span className="text-prova-ink-500 font-normal">(opcional — dá pra fazer depois também)</span></label>
                    <div className="flex flex-wrap gap-2">
                      {classes.map(c => {
                        const checked = classIds.includes(c.id)
                        return (
                          <label
                            key={c.id}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                              checked
                                ? 'bg-prova-surface-muted dark:bg-prova-surface-muted border-prova-line dark:border-prova-line text-prova-teal-600 dark:text-prova-ink-400'
                                : 'bg-prova-surface dark:bg-prova-surface-muted border border-prova-line dark:border-prova-line text-prova-ink-500 dark:text-prova-ink-400 hover:bg-prova-surface-muted dark:hover:bg-prova-surface-muted'
                            }`}
                          >
                            <input
                              type="checkbox"
                              className="accent-prova-teal-600"
                              checked={checked}
                              onChange={() => setClassIds(ids => checked ? ids.filter(id => id !== c.id) : [...ids, c.id])}
                            />
                            {c.name} ({c.year})
                          </label>
                        )
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-prova-ink-700 bg-prova-surface-muted hover:bg-prova-surface-muted"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-prova-bg disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg,var(--color-teal-600),var(--color-amber-600))' }}
              >
                {saving ? 'Salvando...' : editing ? 'Salvar' : setPasswordNow ? 'Cadastrar' : 'Cadastrar e enviar convite'}
              </button>
            </div>
          </form>
        </Modal>
      )}


      {/* Bulk Import Modal */}
      {showBulkImport && (
        <Modal title="Importar Alunos via CSV" onClose={() => setShowBulkImport(false)}>
          <div className="space-y-4">
            {!bulkPreview ? (
              <>
                <p className="text-sm text-prova-ink-500">
                  Envie um arquivo CSV com as colunas: <strong>nome</strong>, <strong>email</strong>, <strong>turma</strong> (opcional).
                </p>
                <div className="border-2 border-dashed border-prova-line rounded-xl p-8 text-center hover:border-prova-primary transition-colors">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={e => setBulkFile(e.target.files?.[0] || null)}
                    className="hidden"
                    id="csv-upload"
                  />
                  <label htmlFor="csv-upload" className="cursor-pointer flex flex-col items-center gap-2">
                    <svg className="w-10 h-10 text-prova-ink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <span className="text-sm font-medium text-prova-ink-700">
                      {bulkFile ? bulkFile.name : 'Clique para selecionar o arquivo CSV'}
                    </span>
                  </label>
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleBulkPreview}
                    disabled={!bulkFile || bulkLoading}
                    className="px-4 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-40"
                    style={{ background: 'linear-gradient(135deg,var(--color-teal-600),var(--color-amber-600))' }}
                  >
                    {bulkLoading ? 'Processando...' : 'Visualizar'}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-prova-teal-soft dark:bg-prova-teal-600/20 rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-prova-teal-600 dark:text-prova-teal-600">{bulkPreview.valid.length}</p>
                    <p className="text-xs text-prova-teal-600 dark:text-prova-teal-600">Válidos</p>
                  </div>
                  <div className="bg-prova-danger/10 dark:bg-prova-danger/20 rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-prova-danger dark:text-prova-danger">{bulkPreview.errors.length}</p>
                    <p className="text-xs text-prova-danger dark:text-prova-danger">Erros</p>
                  </div>
                  <div className="bg-prova-surface-muted dark:bg-prova-surface-muted rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-prova-ink-700 dark:text-prova-ink-400">{bulkPreview.total}</p>
                    <p className="text-xs text-prova-ink-500 dark:text-prova-ink-400">Total</p>
                  </div>
                </div>

                {bulkPreview.errors.length > 0 && (
                  <div className="max-h-32 overflow-y-auto rounded-lg border border-prova-danger/20 bg-prova-danger/10 dark:bg-prova-danger/20 p-3">
                    <p className="text-xs font-semibold text-prova-danger mb-1">Linhas com erro:</p>
                    {bulkPreview.errors.slice(0, 5).map((err, i) => (
                      <p key={i} className="text-xs text-prova-danger">Linha {err.row}: {err.errors.join(', ')}</p>
                    ))}
                    {bulkPreview.errors.length > 5 && (
                      <p className="text-xs text-prova-danger mt-1">...e mais {bulkPreview.errors.length - 5} erros</p>
                    )}
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    onClick={() => { setBulkPreview(null); setBulkFile(null) }}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-prova-ink-700 bg-prova-surface-muted hover:bg-prova-surface-muted"
                  >
                    Voltar
                  </button>
                  <button
                    onClick={handleBulkConfirm}
                    disabled={bulkPreview.valid.length === 0 || bulkImporting}
                    className="px-4 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-40"
                    style={{ background: 'linear-gradient(135deg,var(--color-teal-600),var(--color-amber-600))' }}
                  >
                    {bulkImporting ? 'Importando...' : `Importar ${bulkPreview.valid.length} alunos`}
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
          message={`Excluir permanentemente o aluno "${confirmDelete.name}"? O registro será ocultado de todas as listagens e o login será bloqueado. Esta ação não pode ser desfeita.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  )
}
