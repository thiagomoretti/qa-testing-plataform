import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export function ProtectedRoute() {
  const { token, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <div className="page-loading">Carregando sessao...</div>
  }

  return token
    ? <Outlet />
    : <Navigate to="/login" replace state={{ from: location.pathname }} />
}
