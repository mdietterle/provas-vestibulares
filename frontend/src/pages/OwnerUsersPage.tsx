import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { ownerApi } from '../api'
import type { OwnerUser } from '../api'
import ConfirmDialog from '../components/ConfirmDialog'

const ROLE_LABEL: Record<string, string> = {
  admin: 'Administrador',
  professor: 'Professor',
  student: 'Aluno',
}

export default function OwnerUsersPage() {
  const [users, setUsers] = useState<OwnerUser[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<OwnerUser | null>(null)
  const [resetTarget, setResetTarget] = useState<OwnerUser | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [busyId, setBusyId] = useState<number | null>(null)

  useEffect(() => {
    load()
  }, [])

  function load() {
    setLoading(true)
    ownerApi.users().then(({ data }) => setUsers(data)).finally(() => setLoading(false))
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return users.filter(u => {
      if (roleFilter && u.role !== roleFilter) return false
      if (!q) return true
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.institution_name.toLowerCase().includes(q)
    })
  }, [users, search, roleFilter])

  const handleToggleActive = async (u: OwnerUser) => {
    setBusyId(u.id)
    try {
      await ownerApi.toggleUserActive(u.id)
      setUsers(prev => prev.map(x => x.id === u.id ? { ...x, is_active: !u.is_active } : x))
      toast.success(!u.is_active ? 'Usuário reativado.' : 'Usuário inativado — não conseguirá mais logar.')
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Não foi possível alterar o status.')
    } finally {
      setBusyId(null)
    }
  }

  const handleChangeRole = async (u: OwnerUser, role: string) => {
    if (role === u.role) return
    setBusyId(u.id)
    try {
      await ownerApi.changeUserRole(u.id, role)
      setUsers(prev => prev.map(x => x.id === u.id ? { ...x, role } : x))
      toast.success('Papel do usuário atualizado.')
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Não foi possível alterar o papel.')
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await ownerApi.deleteUser(deleteTarget.id)
      setUsers(prev => prev.filter(u => u.id !== deleteTarget.id))
      toast.success('Usuário excluído.')
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Não foi possível excluir o usuário.')
    } finally {
      setDeleteTarget(null)
    }
  }

  const handleResetPassword = async () => {
    if (!resetTarget) return
    if (newPassword.length < 6) {
      toast.error('A senha deve ter no mínimo 6 caracteres.')
      return
    }
    setBusyId(resetTarget.id)
    try {
      await ownerApi.resetPassword(resetTarget.id, newPassword)
      toast.success(`Senha de ${resetTarget.name} redefinida com sucesso.`)
      setResetTarget(null)
      setNewPassword('')
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Não foi possível redefinir a senha.')
    } finally {
      setBusyId(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[prova-surface-soft] dark:bg-[prova-ink-500] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-prova-ink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[prova-surface-soft] dark:bg-[prova-ink-500]">
      <div className="bg-white dark:bg-[prova-surface-muted] border-b border-[prova-line] dark:border-[prova-ink-700] px-6 py-4 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-[prova-ink-900] dark:text-[prova-ink-500]">Gestão de Usuários</h1>
          <p className="text-sm text-[prova-ink-500] dark:text-prova-ink-300">Todos os usuários de todas as escolas da plataforma</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nome, e-mail ou escola..."
            className="w-64 text-sm border border-[prova-ink-500] dark:border-[prova-ink-700] rounded-lg px-3 py-2 bg-white dark:bg-[prova-ink-500] text-[prova-ink-900] dark:text-[prova-line] focus:outline-none focus:border-prova-ink-500"
          />
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
            className="text-sm border border-[prova-ink-500] dark:border-[prova-ink-700] rounded-lg px-3 py-2 bg-white dark:bg-[prova-ink-500] text-[prova-ink-900] dark:text-[prova-line] focus:outline-none focus:border-prova-ink-500"
          >
            <option value="">Todos os papéis</option>
            <option value="admin">Administrador</option>
            <option value="professor">Professor</option>
            <option value="student">Aluno</option>
          </select>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="bg-white dark:bg-[prova-surface-muted] rounded-2xl border border-[prova-line] dark:border-[prova-ink-700] shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[prova-line] dark:border-[prova-ink-700] bg-[prova-surface-soft] dark:bg-[prova-ink-500]">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 uppercase tracking-wide">Usuário</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 uppercase tracking-wide">Escola</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 uppercase tracking-wide">Papel</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 uppercase tracking-wide">Situação</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 uppercase tracking-wide">Criado em</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 uppercase tracking-wide">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[prova-line] dark:divide-[prova-ink-700]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-[prova-ink-500] dark:text-prova-ink-300 text-sm">
                      {users.length === 0 ? 'Nenhum usuário cadastrado ainda' : 'Nenhum usuário encontrado com esse filtro'}
                    </td>
                  </tr>
                ) : filtered.map(u => (
                  <tr key={u.id} className="hover:bg-[prova-surface-soft] dark:hover:bg-[prova-ink-500] transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-[prova-ink-900] dark:text-[prova-ink-500]">{u.name}</div>
                      <div className="text-xs text-[prova-ink-500] dark:text-prova-ink-300">{u.email}</div>
                    </td>
                    <td className="px-4 py-3.5 text-[prova-ink-700] dark:text-prova-ink-300">{u.institution_name}</td>
                    <td className="px-4 py-3.5 text-center">
                      <select
                        value={u.role}
                        disabled={busyId === u.id}
                        onChange={e => handleChangeRole(u, e.target.value)}
                        className="text-xs font-semibold border border-[prova-ink-500] dark:border-[prova-ink-700] rounded-lg px-2 py-1 bg-white dark:bg-[prova-ink-500] text-[prova-ink-900] dark:text-[prova-line] focus:outline-none focus:border-prova-ink-500 disabled:opacity-50"
                      >
                        <option value="admin">{ROLE_LABEL.admin}</option>
                        <option value="professor">{ROLE_LABEL.professor}</option>
                        <option value="student">{ROLE_LABEL.student}</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      {u.is_active ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-prova-success-50 text-prova-success-700 dark:bg-prova-success-900/30 dark:text-prova-success-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-prova-success-500" />Ativo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-prova-danger-soft text-prova-danger dark:bg-red-900/30 dark:text-prova-danger-soft">
                          <span className="w-1.5 h-1.5 rounded-full bg-prova-danger-soft" />Inativo
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[prova-ink-500] dark:text-prova-ink-300">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString('pt-BR') : '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleToggleActive(u)}
                          disabled={busyId === u.id}
                          className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors disabled:opacity-50 ${
                            u.is_active
                              ? 'border-prova-surface-soft dark:border-prova-ink-700/50 text-prova-ink-700 dark:text-prova-ink-400 hover:bg-prova-surface-soft dark:hover:bg-prova-surface-muted/20'
                              : 'border-prova-success-200 dark:border-prova-success-800/50 text-prova-success-700 dark:text-prova-success-400 hover:bg-prova-success-50 dark:hover:bg-prova-success-900/20'
                          }`}
                        >
                          {u.is_active ? 'Inativar' : 'Reativar'}
                        </button>
                        <button
                          onClick={() => { setResetTarget(u); setNewPassword('') }}
                          disabled={busyId === u.id}
                          className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-amber-200 dark:border-amber-800/50 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors disabled:opacity-50"
                        >
                          Redefinir senha
                        </button>
                        <button
                          onClick={() => setDeleteTarget(u)}
                          className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-800/50 text-prova-danger dark:text-prova-danger-soft hover:bg-prova-danger-soft dark:hover:bg-red-900/20 transition-colors"
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="text-xs text-[prova-ink-500] dark:text-[prova-ink-500]">{filtered.length} de {users.length} usuário(s)</p>
      </div>

      {deleteTarget && (
        <ConfirmDialog
          open={true}
          message={`Tem certeza que deseja excluir "${deleteTarget.name}" (${deleteTarget.email})? Essa ação bloqueia o login e remove o usuário de todas as listagens da escola "${deleteTarget.institution_name}".`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-[prova-surface-muted] rounded-2xl border border-[prova-line] dark:border-[prova-ink-700] shadow-xl p-6 w-full max-w-md mx-4">
            <h2 className="text-lg font-bold text-[prova-ink-900] dark:text-[prova-ink-500] mb-1">Redefinir senha</h2>
            <p className="text-sm text-[prova-ink-500] dark:text-prova-ink-300 mb-4">
              Definir nova senha para <strong>{resetTarget.name}</strong> ({resetTarget.email}). O usuário poderá logar imediatamente com a nova senha.
            </p>
            <label className="block text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 mb-1">Nova senha</label>
            <input
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              autoFocus
              className="w-full text-sm border border-[prova-ink-500] dark:border-[prova-ink-700] rounded-lg px-3 py-2 bg-white dark:bg-[prova-ink-500] text-[prova-ink-900] dark:text-[prova-line] focus:outline-none focus:border-prova-ink-500 mb-4"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => { setResetTarget(null); setNewPassword('') }}
                disabled={busyId === resetTarget.id}
                className="text-xs font-semibold px-4 py-2 rounded-lg border border-[prova-ink-500] dark:border-[prova-ink-700] text-[prova-ink-500] dark:text-prova-ink-300 hover:bg-[prova-surface-soft] dark:hover:bg-[prova-ink-500] transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleResetPassword}
                disabled={busyId === resetTarget.id || !newPassword}
                className="text-xs font-semibold px-4 py-2 rounded-lg bg-amber-600 text-white hover:bg-amber-700 transition-colors disabled:opacity-50"
              >
                {busyId === resetTarget.id ? 'Redefinindo...' : 'Redefinir senha'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
