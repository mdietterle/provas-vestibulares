import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { simuladosApi, type SimuladoDashboard } from '../api/simulados'

import { EXAM_TYPE_LABEL, EXAM_TYPE_COLOR } from '../utils/exams'
import { formatDateLong, formatPercent, pluralize } from '../utils/format'

const STATUS_LABEL: Record<string, string> = {
  pending: 'Em andamento',
  correcting: 'Corrigindo',
  done: 'Concluído',
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-prova-surface dark:bg-prova-surface-muted rounded-xl border border-prova-line dark:border-prova-line p-5">
      <p className="text-xs text-prova-ink-500 dark:text-prova-ink-400 font-medium">{label}</p>
      <p className="text-2xl font-bold text-prova-ink-900 dark:text-prova-ink-500 mt-1">{value}</p>
      {sub && <p className="text-xs text-prova-ink-500 dark:text-prova-ink-400 mt-1">{sub}</p>}
    </div>
  )
}

function ScoreBar({ pct, color = 'prova-ink-500' }: { pct: number; color?: string }) {
  return (
    <div className="h-2 rounded-full bg-prova-line overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  )
}

function AreaTable({ byArea }: { byArea: Record<string, { total: number; correct: number; pct: number }> }) {
  const sorted = Object.entries(byArea).sort((a, b) => b[1].pct - a[1].pct)
  if (sorted.length === 0) {
    return <p className="text-sm text-prova-ink-500 dark:text-prova-ink-400 text-center py-6">Nenhum dado disponível ainda.</p>
  }
  return (
    <div className="space-y-3">
      {sorted.map(([area, data]) => {
        const color = data.pct >= 70 ? 'var(--color-prova-success)' : data.pct >= 50 ? 'var(--color-prova-amber-600)' : 'var(--color-prova-danger)'
        return (
          <div key={area}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-prova-ink-700 dark:text-prova-ink-300 truncate mr-2">{area}</span>
              <span className="text-xs font-bold shrink-0" style={{ color }}>
                {formatPercent(data.pct, 0)} ({data.correct}/{data.total})
              </span>
            </div>
            <ScoreBar pct={data.pct} color={color} />
          </div>
        )
      })}
    </div>
  )
}

export default function SimuladoDashboardPage() {
  const navigate = useNavigate()
  const [data, setData] = useState<SimuladoDashboard | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    simuladosApi.dashboard()
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <svg className="w-8 h-8 animate-spin text-prova-ink-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
        </svg>
      </div>
    )
  }

  if (!data) return null

  const noData = data.total_simulados === 0

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/painel/simulados')}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-prova-primary-soft transition-colors"
        >
          <svg className="w-4 h-4 text-prova-ink-700 dark:text-prova-ink-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 className="text-2xl font-bold text-prova-ink-900 dark:text-prova-ink-500">Meu Desempenho</h1>
          <p className="text-sm text-prova-ink-500 dark:text-prova-ink-400 mt-0.5">Análise completa dos seus simulados</p>
        </div>
        <div className="ml-auto">
          <button
            onClick={() => navigate('/painel/simulados')}
            className="px-4 py-2 rounded-xl text-sm font-bold text-white"
            style={{ background: 'var(--color-prova-primary)' }}
          >
            + Novo simulado
          </button>
        </div>
      </div>

      {noData ? (
        <div className="rounded-2xl border border-dashed border-prova-primary-soft p-16 text-center">
          <svg className="w-12 h-12 text-prova-primary-soft dark:text-prova-ink-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <p className="text-base font-semibold text-prova-ink-900 dark:text-prova-ink-500 mb-1">Nenhum dado ainda</p>
          <p className="text-sm text-prova-ink-500 dark:text-prova-ink-400">Realize seu primeiro simulado para ver seu desempenho aqui.</p>
          <button
            onClick={() => navigate('/painel/simulados')}
            className="mt-6 px-6 py-3 rounded-xl text-sm font-bold text-white"
            style={{ background: 'var(--color-prova-primary)' }}
          >
            Fazer meu primeiro simulado
          </button>
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              label="Total de simulados"
              value={data.total_simulados}
              sub={pluralize(data.completed_simulados, 'concluído', 'concluídos')}
            />
            <StatCard
              label="Média geral"
              value={data.average_score != null ? formatPercent(data.average_score) : '—'}
              sub="sobre simulados concluídos"
            />
            <StatCard
              label="Melhor nota"
              value={data.best_score != null ? formatPercent(data.best_score) : '—'}
            />
            <StatCard
              label="Esta semana"
              value={data.simulados_this_week}
              sub="simulados realizados"
            />
          </div>

          {/* By exam type */}
          {Object.keys(data.by_exam_type).length > 0 && (
            <div>
              <h2 className="text-base font-semibold text-prova-ink-900 dark:text-prova-ink-500 mb-4">Por tipo de vestibular</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Object.entries(data.by_exam_type).map(([type, stats]) => (
                  <div key={type} className="bg-prova-surface dark:bg-prova-surface-muted rounded-xl border border-prova-line dark:border-prova-line p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                        style={{ background: EXAM_TYPE_COLOR[type] || 'prova-ink-500' }}
                      >
                        {(EXAM_TYPE_LABEL[type] || type).substring(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-prova-ink-900 dark:text-prova-ink-500">{EXAM_TYPE_LABEL[type] || type}</p>
                        <p className="text-xs text-prova-ink-500 dark:text-prova-ink-400">{pluralize(stats.count, 'simulado', 'simulados')}</p>
                      </div>
                    </div>
                    {stats.avg_score != null ? (
                      <>
                        <p
                          className={`text-2xl font-bold mb-1 ${stats.avg_score >= 70 ? 'text-prova-success dark:text-prova-success-soft' : stats.avg_score >= 50 ? 'text-prova-ink-500 dark:text-prova-ink-400' : 'text-prova-danger dark:text-prova-danger-soft'}`}
                        >
                          {formatPercent(stats.avg_score)}
                        </p>
                        <ScoreBar
                          pct={stats.avg_score}
                          color={stats.avg_score >= 70 ? 'var(--color-prova-success)' : stats.avg_score >= 50 ? 'var(--color-prova-amber-600)' : 'var(--color-prova-danger)'}
                        />
                        <p className="text-xs text-prova-ink-500 dark:text-prova-ink-400 mt-1">média de acertos</p>
                      </>
                    ) : (
                      <p className="text-xs text-prova-ink-500 dark:text-prova-ink-400">Nenhum simulado concluído</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* By area */}
          {Object.keys(data.by_area).length > 0 && (
            <div>
              <h2 className="text-base font-semibold text-prova-ink-900 dark:text-prova-ink-500 mb-4">Desempenho por área</h2>
              <div className="bg-prova-surface dark:bg-prova-surface-muted rounded-xl border border-prova-line dark:border-prova-line p-6">
                <AreaTable byArea={data.by_area} />
              </div>
            </div>
          )}

          {/* Recent simulados */}
          {data.recent_simulados.length > 0 && (
            <div>
              <h2 className="text-base font-semibold text-prova-ink-900 dark:text-prova-ink-500 mb-4">Histórico recente</h2>
              <div className="bg-prova-surface dark:bg-prova-surface-muted rounded-xl border border-prova-line dark:border-prova-line overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-prova-line dark:border-prova-line">
                      <th className="text-left px-4 py-3 text-xs font-semibold text-prova-ink-500 dark:text-prova-ink-400 uppercase tracking-wide">Tipo</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-prova-ink-500 dark:text-prova-ink-400 uppercase tracking-wide">Data</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-prova-ink-500 dark:text-prova-ink-400 uppercase tracking-wide">Status</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-prova-ink-500 dark:text-prova-ink-400 uppercase tracking-wide">Nota</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-prova-line dark:divide-prova-line">
                    {data.recent_simulados.map(s => {
                      const scoreColorClass =
                        s.total_score == null ? 'text-prova-ink-500 dark:text-prova-ink-400'
                        : s.total_score >= 70 ? 'text-prova-success dark:text-prova-success-soft'
                        : s.total_score >= 50 ? 'text-prova-ink-500 dark:text-prova-ink-400'
                        : 'text-prova-danger dark:text-prova-danger-soft'
                      return (
                        <tr key={s.id} className="hover:bg-prova-surface-soft dark:hover:bg-prova-surface-soft/40 transition-colors">
                          <td className="px-4 py-3 font-semibold text-prova-ink-900 dark:text-prova-ink-500">
                            {EXAM_TYPE_LABEL[s.exam_type] || s.exam_type}
                          </td>
                          <td className="px-4 py-3 text-prova-ink-700 dark:text-prova-ink-300">
                            {formatDateLong(s.created_at)}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                                s.status === 'done'
                                  ? 'bg-prova-success-soft dark:bg-prova-success-soft/30 text-prova-success-soft dark:text-prova-success-soft'
                                  : s.status === 'correcting'
                                  ? 'bg-prova-primary-soft dark:bg-prova-primary-soft/30 text-prova-primary-soft dark:text-prova-primary-soft'
                                  : 'bg-prova-surface-soft dark:bg-prova-surface-soft/30 text-prova-ink-700 dark:text-prova-ink-300'
                              }`}
                            >
                              {STATUS_LABEL[s.status] || s.status}
                            </span>
                          </td>
                          <td className={`px-4 py-3 font-bold ${scoreColorClass}`}>
                            {s.total_score != null ? formatPercent(s.total_score) : '—'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => navigate(`/painel/simulados/${s.id}`)}
                              className="text-xs font-semibold text-prova-ink-500 hover:underline"
                            >
                              {s.status === 'done' ? 'Ver resultado' : 'Abrir'}
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
