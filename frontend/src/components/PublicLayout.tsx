import { Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import Layout from './Layout'

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center h-screen">
      <svg className="animate-spin text-prova-primary" width="28" height="28" viewBox="24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </svg>
    </div>
  )
}

/** Envolve rotas públicas no Layout (com sidebar) quando o usuário está logado,
 * para que o menu lateral esteja disponível nas páginas de recursos.
 * Quando não está logado, renderiza a página pública diretamente (sem sidebar). */
export default function PublicLayout() {
  const { user, loading } = useAuth()
  if (loading) return <LoadingFallback />
  if (user) return <Layout><Outlet /></Layout>
  return <Outlet />
}
