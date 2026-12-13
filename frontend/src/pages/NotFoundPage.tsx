import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="not-found">
      <span>404</span>
      <h1>Pagina nao encontrada</h1>
      <Link className="primary-button" to="/dashboard">Voltar ao dashboard</Link>
    </div>
  )
}
