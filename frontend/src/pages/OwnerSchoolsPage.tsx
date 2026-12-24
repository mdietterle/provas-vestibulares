import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { ownerApi } from '../api'
import type { OwnerInstitution } from '../api'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'

export default function OwnerSchoolsPage() {
  const [institutions, setInstitutions] = useState<OwnerInstitution[]>([])
  const [loading, setLoading] = useState(true)

  const [showCreateSchool, setShowCreateSchool] = useState(false)
  const [creatingSchool, setCreatingSchool] = useState(false)
  const [schoolForm, setSchoolForm] = useState({ name: '', cnpj: '', admin_name: '', admin_email: '', admin_password: '' })
  const [deleteTarget, setDeleteTarget] = useState<OwnerInstitution | null>(null)
  const [togglingActiveId, setTogglingActiveId] = useState<number | null>(null)

  useEffect(() => {
    load()
  }, [])

  function load() {
    setLoading(true)
    ownerApi.institutions().then(({ data }) => setInstitutions(data)).finally(() => setLoading(false))
  }

  const handleCreateSchool = async () => {
    if (!schoolForm.name.trim() || !schoolForm.admin_name.trim() || !schoolForm.admin_email.trim() || schoolForm.admin_password.length < 6) {
      toast.error('Preencha o nome da escola, os dados do administrador e uma senha com pelo menos 6 caracteres.')
      return
    }
    setCreatingSchool(true)
    try {
      await ownerApi.createSchool({
        name: schoolForm.name.trim(),
        cnpj: schoolForm.cnpj.trim() || undefined,
        admin_name: schoolForm.admin_name.trim(),
        admin_email: schoolForm.admin_email.trim(),
        admin_password: schoolForm.admin_password,
      })
      toast.success('Escola cadastrada com sucesso!')
      setShowCreateSchool(false)
      setSchoolForm({ name: '', cnpj: '', admin_name: '', admin_email: '', admin_password: '' })
      load()
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Não foi possível cadastrar a escola.')
    } finally {
      setCreatingSchool(false)
    }
  }

  const handleToggleActive = async (inst: OwnerInstitution) => {
    setTogglingActiveId(inst.id)
    try {
      await ownerApi.setSchoolActive(inst.id, !inst.is_active)
      setInstitutions(prev => prev.map(i => i.id === inst.id ? { ...i, is_active: !inst.is_active } : i))
      toast.success(!inst.is_active ? 'Escola reativada.' : 'Escola inativada — usuários dela não conseguirão mais logar.')
    } catch {
      toast.error('Não foi possível alterar o status da escola.')
    } finally {
      setTogglingActiveId(null)
    }
  }

  const handleDeleteSchool = async () => {
    if (!deleteTarget) return
    try {
      await ownerApi.deleteSchool(deleteTarget.id)
      setInstitutions(prev => prev.filter(i => i.id !== deleteTarget.id))
      toast.success('Escola excluída.')
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Não foi possível excluir a escola.')
    } finally {
      setDeleteTarget(null)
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
      <div className="bg-white dark:bg-[prova-surface-muted] border-b border-[prova-line] dark:border-[prova-ink-700] px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[prova-ink-900] dark:text-[prova-ink-500]">Gestão de Escolas</h1>
          <p className="text-sm text-[prova-ink-500] dark:text-prova-ink-300">Cadastre, inative ou exclua instituições da plataforma</p>
        </div>
        <button
          onClick={() => setShowCreateSchool(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-prova-ink-500 text-white text-sm font-semibold hover:bg-[prova-ink-500] transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Nova Escola
        </button>
      </div>

      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="bg-white dark:bg-[prova-surface-muted] rounded-2xl border border-[prova-line] dark:border-[prova-ink-700] shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[prova-line] dark:border-[prova-ink-700] bg-[prova-surface-soft] dark:bg-[prova-ink-500]">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 uppercase tracking-wide">Instituição</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 uppercase tracking-wide">Situação</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 uppercase tracking-wide">Usuários</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 uppercase tracking-wide">Criada em</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 uppercase tracking-wide">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[prova-line] dark:divide-[prova-ink-700]">
                {institutions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-10 text-[prova-ink-500] dark:text-prova-ink-300 text-sm">
                      Nenhuma escola cadastrada ainda
                    </td>
                  </tr>
                ) : institutions.map(inst => (
                  <tr key={inst.id} className="hover:bg-[prova-surface-soft] dark:hover:bg-[prova-ink-500] transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-[prova-ink-900] dark:text-[prova-ink-500]">{inst.name}</div>
                      {inst.cnpj && <div className="text-xs text-[prova-ink-500] dark:text-prova-ink-300">{inst.cnpj}</div>}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      {inst.is_active ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-prova-success-50 text-prova-success-700 dark:bg-prova-success-900/30 dark:text-prova-success-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-prova-success-500" />Ativa
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-prova-danger-soft text-prova-danger dark:bg-red-900/30 dark:text-prova-danger-soft">
                          <span className="w-1.5 h-1.5 rounded-full bg-prova-danger-soft" />Inativa
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-center text-[prova-ink-700] dark:text-prova-ink-300">{inst.professors + inst.students}</td>
                    <td className="px-4 py-3.5 text-xs text-[prova-ink-500] dark:text-prova-ink-300">
                      {inst.created_at ? new Date(inst.created_at).toLocaleDateString('pt-BR') : '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleToggleActive(inst)}
                          disabled={togglingActiveId === inst.id}
                          className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors disabled:opacity-50 ${
                            inst.is_active
                              ? 'border-prova-surface-soft dark:border-prova-ink-700/50 text-prova-ink-700 dark:text-prova-ink-400 hover:bg-prova-surface-soft dark:hover:bg-prova-surface-muted/20'
                              : 'border-prova-success-200 dark:border-prova-success-800/50 text-prova-success-700 dark:text-prova-success-400 hover:bg-prova-success-50 dark:hover:bg-prova-success-900/20'
                          }`}
                        >
                          {inst.is_active ? 'Inativar' : 'Reativar'}
                        </button>
                        <button
                          onClick={() => setDeleteTarget(inst)}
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
      </div>

      {showCreateSchool && (
        <Modal title="Nova Escola" onClose={() => setShowCreateSchool(false)}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[prova-ink-700] dark:text-prova-ink-300 uppercase tracking-wide mb-1">Nome da escola *</label>
              <input
                type="text"
                value={schoolForm.name}
                onChange={e => setSchoolForm(f => ({ ...f, name: e.target.value }))}
                className="w-full text-sm border border-[prova-ink-500] dark:border-[prova-ink-700] rounded-lg px-3 py-2 bg-white dark:bg-[prova-ink-500] text-[prova-ink-900] dark:text-[prova-line] focus:outline-none focus:border-prova-ink-500"
                placeholder="Ex: Colégio Exemplo"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[prova-ink-700] dark:text-prova-ink-300 uppercase tracking-wide mb-1">CNPJ (opcional)</label>
              <input
                type="text"
                value={schoolForm.cnpj}
                onChange={e => setSchoolForm(f => ({ ...f, cnpj: e.target.value }))}
                className="w-full text-sm border border-[prova-ink-500] dark:border-[prova-ink-700] rounded-lg px-3 py-2 bg-white dark:bg-[prova-ink-500] text-[prova-ink-900] dark:text-[prova-line] focus:outline-none focus:border-prova-ink-500"
                placeholder="00.000.000/0001-00"
              />
            </div>
            <div className="pt-2 border-t border-[prova-line] dark:border-[prova-ink-700]">
              <p className="text-xs font-semibold text-[prova-ink-500] dark:text-prova-ink-300 uppercase tracking-wide mb-3">Administrador inicial</p>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[prova-ink-700] dark:text-prova-ink-300 mb-1">Nome *</label>
                  <input
                    type="text"
                    value={schoolForm.admin_name}
                    onChange={e => setSchoolForm(f => ({ ...f, admin_name: e.target.value }))}
                    className="w-full text-sm border border-[prova-ink-500] dark:border-[prova-ink-700] rounded-lg px-3 py-2 bg-white dark:bg-[prova-ink-500] text-[prova-ink-900] dark:text-[prova-line] focus:outline-none focus:border-prova-ink-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[prova-ink-700] dark:text-prova-ink-300 mb-1">E-mail *</label>
                  <input
                    type="email"
                    value={schoolForm.admin_email}
                    onChange={e => setSchoolForm(f => ({ ...f, admin_email: e.target.value }))}
                    className="w-full text-sm border border-[prova-ink-500] dark:border-[prova-ink-700] rounded-lg px-3 py-2 bg-white dark:bg-[prova-ink-500] text-[prova-ink-900] dark:text-[prova-line] focus:outline-none focus:border-prova-ink-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[prova-ink-700] dark:text-prova-ink-300 mb-1">Senha inicial *</label>
                  <input
                    type="password"
                    value={schoolForm.admin_password}
                    onChange={e => setSchoolForm(f => ({ ...f, admin_password: e.target.value }))}
                    className="w-full text-sm border border-[prova-ink-500] dark:border-[prova-ink-700] rounded-lg px-3 py-2 bg-white dark:bg-[prova-ink-500] text-[prova-ink-900] dark:text-[prova-line] focus:outline-none focus:border-prova-ink-500"
                    placeholder="Mínimo 6 caracteres"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowCreateSchool(false)}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-[prova-ink-700] dark:text-prova-ink-300 hover:bg-[prova-surface-soft] dark:hover:bg-[prova-ink-500] transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateSchool}
                disabled={creatingSchool}
                className="px-4 py-2 rounded-lg bg-prova-ink-500 text-white text-sm font-semibold hover:bg-[prova-ink-500] transition-colors disabled:opacity-50"
              >
                {creatingSchool ? 'Criando...' : 'Criar escola'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          open={true}
          message={`Tem certeza que deseja excluir "${deleteTarget.name}"? Só é possível excluir escolas sem nenhum usuário cadastrado — se ela tiver usuários, remova-os primeiro ou apenas inative a escola.`}
          onConfirm={handleDeleteSchool}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
